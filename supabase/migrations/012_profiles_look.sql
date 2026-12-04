-- Profile picker shows each hunter's current look: the 'profiles' action now also
-- returns the hero level and the profile artwork metadata (levels + version).
do $$
declare
  src text := pg_get_functiondef('learning_rpg.api(text,jsonb,text,uuid)'::regprocedure);
  dst text;
begin
  dst := replace(src,
    'jsonb_agg(jsonb_build_object(''id'',id,''name'',name,''language'',language) order by created_at) from learning_rpg.profiles where not archived',
    'jsonb_agg(jsonb_build_object(''id'',pp.id,''name'',pp.name,''language'',pp.language,''hero_art'',pp.hero_art,'
    || '''level'',learning_rpg.level(learning_rpg.total(pp.id),rr.hero_step,rr.hero_max),'
    || '''artwork'',(select jsonb_build_object(''levels'',to_jsonb(a.stage_levels),''version'',left(md5(a.image_bytes),12)) from learning_rpg.profile_artwork a where a.profile_id=pp.id)'
    || ') order by pp.created_at) from learning_rpg.profiles pp join learning_rpg.rules rr on rr.id=pp.rules_id where not pp.archived');
  if dst = src then raise exception 'api() body did not match; nothing changed'; end if;
  execute dst;
end $$;
