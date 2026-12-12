-- ======================================================================
-- Acto III: Ciudad de los Vínculos
-- "Mi red de apoyo": con quién cuenta el joven en cuatro situaciones,
-- marcado por roles (mamá, docente, amigo…), nunca con nombres de terceros.
-- Solo lo ve el joven; el panel de orientadores no lo muestra.
-- ======================================================================

create table public.red_apoyo (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  situaciones jsonb not null,   -- {"contar": ["mama", ...], "estudios": [...], "compartir": [...], "peligro": [...]}
  updated_at timestamptz not null default now()
);

alter table public.red_apoyo enable row level security;
revoke all on public.red_apoyo from anon, authenticated;
grant select on public.red_apoyo to authenticated;
create policy "Ver mi red de apoyo" on public.red_apoyo
  for select to authenticated using ((select auth.uid()) = profile_id);

-- Guarda la red validando las situaciones y los roles (los mismos que en vinculos/red.ts)
create function public.guardar_red_apoyo(p_red jsonb)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  v_situaciones constant text[] := array['contar', 'estudios', 'compartir', 'peligro'];
  v_roles constant text[] := array[
    'mama', 'papa', 'abuela', 'abuelo', 'hermano', 'tio', 'familiar', 'tutor', 'amigo', 'pareja',
    'docente', 'orientador', 'entrenador', 'vecino', 'lider', 'psicologo', 'otro'
  ];
  v_limpia jsonb := '{}'::jsonb;
  v_clave text;
  v_lista jsonb;
begin
  if auth.uid() is null then
    raise exception 'Sesión no válida';
  end if;
  if jsonb_typeof(p_red) <> 'object' then
    raise exception 'Formato no válido';
  end if;
  foreach v_clave in array v_situaciones loop
    v_lista := coalesce(p_red -> v_clave, '[]'::jsonb);
    if jsonb_typeof(v_lista) <> 'array' then
      raise exception 'Formato no válido';
    end if;
    -- Solo roles conocidos, sin repetir
    v_limpia := v_limpia || jsonb_build_object(v_clave, coalesce((
      select jsonb_agg(distinct r)
      from jsonb_array_elements_text(v_lista) as r
      where r = any (v_roles)
    ), '[]'::jsonb));
  end loop;

  insert into public.red_apoyo (profile_id, situaciones)
  values (auth.uid(), v_limpia)
  on conflict (profile_id) do update set situaciones = excluded.situaciones, updated_at = now();
end;
$$;
revoke all on function public.guardar_red_apoyo(jsonb) from public, anon;
grant execute on function public.guardar_red_apoyo(jsonb) to authenticated;

-- El panel de orientadores muestra también las etapas del Acto III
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

-- "Completaron el Acto I" incluye a quienes ya siguieron a los actos siguientes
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
      'Acto I completado', 'En el Archipiélago', 'Acto II completado', 'En la Ciudad', 'Acto III completado'
    ))::int
  from public.grupos g
  join public.grupo_orientadores o on o.grupo_id = g.id and o.profile_id = auth.uid()
  left join public.profiles p on p.grupo_id = g.id
  left join lateral public.etapa_joven(p.id) e on p.id is not null
  group by g.id
  order by g.created_at desc
$$;
