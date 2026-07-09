-- Test suite for Row Level Security score-write isolation
-- This script runs in a transaction and rolls back at the end to keep the DB clean.

BEGIN;

-- 1. Mock a user in auth.users (Supabase Auth schema)
-- Standard fields used for compatibility with Supabase local testing
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role)
VALUES (
    '00000000-0000-0000-0000-000000000001', 
    'user@example.com', 
    'mock_encrypted_password', 
    now(), 
    '{"provider": "email", "providers": ["email"]}', 
    '{}', 
    now(), 
    now(), 
    'authenticated'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Mock a user profile referencing the auth user
INSERT INTO identity.profiles (id, handle, profession, display_name)
VALUES (
    '00000000-0000-0000-0000-000000000001', 
    'test_user_rls', 
    'Software Engineer', 
    'Test User'
)
ON CONFLICT (id) DO NOTHING;

-- 3. Switch to the authenticated role and configure the session claims
SET LOCAL role TO authenticated;
SELECT set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);

-- 4. Verify auth.uid() function evaluates correctly
DO $$
BEGIN
    IF auth.uid() != '00000000-0000-0000-0000-000000000001'::uuid THEN
        RAISE EXCEPTION 'auth.uid() mock setup failed: expected 00000000-0000-0000-0000-000000000001, got %', auth.uid();
    END IF;
END;
$$;

-- 5. ASSERTION: Authenticated user CANNOT insert into readiness.scores
DO $$
BEGIN
    BEGIN
        INSERT INTO readiness.scores (profile_id, composite, ci_low, ci_high, level, model_version)
        VALUES ('00000000-0000-0000-0000-000000000001', 85.0, 80.0, 90.0, 'Established', 'v1.0');
        
        -- If we reach this line, the insertion succeeded (violation)
        RAISE EXCEPTION 'Security breach: Authenticated user was able to bypass RLS and insert into readiness.scores!';
    EXCEPTION WHEN insufficient_privilege THEN
        -- RLS correctly blocked the write
        RAISE NOTICE 'RLS Check Passed: Authenticated user write to readiness.scores was blocked.';
    END;
END;
$$;

-- 6. ASSERTION: Authenticated user CANNOT insert into readiness.evidence_events
DO $$
BEGIN
    BEGIN
        INSERT INTO readiness.evidence_events (profile_id, type, payload, source)
        VALUES ('00000000-0000-0000-0000-000000000001', 'AssessmentCompleted', '{"score": 92.5}', 'client-direct');
        
        -- If we reach this line, the insertion succeeded (violation)
        RAISE EXCEPTION 'Security breach: Authenticated user was able to bypass RLS and insert into readiness.evidence_events!';
    EXCEPTION WHEN insufficient_privilege THEN
        -- RLS correctly blocked the write
        RAISE NOTICE 'RLS Check Passed: Authenticated user write to readiness.evidence_events was blocked.';
    END;
END;
$$;

-- 7. Switch back to postgres role to verify the service_role (Engine) CAN write
SET LOCAL role TO postgres;

DO $$
BEGIN
    -- This should succeed as postgres/service_role bypasses RLS policies
    INSERT INTO readiness.scores (profile_id, composite, ci_low, ci_high, level, model_version)
    VALUES ('00000000-0000-0000-0000-000000000001', 85.0, 80.0, 90.0, 'Established', 'v1.0')
    ON CONFLICT (profile_id) DO UPDATE 
    SET composite = EXCLUDED.composite, updated_at = now();
    
    RAISE NOTICE 'Engine Write Check Passed: service_role/postgres bypasses RLS and writes to readiness.scores.';
END;
$$;

-- 8. Rollback execution to keep database clean
ROLLBACK;
