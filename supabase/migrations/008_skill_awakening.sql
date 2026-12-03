-- Skill awakening: an unlocked skill stays "dormant" (not connected to the hero)
-- until the player chooses to start developing it. Awakening grants no XP.
alter table learning_rpg.profile_skills add column if not exists awakened_at timestamptz;

do $$
declare
  st text := pg_get_functiondef('learning_rpg.state(uuid,uuid)'::regprocedure);
  src text := pg_get_functiondef('learning_rpg.api(text,jsonb,text,uuid)'::regprocedure);
  dst text := src;
begin
  -- Expose awakened_at in the public projection of skills.
  if position('ps.unlocked_at,learning_rpg.total(p,s.id) xp' in st) = 0 then
    raise exception 'state() body did not match; nothing changed';
  end if;
  execute replace(st, 'ps.unlocked_at,learning_rpg.total(p,s.id) xp', 'ps.unlocked_at,ps.awakened_at,learning_rpg.total(p,s.id) xp');

  -- Results can only be sent for an awakened skill.
  dst := replace(dst,
    'ps.skill_id=t.skill_id and ps.enabled and ps.unlocked_at is not null and not s.archived) then raise exception ''skill_locked''; end if;',
    'ps.skill_id=t.skill_id and ps.enabled and ps.unlocked_at is not null and not s.archived) then raise exception ''skill_locked''; end if;' || E'\n' ||
    'if not exists(select 1 from learning_rpg.profile_skills where profile_id=p and skill_id=t.skill_id and awakened_at is not null) then raise exception ''skill_not_awakened''; end if;');
  -- New public action: awaken an unlocked skill (idempotent).
  dst := replace(dst, E'elsif action=''settings'' then',
    E'elsif action=''awaken_skill'' then\n' ||
    E'perform learning_rpg.throttle(''awaken:''||p,20);\n' ||
    E'if not exists(select 1 from learning_rpg.profile_skills ps join learning_rpg.skills s on s.id=ps.skill_id where ps.profile_id=p and ps.skill_id=body->>''skill_id'' and ps.enabled and ps.unlocked_at is not null and not s.archived) then raise exception ''skill_locked''; end if;\n' ||
    E'update learning_rpg.profile_skills set awakened_at=now() where profile_id=p and skill_id=body->>''skill_id'' and awakened_at is null;\n' ||
    E'out:=jsonb_build_object(''awakened'',found);\n' ||
    E'elsif action=''settings'' then');
  if dst = src or position('skill_not_awakened' in dst) = 0 or position('awaken_skill' in dst) = 0 then
    raise exception 'api() body did not match; nothing changed';
  end if;
  execute dst;
end $$;
