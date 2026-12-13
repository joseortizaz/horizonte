-- ======================================================================
-- Acto VI: Cumbre del Sentido
-- Lo que el joven elige en los cuatro miradores (valores, fortalezas, causas
-- y una acción para aportar; cuántas tormentas supo reencuadrar) y su escudo
-- personal con un lema propio. Solo lo ve el joven; el panel no lo muestra.
-- Los identificadores son los mismos que en cumbre/cumbre.ts.
-- ======================================================================

create table public.cumbre (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  valores text[] not null default '{}',        -- cinco, en orden de importancia
  fortalezas text[] not null default '{}',     -- tres
  fortaleza_principal text,
  aciertos_fortalezas int,
  causas text[] not null default '{}',         -- una o dos; la primera es la principal
  accion text,                                 -- "causa-n" (n de 1 a 3)
  reencuadres int,                             -- de 0 a 4
  escudo jsonb,                                -- {"forma", "color", "simbolo", "lema"}
  updated_at timestamptz not null default now()
);

alter table public.cumbre enable row level security;
revoke all on public.cumbre from anon, authenticated;
grant select (profile_id, valores, fortalezas, fortaleza_principal, causas, accion, reencuadres, escudo, updated_at)
  on public.cumbre to authenticated;
create policy "Ver mi cumbre" on public.cumbre
  for select to authenticated using ((select auth.uid()) = profile_id);

create function public.guardar_mirador_cumbre(p_mirador text, p_datos jsonb)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  v_valores constant text[] := array[
    'honestidad', 'familia', 'amistad', 'respeto', 'responsabilidad', 'libertad', 'justicia', 'solidaridad',
    'creatividad', 'aprendizaje', 'salud', 'alegria', 'esfuerzo', 'lealtad', 'espiritualidad', 'naturaleza'
  ];
  v_fortalezas constant text[] := array[
    'valentia', 'paciencia', 'creatividad', 'humor', 'amabilidad', 'perseverancia', 'liderazgo', 'curiosidad',
    'equipo', 'gratitud', 'autocontrol', 'esperanza', 'sinceridad', 'organizacion', 'escuchar', 'justicia'
  ];
  v_causas constant text[] := array[
    'ambiente', 'animales', 'ninos', 'mayores', 'educacion', 'salud', 'igualdad', 'cultura', 'deporte', 'comunidad'
  ];
  v_lista text[];
  v_principal text;
  v_numero int;
  v_accion text;
begin
  if auth.uid() is null then
    raise exception 'Sesión no válida';
  end if;
  insert into public.cumbre (profile_id) values (auth.uid()) on conflict (profile_id) do nothing;

  if p_mirador = 'valores' then
    select array_agg(x) into v_lista from jsonb_array_elements_text(p_datos -> 'valores') as x;
    if cardinality(v_lista) <> 5 or not (v_lista <@ v_valores)
       or (select count(distinct x) from unnest(v_lista) as x) <> 5 then
      raise exception 'Datos no válidos';
    end if;
    update public.cumbre set valores = v_lista, updated_at = now() where profile_id = auth.uid();

  elsif p_mirador = 'fortalezas' then
    select array_agg(x) into v_lista from jsonb_array_elements_text(p_datos -> 'fortalezas') as x;
    v_principal := p_datos ->> 'principal';
    v_numero := (p_datos ->> 'aciertos')::int;
    if cardinality(v_lista) <> 3 or not (v_lista <@ v_fortalezas)
       or (select count(distinct x) from unnest(v_lista) as x) <> 3
       or not (v_principal = any (v_lista)) or v_numero is null or v_numero not between 0 and 3 then
      raise exception 'Datos no válidos';
    end if;
    update public.cumbre
    set fortalezas = v_lista, fortaleza_principal = v_principal, aciertos_fortalezas = v_numero, updated_at = now()
    where profile_id = auth.uid();

  elsif p_mirador = 'aporte' then
    select array_agg(x) into v_lista from jsonb_array_elements_text(p_datos -> 'causas') as x;
    v_accion := p_datos ->> 'accion';
    if cardinality(v_lista) not between 1 and 2 or not (v_lista <@ v_causas)
       or (select count(distinct x) from unnest(v_lista) as x) <> cardinality(v_lista)
       or v_accion is null or v_accion !~ ('^' || v_lista[1] || '-[1-3]$') then
      raise exception 'Datos no válidos';
    end if;
    update public.cumbre set causas = v_lista, accion = v_accion, updated_at = now() where profile_id = auth.uid();

  elsif p_mirador = 'tormenta' then
    v_numero := (p_datos ->> 'reencuadres')::int;
    if v_numero is null or v_numero not between 0 and 4 then
      raise exception 'Datos no válidos';
    end if;
    update public.cumbre set reencuadres = v_numero, updated_at = now() where profile_id = auth.uid();

  else
    raise exception 'Mirador no válido';
  end if;
end;
$$;
revoke all on function public.guardar_mirador_cumbre(text, jsonb) from public, anon;
grant execute on function public.guardar_mirador_cumbre(text, jsonb) to authenticated;

-- Escudo personal. El lema (texto libre) pasa por la revisión de riesgo del Diario.
-- Devuelve el nivel de riesgo ('ninguno', 'moderado' o 'alto').
create function public.guardar_escudo_cumbre(p_forma text, p_color text, p_simbolo text, p_lema text)
returns text
language plpgsql
security definer set search_path = ''
as $$
declare
  v_lema text := left(trim(coalesce(p_lema, '')), 60);
begin
  if auth.uid() is null then
    raise exception 'Sesión no válida';
  end if;
  if p_forma not in ('clasico', 'redondo', 'bandera')
     or p_color not in ('#1f618d', '#b03a2e', '#1e8449', '#7d3c98', '#d68910', '#17202a')
     or p_simbolo not in ('estrella', 'montana', 'corazon', 'sol', 'libro', 'arbol', 'ola', 'faro')
     or length(v_lema) < 3 then
    raise exception 'Datos no válidos';
  end if;
  insert into public.cumbre (profile_id, escudo)
  values (auth.uid(), jsonb_build_object('forma', p_forma, 'color', p_color, 'simbolo', p_simbolo, 'lema', v_lema))
  on conflict (profile_id) do update set escudo = excluded.escudo, updated_at = now();
  return public.revisar_diario_riesgo('cumbre:lema', 'cumbre:lema', jsonb_build_object('deseo', v_lema));
end;
$$;
revoke all on function public.guardar_escudo_cumbre(text, text, text, text) from public, anon;
grant execute on function public.guardar_escudo_cumbre(text, text, text, text) to authenticated;

-- El panel de orientadores muestra también las etapas del Acto VI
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
        select 1 from public.insignias i where i.profile_id = p_profile and i.cualidad = 'proposito'
      ) then 'Acto VI completado'
      when s.region = 'cumbre' or exists (
        select 1 from public.cumbre c where c.profile_id = p_profile
      ) then 'En la Cumbre'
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
      'En el Bosque', 'Acto IV completado', 'En el Mercado', 'Acto V completado', 'En la Cumbre', 'Acto VI completado'
    ))::int
  from public.grupos g
  join public.grupo_orientadores o on o.grupo_id = g.id and o.profile_id = auth.uid()
  left join public.profiles p on p.grupo_id = g.id
  left join lateral public.etapa_joven(p.id) e on p.id is not null
  group by g.id
  order by g.created_at desc
$$;
