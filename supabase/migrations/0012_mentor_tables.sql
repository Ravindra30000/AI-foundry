-- Migration 0012: Mentor Tables and RLS policies

CREATE TABLE IF NOT EXISTS learning.mentor_threads (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title text NOT NULL,
    artifact_id uuid REFERENCES work.artifacts(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS learning.mentor_messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id uuid NOT NULL REFERENCES learning.mentor_threads(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    sender text NOT NULL CHECK (sender IN ('user', 'mentor')),
    content text NOT NULL,
    attribution text,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE learning.mentor_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning.mentor_messages ENABLE ROW LEVEL SECURITY;

-- Policies for mentor_threads
CREATE POLICY mentor_threads_owner_policy ON learning.mentor_threads
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- Policies for mentor_messages
CREATE POLICY mentor_messages_owner_policy ON learning.mentor_messages
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());
