-- ======================================================================
-- Acto IV: Bosque del Pulso
-- Tras cada reto de bienestar, el joven dice qué tan fácil le resulta en su
-- día a día (1 me cuesta · 2 a veces · 3 casi siempre). En el faro elige uno
-- o dos hábitos. Solo lo ve el joven; el panel de orientadores no lo muestra.
-- No se guarda nada de peso, comida ni consumo de sustancias.
-- ======================================================================

create table public.pulso (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  retos jsonb not null default '{}'::jsonb,      -- {"sueno": 2, "calma": 1, "pantallas": 3}
  detalles jsonb not null default '{}'::jsonb,   -- resultado de cada reto (aciertos, etc.)
  habitos text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.pulso enable row level security;
revoke all on public.pulso from anon, authenticated;
grant select (profile_id, retos, habitos, updated_at) on public.pulso to authenticated;
create policy "Ver mi pulso" on public.pulso
  for select to authenticated using ((select auth.uid()) = profile_id);

create function public.guardar_reto_pulso(p_tema text, p_facilidad int, p_detalle jsonb)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Sesión no válida';
  end if;
  if p_tema not in ('sueno', 'calma', 'pantallas') or p_facilidad not between 1 and 3 then
    raise exception 'Datos no válidos';
  end if;
  insert into public.pulso (profile_id, retos, detalles)
  values (
    auth.uid(),
    jsonb_build_object(p_tema, p_facilidad),
    jsonb_build_object(p_tema, coalesce(p_detalle, '{}'::jsonb))
  )
  on conflict (profile_id) do update
  set retos = public.pulso.retos || jsonb_build_object(p_tema, p_facilidad),
      detalles = public.pulso.detalles || jsonb_build_object(p_tema, coalesce(p_detalle, '{}'::jsonb)),
      updated_at = now();
end;
$$;
revoke all on function public.guardar_reto_pulso(text, int, jsonb) from public, anon;
grant execute on function public.guardar_reto_pulso(text, int, jsonb) to authenticated;

-- Hábitos: entre uno y dos, de la lista conocida (los mismos que en pulso/pulso.ts)
create function public.guardar_habitos_pulso(p_habitos text[])
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  v_validos constant text[] := array[
    'sueno-celular', 'sueno-hora', 'sueno-pantallas',
    'calma-respirar', 'calma-pausa', 'calma-contar',
    'pantallas-silencio', 'pantallas-limite', 'pantallas-hora',
    'sustancias-frase', 'sustancias-planes'
  ];
  v_limpios text[];
begin
  if auth.uid() is null then
    raise exception 'Sesión no válida';
  end if;
  select coalesce(array_agg(distinct h), '{}') into v_limpios
  from unnest(coalesce(p_habitos, '{}')) as h
  where h = any (v_validos);
  if cardinality(v_limpios) not between 1 and 2 then
    raise exception 'Elige uno o dos hábitos';
  end if;
  insert into public.pulso (profile_id, habitos)
  values (auth.uid(), v_limpios)
  on conflict (profile_id) do update set habitos = excluded.habitos, updated_at = now();
end;
$$;
revoke all on function public.guardar_habitos_pulso(text[]) from public, anon;
grant execute on function public.guardar_habitos_pulso(text[]) to authenticated;

-- El panel de orientadores muestra también las etapas del Acto IV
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
      'En el Bosque', 'Acto IV completado'
    ))::int
  from public.grupos g
  join public.grupo_orientadores o on o.grupo_id = g.id and o.profile_id = auth.uid()
  left join public.profiles p on p.grupo_id = g.id
  left join lateral public.etapa_joven(p.id) e on p.id is not null
  group by g.id
  order by g.created_at desc
$$;
