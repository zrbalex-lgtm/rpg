-- Intro quest "Awakening": three steps derived from real progress
-- (awaken a skill, get a result accepted, view all rewards). The server records
-- the start and, after verifying the steps, grants the title "title:awakened".
-- No XP is granted; quest flags live in achievements as quest:* keys.
do $$
declare
  src text := pg_get_functiondef('learning_rpg.api(text,jsonb,text,uuid)'::regprocedure);
  dst text;
begin
  dst := replace(src, E'elsif action=''settings'' then',
    E'elsif action=''intro_quest'' then\n' ||
    E'perform learning_rpg.throttle(''quest:''||p,20);\n' ||
    E'if body->>''step''=''start'' then\n' ||
    E'insert into learning_rpg.achievements values(p,''quest:awakening:start'',now()) on conflict do nothing;\n' ||
    E'out:=''{"ok":true}'';\n' ||
    E'elsif body->>''step''=''complete'' then\n' ||
    E'if not exists(select 1 from learning_rpg.profile_skills where profile_id=p and awakened_at is not null)\n' ||
    E'or not exists(select 1 from learning_rpg.ledger where profile_id=p and delta>0)\n' ||
    E'or exists(select 1 from learning_rpg.events where profile_id=p and seen_at is null) then raise exception ''quest_incomplete''; end if;\n' ||
    E'insert into learning_rpg.achievements values(p,''quest:awakening:done'',now()) on conflict do nothing;\n' ||
    E'insert into learning_rpg.achievements values(p,''title:awakened'',now()) on conflict do nothing;\n' ||
    E'out:=jsonb_build_object(''completed'',true);\n' ||
    E'else raise exception ''invalid_input''; end if;\n' ||
    E'elsif action=''settings'' then');
  if dst = src or position('intro_quest' in dst) = 0 then
    raise exception 'api() body did not match; nothing changed';
  end if;
  execute dst;
end $$;
