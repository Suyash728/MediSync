-- Migration 015: make access_log a real append-only, server-written audit trail.
--
-- Problem 1: the "patient_own_log_insert" policy (001) let any logged-in user
-- INSERT rows straight into access_log through PostgREST with the anon key.
-- A patient could forge audit entries (e.g. fake "share_revoke" rows), which
-- defeats the point of an audit trail.
--
-- Fix: drop that policy and revoke INSERT/UPDATE/DELETE from client roles.
-- Every legitimate write already comes from the FastAPI backend using the
-- service-role key, which bypasses RLS and keeps its grants. Patients keep
-- SELECT on their own rows (policy "patient_own_log_select" is unchanged), which
-- is all the frontend's Access history panel needs.
--
-- Problem 2: uploads were logged as action='view' (with metadata.event='upload')
-- because the CHECK constraint had no 'upload' value, mixing uploads into views.
--
-- Fix: allow action='upload'. routers/upload.py now writes that value.

-- ── 1. Lock down writes ──────────────────────────────────────────────────────

DROP POLICY IF EXISTS "patient_own_log_insert" ON public.access_log;

REVOKE INSERT, UPDATE, DELETE ON public.access_log FROM authenticated, anon;

-- Explicit grants (per project convention): read for patients via RLS,
-- full access for the backend's service role.
GRANT SELECT ON public.access_log TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.access_log TO service_role;

-- ── 2. Add 'upload' as a distinct audit action ───────────────────────────────

ALTER TABLE public.access_log DROP CONSTRAINT IF EXISTS access_log_action_check;

ALTER TABLE public.access_log ADD CONSTRAINT access_log_action_check
    CHECK (action IN (
        'view', 'download', 'upload',
        'share_create', 'share_revoke', 'share_view'
    ));
