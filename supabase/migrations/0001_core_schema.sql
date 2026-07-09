-- Core Schema Initialization Migration
-- Target database: Supabase PostgreSQL (MVP Stack)

-- Create logical context schemas
CREATE SCHEMA IF NOT EXISTS identity;
CREATE SCHEMA IF NOT EXISTS assessment;
CREATE SCHEMA IF NOT EXISTS readiness;
CREATE SCHEMA IF NOT EXISTS work;
CREATE SCHEMA IF NOT EXISTS learning;

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- =========================================================================
-- identity schema
-- =========================================================================

CREATE TABLE IF NOT EXISTS identity.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    handle text UNIQUE NOT NULL,
    profession text,
    display_name text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS identity.consent_records (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    scope text NOT NULL,
    version integer NOT NULL,
    granted boolean NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================================================================
-- assessment schema
-- =========================================================================

CREATE TABLE IF NOT EXISTS assessment.attempts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================================================================
-- readiness schema
-- =========================================================================

CREATE TABLE IF NOT EXISTS readiness.evidence_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id uuid NOT NULL REFERENCES identity.profiles(id) ON DELETE CASCADE,
    type text NOT NULL,
    payload jsonb NOT NULL,
    source text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS readiness.snapshots (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id uuid NOT NULL REFERENCES identity.profiles(id) ON DELETE CASCADE,
    composite numeric NOT NULL,
    ci_low numeric NOT NULL,
    ci_high numeric NOT NULL,
    level text NOT NULL,
    model_version text NOT NULL,
    dna jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS readiness.scores (
    profile_id uuid PRIMARY KEY REFERENCES identity.profiles(id) ON DELETE CASCADE,
    composite numeric NOT NULL,
    ci_low numeric NOT NULL,
    ci_high numeric NOT NULL,
    level text NOT NULL,
    model_version text NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS readiness.outbox (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
    aggregate text NOT NULL,
    type text NOT NULL,
    payload jsonb NOT NULL,
    published boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================================================================
-- work schema
-- =========================================================================

CREATE TABLE IF NOT EXISTS work.challenge_attempts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    challenge_id uuid NOT NULL,
    status text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS work.artifacts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    attempt_id uuid NOT NULL REFERENCES work.challenge_attempts(id) ON DELETE CASCADE,
    storage_path text NOT NULL,
    status text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================================================================
-- learning schema
-- =========================================================================

CREATE TABLE IF NOT EXISTS learning.missions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    kind text NOT NULL,
    status text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS learning.streaks (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    current integer NOT NULL DEFAULT 0,
    longest integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- =========================================================================
-- Row Level Security (RLS) Configuration
-- =========================================================================

-- Enable RLS on all tables
ALTER TABLE identity.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment.attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE readiness.evidence_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE readiness.snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE readiness.scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE readiness.outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE work.challenge_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE work.artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning.streaks ENABLE ROW LEVEL SECURITY;

-- 1. Profiles: Users can select, insert, and update their own profile
CREATE POLICY profiles_owner_policy ON identity.profiles
    FOR ALL TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- 2. Consent Records: Owner can insert or read their consent records, no updates or deletes allowed
CREATE POLICY consent_records_select_policy ON identity.consent_records
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

CREATE POLICY consent_records_insert_policy ON identity.consent_records
    FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid());

-- 3. Assessment Attempts: Owner can select/insert/update their attempts
CREATE POLICY attempts_owner_policy ON assessment.attempts
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- 4. Evidence Events: Owner can only read their evidence events (NO INSERT/UPDATE/DELETE policies for users)
CREATE POLICY evidence_events_select_policy ON readiness.evidence_events
    FOR SELECT TO authenticated
    USING (profile_id = auth.uid());

-- 5. Snapshots: Owner can only read their snapshots (NO INSERT/UPDATE/DELETE policies for users)
CREATE POLICY snapshots_select_policy ON readiness.snapshots
    FOR SELECT TO authenticated
    USING (profile_id = auth.uid());

-- 6. Scores: Owner can only read their score (NO INSERT/UPDATE/DELETE policies for users)
CREATE POLICY scores_select_policy ON readiness.scores
    FOR SELECT TO authenticated
    USING (profile_id = auth.uid());

-- 7. Outbox: Owner can read and write their own outbox events
CREATE POLICY outbox_owner_policy ON readiness.outbox
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- 8. Challenge Attempts: Owner can select/insert/update their challenge attempts
CREATE POLICY challenge_attempts_owner_policy ON work.challenge_attempts
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- 9. Artifacts: Owner can select/insert/update their artifacts
CREATE POLICY artifacts_owner_policy ON work.artifacts
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- 10. Missions: Owner can select/insert/update their missions
CREATE POLICY missions_owner_policy ON learning.missions
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- 11. Streaks: Owner can select/insert/update their streaks
CREATE POLICY streaks_owner_policy ON learning.streaks
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- =========================================================================
-- Append-Only Triggers Configuration (Immutability Enforcement)
-- =========================================================================

CREATE OR REPLACE FUNCTION enforce_append_only()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Operation denied: this table is append-only and existing records cannot be modified or deleted.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER block_mutations_evidence_events
    BEFORE UPDATE OR DELETE ON readiness.evidence_events
    FOR EACH ROW
    EXECUTE FUNCTION enforce_append_only();

CREATE TRIGGER block_mutations_snapshots
    BEFORE UPDATE OR DELETE ON readiness.snapshots
    FOR EACH ROW
    EXECUTE FUNCTION enforce_append_only();

CREATE TRIGGER block_mutations_consent_records
    BEFORE UPDATE OR DELETE ON identity.consent_records
    FOR EACH ROW
    EXECUTE FUNCTION enforce_append_only();
