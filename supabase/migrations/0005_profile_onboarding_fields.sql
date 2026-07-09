-- Migration 0005: Add Profile Onboarding fields and enforce Consent Records immutable
ALTER TABLE identity.profiles ADD COLUMN IF NOT EXISTS role_seniority text;
ALTER TABLE identity.profiles ADD COLUMN IF NOT EXISTS experience text;
ALTER TABLE identity.profiles ADD COLUMN IF NOT EXISTS tools text[];
ALTER TABLE identity.profiles ADD COLUMN IF NOT EXISTS goals text[];
ALTER TABLE identity.profiles ADD COLUMN IF NOT EXISTS onboarding_step text NOT NULL DEFAULT 'profession';

-- Enforce append-only on identity.consent_records
CREATE OR REPLACE FUNCTION identity.prevent_consent_records_update_delete()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Consent records are append-only and cannot be updated or deleted.';
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER enforce_consent_records_immutable
  BEFORE UPDATE OR DELETE ON identity.consent_records
  FOR EACH ROW
  EXECUTE FUNCTION identity.prevent_consent_records_update_delete();
