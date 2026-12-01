-- Einmalig im Supabase SQL-Editor ausführen, nachdem die Edge Function
-- "process-queue" deployt ist. <PROJECT_REF> und <CRON_SECRET> ersetzen.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'knownow-ai-queue',
  '*/10 * * * *',
  $$
  select net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/process-queue',
    headers := jsonb_build_object('Authorization', 'Bearer <CRON_SECRET>', 'Content-Type', 'application/json'),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);
