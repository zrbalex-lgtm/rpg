-- 1) admin_delete_skill: hard-deletes a skill that has no history (no submissions, no ledger rows).
--    Its unused tasks, per-profile settings, rewards and unlock achievements go with it.
--    Skills with history must be archived instead, so earned XP never disappears.
-- 2) profiles.hero_art: which hero image set a profile uses (default 'hunter').
alter table learning_rpg.profiles add column if not exists hero_art text not null default 'hunter';

do $$
declare
  st text := pg_get_functiondef('learning_rpg.state(uuid,uuid)'::regprocedure);
  src text := pg_get_functiondef('learning_rpg.api(text,jsonb,text,uuid)'::regprocedure);
  dst text := src;
begin
  if position('''theme_count'',pp.theme_count)' in st) = 0 then
    raise exception 'state() body did not match; nothing changed';
  end if;
  execute replace(st, '''theme_count'',pp.theme_count)', '''theme_count'',pp.theme_count,''hero_art'',pp.hero_art)');

  dst := replace(dst, E'elsif action=''admin_reward'' then',
    E'elsif action=''admin_delete_skill'' then\n' ||
    E'sid:=body->>''id'';\n' ||
    E'if not exists(select 1 from learning_rpg.skills where id=sid) then raise exception ''not_found''; end if;\n' ||
    E'if exists(select 1 from learning_rpg.ledger where skill_id=sid) or exists(select 1 from learning_rpg.submissions sx join learning_rpg.tasks tk on tk.id=sx.task_id where tk.skill_id=sid) then raise exception ''skill_has_history''; end if;\n' ||
    E'if exists(select 1 from learning_rpg.profile_skills ps cross join lateral jsonb_array_elements(coalesce(ps.condition->''items'',''[]''::jsonb)) x where ps.skill_id<>sid and x->>''skill''=sid) then raise exception ''skill_dependency''; end if;\n' ||
    E'delete from learning_rpg.tasks where skill_id=sid;\n' ||
    E'delete from learning_rpg.skill_rewards where skill_id=sid;\n' ||
    E'delete from learning_rpg.achievements where key=''skill:''||sid;\n' ||
    E'delete from learning_rpg.profile_skills where skill_id=sid;\n' ||
    E'delete from learning_rpg.skills where id=sid;\n' ||
    E'out:=''{"ok":true}'';\n' ||
    E'elsif action=''admin_reward'' then');
  dst := replace(dst, 'theme_mode=coalesce(body->>''theme_mode'',theme_mode) where id=p;',
    'theme_mode=coalesce(body->>''theme_mode'',theme_mode),hero_art=coalesce(nullif(body->>''hero_art'',''''),hero_art) where id=p;');
  if dst = src or position('admin_delete_skill' in dst) = 0 or position('hero_art=coalesce' in dst) = 0 then
    raise exception 'api() body did not match; nothing changed';
  end if;
  execute dst;
end $$;
