-- ======================================================================
-- Acto VII: Puerto del Mañana
-- Lo que el joven construye en los cuatro muelles (su visión a 5 y 10 años,
-- metas por áreas, su plan B y los recursos que elige) y la carta a su yo
-- futuro, que queda sellada un año. Solo lo ve el joven; el panel no lo muestra.
-- Los identificadores son los mismos que en manana/manana.ts.
-- ======================================================================

create table public.manana (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  vision jsonb,                                 -- {"cinco", "diez"}
  metas jsonb,                                  -- [{"area", "meta"}], de 3 a 6, áreas distintas
  aciertos_vientos int,                         -- de 0 a 3
  plan_b text,
  recursos text[] not null default '{}',
  carta text,                                   -- sellada: solo se lee con mi_carta() desde carta_abrir
  carta_fecha date,
  carta_abrir date,
  updated_at timestamptz not null default now()
);

alter table public.manana enable row level security;
revoke all on public.manana from anon, authenticated;
-- La carta no se concede: se lee con mi_carta() cuando llega la fecha
grant select (profile_id, vision, metas, aciertos_vientos, plan_b, recursos, carta_fecha, carta_abrir, updated_at)
  on public.manana to authenticated;
create policy "Ver mi puerto" on public.manana
  for select to authenticated using ((select auth.uid()) = profile_id);

-- Guarda lo de un muelle. Los textos libres pasan por la revisión de riesgo del Diario.
-- Devuelve el nivel de riesgo ('ninguno', 'moderado' o 'alto').
create function public.guardar_muelle_manana(p_muelle text, p_datos jsonb)
returns text
language plpgsql
security definer set search_path = ''
as $$
declare
  v_areas constant text[] := array['estudios', 'vocacion', 'relaciones', 'salud', 'finanzas', 'proposito', 'otra'];
  v_recursos constant text[] := array[
    'infotep', 'becas', 'empleo', 'primer-empleo', 'orientador', 'emprender', 'universidad', 'red'
  ];
  v_cinco text;
  v_diez text;
  v_metas jsonb := '[]'::jsonb;
  v_area text;
  v_meta text;
  v_areas_usadas text[] := '{}';
  v_textos jsonb := '{}'::jsonb;
  v_numero int;
  v_plan text;
  v_lista text[];
  e jsonb;
begin
  if auth.uid() is null then
    raise exception 'Sesión no válida';
  end if;
  insert into public.manana (profile_id) values (auth.uid()) on conflict (profile_id) do nothing;

  if p_muelle = 'vision' then
    v_cinco := left(trim(coalesce(p_datos ->> 'cinco', '')), 200);
    v_diez := left(trim(coalesce(p_datos ->> 'diez', '')), 200);
    if length(v_cinco) < 3 or length(v_diez) < 3 then
      raise exception 'Datos no válidos';
    end if;
    update public.manana set vision = jsonb_build_object('cinco', v_cinco, 'diez', v_diez), updated_at = now()
    where profile_id = auth.uid();
    return public.revisar_diario_riesgo('manana:vision', 'manana:vision',
      jsonb_build_object('En 5 años', v_cinco, 'En 10 años', v_diez));

  elsif p_muelle = 'metas' then
    if jsonb_typeof(p_datos -> 'metas') <> 'array' or jsonb_array_length(p_datos -> 'metas') not between 3 and 6 then
      raise exception 'Datos no válidos';
    end if;
    for e in select value from jsonb_array_elements(p_datos -> 'metas') loop
      v_area := e ->> 'area';
      v_meta := left(trim(coalesce(e ->> 'meta', '')), 120);
      if v_area is null or not (v_area = any (v_areas)) or v_area = any (v_areas_usadas) or length(v_meta) < 3 then
        raise exception 'Datos no válidos';
      end if;
      v_areas_usadas := v_areas_usadas || v_area;
      v_metas := v_metas || jsonb_build_array(jsonb_build_object('area', v_area, 'meta', v_meta));
      v_textos := v_textos || jsonb_build_object('Meta (' || v_area || ')', v_meta);
    end loop;
    update public.manana set metas = v_metas, updated_at = now() where profile_id = auth.uid();
    return public.revisar_diario_riesgo('manana:metas', 'manana:metas', v_textos);

  elsif p_muelle = 'vientos' then
    v_numero := (p_datos ->> 'aciertos')::int;
    v_plan := left(trim(coalesce(p_datos ->> 'plan_b', '')), 200);
    if v_numero is null or v_numero not between 0 and 3 or length(v_plan) < 3 then
      raise exception 'Datos no válidos';
    end if;
    update public.manana set aciertos_vientos = v_numero, plan_b = v_plan, updated_at = now()
    where profile_id = auth.uid();
    return public.revisar_diario_riesgo('manana:plan_b', 'manana:plan_b', jsonb_build_object('Plan B', v_plan));

  elsif p_muelle = 'oportunidades' then
    select array_agg(x) into v_lista from jsonb_array_elements_text(p_datos -> 'recursos') as x;
    if coalesce(cardinality(v_lista), 0) not between 1 and 8 or not (v_lista <@ v_recursos)
       or (select count(distinct x) from unnest(v_lista) as x) <> cardinality(v_lista) then
      raise exception 'Datos no válidos';
    end if;
    update public.manana set recursos = v_lista, updated_at = now() where profile_id = auth.uid();
    return 'ninguno';

  else
    raise exception 'Muelle no válido';
  end if;
end;
$$;
revoke all on function public.guardar_muelle_manana(text, jsonb) from public, anon;
grant execute on function public.guardar_muelle_manana(text, jsonb) to authenticated;

-- Carta a mi yo futuro: queda sellada un año. También pasa por la revisión de riesgo.
create function public.guardar_carta_manana(p_carta text)
returns text
language plpgsql
security definer set search_path = ''
as $$
declare
  v_carta text := left(trim(coalesce(p_carta, '')), 1500);
begin
  if auth.uid() is null then
    raise exception 'Sesión no válida';
  end if;
  if length(v_carta) < 20 then
    raise exception 'Datos no válidos';
  end if;
  insert into public.manana (profile_id, carta, carta_fecha, carta_abrir)
  values (auth.uid(), v_carta, current_date, (current_date + interval '1 year')::date)
  on conflict (profile_id) do update
    set carta = excluded.carta, carta_fecha = excluded.carta_fecha, carta_abrir = excluded.carta_abrir, updated_at = now();
  return public.revisar_diario_riesgo('manana:carta', 'manana:carta', jsonb_build_object('Carta', v_carta));
end;
$$;
revoke all on function public.guardar_carta_manana(text) from public, anon;
grant execute on function public.guardar_carta_manana(text) to authenticated;

-- Devuelve la carta solo cuando ya llegó su fecha; antes, solo las fechas.
create function public.mi_carta()
returns table (carta text, carta_fecha date, carta_abrir date)
language sql
stable
security definer set search_path = ''
as $$
  select case when m.carta_abrir <= current_date then m.carta end, m.carta_fecha, m.carta_abrir
  from public.manana m
  where m.profile_id = auth.uid() and m.carta is not null
$$;
revoke all on function public.mi_carta() from public, anon;
grant execute on function public.mi_carta() to authenticated;

-- El panel de orientadores muestra también las etapas del Acto VII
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
        select 1 from public.insignias i where i.profile_id = p_profile and i.cualidad = 'vision'
      ) then 'Acto VII completado'
      when s.region = 'manana' or exists (
        select 1 from public.manana m where m.profile_id = p_profile
      ) then 'En el Puerto'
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
      'En el Bosque', 'Acto IV completado', 'En el Mercado', 'Acto V completado', 'En la Cumbre', 'Acto VI completado',
      'En el Puerto', 'Acto VII completado'
    ))::int
  from public.grupos g
  join public.grupo_orientadores o on o.grupo_id = g.id and o.profile_id = auth.uid()
  left join public.profiles p on p.grupo_id = g.id
  left join lateral public.etapa_joven(p.id) e on p.id is not null
  group by g.id
  order by g.created_at desc
$$;
