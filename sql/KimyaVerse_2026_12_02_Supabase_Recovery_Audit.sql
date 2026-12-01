-- KimyaVerse Supabase recovery and security maintenance (2026-12-02)
-- Applied to project aigugdpcuzhiqptotzfk. Idempotent: safe to rerun.
-- Preserve all existing auth.users, kv_progress, kv_bot_chats, league data.

-- Trigger-only functions should never be exposed as user-callable RPCs.
REVOKE EXECUTE ON FUNCTION public.kv22_notify_league_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;

-- Client sessions must not truncate or install triggers on application tables.
REVOKE TRUNCATE, TRIGGER ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

-- Non-destructive verification: must show false for unsafe privileges.
SELECT
  has_function_privilege('anon', 'public.kv22_notify_league_update()', 'EXECUTE') AS anon_can_call_notify,
  has_function_privilege('authenticated', 'public.rls_auto_enable()', 'EXECUTE') AS user_can_call_ddl_hook,
  has_table_privilege('authenticated', 'public.kv_progress', 'TRUNCATE') AS user_can_truncate_progress,
  has_function_privilege('authenticated', 'public.kv22_league_start(integer)', 'EXECUTE') AS league_rpc_still_accessible;

-- Data integrity snapshot (counts only; never exposes private data).
SELECT
  (SELECT count(*) FROM auth.users) AS registered_users,
  (SELECT count(*) FROM public.kv_progress) AS progress_records,
  (SELECT count(*) FROM public.kv_bot_chats) AS saved_chats,
  (SELECT count(*) FROM public.kv22_league_questions WHERE active) AS active_questions;

-- League data tables deliberately have RLS enabled without direct client policies.
-- The site's authenticated, user-checking RPC functions perform league operations.
-- Do not add broad authenticated SELECT/INSERT/UPDATE policies to league attempts.
