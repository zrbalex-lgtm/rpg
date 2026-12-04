-- Per-profile hero artwork stored in learning_rpg.profile_artwork
-- (one image with the stages side by side, left to right; stage_levels = level each stage starts at).
-- state() exposes only small metadata (stage levels + a version hash for caching);
-- the public action 'artwork' returns the image itself as base64 for the client to show.
create table if not exists learning_rpg.profile_artwork (
  profile_id uuid primary key references learning_rpg.profiles(id) on delete cascade,
  theme text not null default 'solo',
  stage_levels int[] not null,
  mime_type text not null default 'image/webp',
  image_bytes bytea not null
);
alter table learning_rpg.profile_artwork enable row level security;

do $$
declare
  st text := pg_get_functiondef('learning_rpg.state(uuid,uuid)'::regprocedure);
  src text := pg_get_functiondef('learning_rpg.api(text,jsonb,text,uuid)'::regprocedure);
  dst text;
begin
  if position('''hero_art'',pp.hero_art)' in st) = 0 then
    raise exception 'state() body did not match; nothing changed';
  end if;
  execute replace(st, '''hero_art'',pp.hero_art)',
    '''hero_art'',pp.hero_art,''artwork'',(select jsonb_build_object(''levels'',to_jsonb(a.stage_levels),''version'',left(md5(a.image_bytes),12)) from learning_rpg.profile_artwork a where a.profile_id=pp.id))');

  dst := replace(src, E'if action=''admin_state'' then',
    E'if action=''artwork'' then\n' ||
    E'return (select jsonb_build_object(''mime'',a.mime_type,''levels'',to_jsonb(a.stage_levels),''data'',translate(encode(a.image_bytes,''base64''),E''\\n'','''')) from learning_rpg.profile_artwork a join learning_rpg.profiles pp on pp.id=a.profile_id where a.profile_id=p and not pp.archived);\n' ||
    E'end if;\n' ||
    E'if action=''admin_state'' then');
  if dst = src then raise exception 'api() body did not match; nothing changed'; end if;
  execute dst;
end $$;
