-- Add soft-archive support for family/dependent profiles.
-- NULL = active, non-null timestamp = archived.
-- Strictly backwards-compatible and PDPA-compliant (no NRIC/FIN fields).

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ NULL;

CREATE INDEX IF NOT EXISTS idx_profiles_user_archived_at
  ON public.profiles (user_id, archived_at);
