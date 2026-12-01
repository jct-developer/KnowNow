-- KI-Warteschlange: alle 10 Minuten die Edge Function "process-queue" aufrufen.
-- Einmalig im Supabase SQL-Editor ausführen, nachdem die Edge Function deployt ist.
-- Nur die Projekt-URL in Zeile 9 anpassen – das Secret wird automatisch erzeugt.

create extension if not exists pg_cron;
create extension if not exists pg_net;

do $$
declare
  project_url text := 'https://DEIN-PROJEKT.supabase.co';
begin
  if project_url like '%DEIN-PROJEKT%' then
    raise exception 'Bitte zuerst project_url anpassen';
  end if;

  -- Zufälliges Secret im Vault ablegen (nur einmal)
  if not exists (select 1 from vault.secrets where name = 'knownow_cron_secret') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'knownow_cron_secret');
  end if;
  if exists (select 1 from vault.secrets where name = 'knownow_project_url') then
    perform vault.update_secret((select id from vault.secrets where name = 'knownow_project_url'), project_url);
  else
    perform vault.create_secret(project_url, 'knownow_project_url');
  end if;
end $$;

-- Prüft das Secret – nur für die Edge Function (service_role) aufrufbar
create or replace function public.check_cron_secret(p_secret text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from vault.decrypted_secrets where name = 'knownow_cron_secret' and decrypted_secret = p_secret
  );
$$;
revoke execute on function public.check_cron_secret(text) from public, anon, authenticated;
grant execute on function public.check_cron_secret(text) to service_role;

select cron.unschedule('knownow-ai-queue') where exists (select 1 from cron.job where jobname = 'knownow-ai-queue');

select cron.schedule(
  'knownow-ai-queue',
  '*/10 * * * *',
  $job$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'knownow_project_url') || '/functions/v1/process-queue',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'knownow_cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $job$
);
