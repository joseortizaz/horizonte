-- ======================================================================
-- Acto VII: la visión a 5 y 10 años admite textos más largos (hasta 2000
-- caracteres cada una). El resto de la función queda igual.
-- ======================================================================

create or replace function public.guardar_muelle_manana(p_muelle text, p_datos jsonb)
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
    v_cinco := left(trim(coalesce(p_datos ->> 'cinco', '')), 2000);
    v_diez := left(trim(coalesce(p_datos ->> 'diez', '')), 2000);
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
