-- Add personal preferences and stricter ownership guarantees to public.profiles
-- Strictly PDPA-compliant: no NRIC/FIN fields are added.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS unit_system TEXT NOT NULL DEFAULT 'METRIC'
    CHECK (unit_system IN ('METRIC', 'IMPERIAL')),
  ADD COLUMN IF NOT EXISTS theme_preference TEXT NOT NULL DEFAULT 'SYSTEM'
    CHECK (theme_preference IN ('LIGHT', 'DARK', 'SYSTEM'));

-- Guarantee at most one primary (SELF) profile per Firebase user ID
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_unique_self_user
  ON public.profiles (user_id)
  WHERE relationship = 'SELF';

-- Reusable updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Tighten UPDATE RLS policy with explicit WITH CHECK so ownership cannot be reassigned
DROP POLICY IF EXISTS "Users can update own and dependent profiles" ON public.profiles;
CREATE POLICY "Users can update own and dependent profiles"
  ON public.profiles FOR UPDATE
  USING (
    user_id = public.firebase_uid() OR
    parent_id = public.firebase_uid()
  )
  WITH CHECK (
    user_id = public.firebase_uid() OR
    parent_id = public.firebase_uid()
  );
