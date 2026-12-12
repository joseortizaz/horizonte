-- ======================================================================
-- Acto V: Mercado de las Mareas
-- La simulación de las Cuatro Mareas (dinero de juego) y la meta de ahorro
-- que el joven se pone en el faro (para qué, cuánto y en cuántas semanas).
-- No se pregunta cuánto dinero tiene el joven ni su familia.
-- Solo lo ve el joven; el panel de orientadores no lo muestra.
-- ======================================================================

create table public.mercado (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  simulacion jsonb,   -- {"ahorro": 650, "meta": 500, "lograda": true, "decisiones": {...}}
  meta jsonb,         -- {"para": "Unos audífonos", "monto": 3000, "semanas": 12}
  updated_at timestamptz not null default now()
);

alter table public.mercado enable row level security;
revoke all on public.mercado from anon, authenticated;
grant select (profile_id, simulacion, meta, updated_at) on public.mercado to authenticated;
create policy "Ver mi mercado" on public.mercado
  for select to authenticated using ((select auth.uid()) = profile_id);

-- Resultado de la simulación: solo números del juego y decisiones de una lista conocida
create function public.guardar_simulacion_mercado(p_ahorro int, p_lograda boolean, p_decisiones jsonb)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  v_limpias jsonb;
begin
  if auth.uid() is null then
    raise exception 'Sesión no válida';
  end if;
  if p_ahorro is null or p_ahorro not between 0 and 2000 or p_lograda is null then
    raise exception 'Datos no válidos';
  end if;
  -- Solo claves y valores cortos conocidos (semana1..4, reparto1..4, meta)
  select coalesce(jsonb_object_agg(key, left(value, 40)), '{}'::jsonb) into v_limpias
  from jsonb_each_text(coalesce(p_decisiones, '{}'::jsonb))
  where key ~ '^(semana[1-4]|reparto[1-4]|meta)$';
  insert into public.mercado (profile_id, simulacion)
  values (auth.uid(), jsonb_build_object('ahorro', p_ahorro, 'meta', 500, 'lograda', p_lograda, 'decisiones', v_limpias))
  on conflict (profile_id) do update set simulacion = excluded.simulacion, updated_at = now();
end;
$$;
revoke all on function public.guardar_simulacion_mercado(int, boolean, jsonb) from public, anon;
grant execute on function public.guardar_simulacion_mercado(int, boolean, jsonb) to authenticated;

-- Meta de ahorro. El texto libre ("para qué") pasa por la revisión de riesgo del Diario.
-- Devuelve el nivel de riesgo ('ninguno', 'moderado' o 'alto').
create function public.guardar_meta_ahorro(p_para text, p_monto int, p_semanas int)
returns text
language plpgsql
security definer set search_path = ''
as $$
declare
  v_para text := left(trim(coalesce(p_para, '')), 80);
begin
  if auth.uid() is null then
    raise exception 'Sesión no válida';
  end if;
  if length(v_para) < 3 or p_monto is null or p_monto not between 100 and 500000
     or p_semanas is null or p_semanas not between 1 and 104 then
    raise exception 'Datos no válidos';
  end if;
  insert into public.mercado (profile_id, meta)
  values (auth.uid(), jsonb_build_object('para', v_para, 'monto', p_monto, 'semanas', p_semanas))
  on conflict (profile_id) do update set meta = excluded.meta, updated_at = now();
  return public.revisar_diario_riesgo('mercado:meta', 'mercado:meta', jsonb_build_object('deseo', v_para));
end;
$$;
revoke all on function public.guardar_meta_ahorro(text, int, int) from public, anon;
grant execute on function public.guardar_meta_ahorro(text, int, int) to authenticated;

-- El panel de orientadores muestra también las etapas del Acto V
create or replace function public.etapa_joven(p_profile uuid)
returns table (etapa text, recuerdos int, ultima_actividad timestamptz)
language sql
stable
security definer set search_path = ''
as $$
  select
    case
      when s.profile_id is null then 'Sin empezar'
      when exists (
        select 1 from public.insignias i where i.profile_id = p_profile and i.cualidad = 'prudencia'
      ) then 'Acto V completado'
      when s.region = 'mareas' or exists (
        select 1 from public.mercado m where m.profile_id = p_profile
      ) then 'En el Mercado'
      when exists (
        select 1 from public.insignias i where i.profile_id = p_profile and i.cualidad = 'autocuidado'
      ) then 'Acto IV completado'
      when s.region = 'pulso' or exists (
        select 1 from public.pulso u where u.profile_id = p_profile
      ) then 'En el Bosque'
      when exists (
        select 1 from public.insignias i where i.profile_id = p_profile and i.cualidad = 'empatia'
          and i.origen = 'ciudad-vinculos'
      ) then 'Acto III completado'
      when s.region = 'vinculos' or exists (
        select 1 from public.red_apoyo r where r.profile_id = p_profile
      ) then 'En la Ciudad'
      when exists (
        select 1 from public.insignias i where i.profile_id = p_profile and i.cualidad = 'curiosidad'
      ) then 'Acto II completado'
      when s.region = 'oficios' or exists (
        select 1 from public.oficios_talleres t where t.profile_id = p_profile
      ) then 'En el Archipiélago'
      when exists (
        select 1 from public.insignias i where i.profile_id = p_profile and i.cualidad = 'autoconocimiento'
      ) then 'Acto I completado'
      when 'raices' = any (s.faros_encendidos) then 'Faro encendido'
      else 'Explorando la isla'
    end,
    coalesce((s.narrativa::jsonb -> 'variablesState' ->> 'recuerdos')::int, 0),
    s.updated_at
  from (select p_profile as id) p
  left join public.game_saves s on s.profile_id = p.id
$$;

create or replace function public.mis_grupos()
returns table (
  id uuid, nombre text, centro text, codigo text,
  registrados int, autorizacion_pendiente int, activos_7_dias int, acto1_completado int
)
language sql
stable
security definer set search_path = ''
as $$
  select
    g.id, g.nombre, g.centro, g.codigo,
    count(p.id)::int,
    count(p.id) filter (
      where p.birth_date > (current_date - interval '18 years')
        and not exists (
          select 1 from public.guardian_consents c
          where c.profile_id = p.id and c.estado = 'aceptado'
        )
    )::int,
    count(p.id) filter (where e.ultima_actividad > now() - interval '7 days')::int,
    count(p.id) filter (where e.etapa in (
      'Acto I completado', 'En el Archipiélago', 'Acto II completado', 'En la Ciudad', 'Acto III completado',
      'En el Bosque', 'Acto IV completado', 'En el Mercado', 'Acto V completado'
    ))::int
  from public.grupos g
  join public.grupo_orientadores o on o.grupo_id = g.id and o.profile_id = auth.uid()
  left join public.profiles p on p.grupo_id = g.id
  left join lateral public.etapa_joven(p.id) e on p.id is not null
  group by g.id
  order by g.created_at desc
$$;
