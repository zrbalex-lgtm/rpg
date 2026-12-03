-- Home-only game: profile settings, theme changes and reward scenes no longer
-- require an approved (bound) device. Results still go through admin review,
-- and XP is still granted only by the server on admin decisions.
-- Patches the api() body from 006 in place so the rest of the function stays identical.
do $$
declare
  src text := pg_get_functiondef('learning_rpg.api(text,jsonb,text,uuid)'::regprocedure);
  dst text := src;
begin
  dst := replace(dst, E'elsif action=''settings'' then\nif not bound then raise exception ''device_required''; end if;', E'elsif action=''settings'' then');
  dst := replace(dst, E'elsif action=''theme'' then\nif not bound then raise exception ''device_required''; end if;', E'elsif action=''theme'' then');
  dst := replace(dst, E'elsif action in (''claim_event'',''ack_event'') then\nif not bound then raise exception ''device_required''; end if;', E'elsif action in (''claim_event'',''ack_event'') then');
  -- Without a bound device the claimer id is null; match it null-safely.
  dst := replace(dst, 'and claim_device=did and seen_at is null', 'and claim_device is not distinct from did and seen_at is null');
  if dst = src or position('device_required' in dst) > 0 or position('claim_device is not distinct from did' in dst) = 0 then
    raise exception 'api() body did not match the expected 006 text; nothing changed';
  end if;
  execute dst;
end $$;
