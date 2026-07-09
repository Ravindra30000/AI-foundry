-- Migration 0009: Roadmap Tables and RLS policies

CREATE TABLE IF NOT EXISTS learning.roadmaps (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS learning.roadmap_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    roadmap_id uuid NOT NULL REFERENCES learning.roadmaps(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text NOT NULL,
    type text NOT NULL CHECK (type IN ('challenge', 'project')),
    target_id uuid, -- Reference to the challenge or project
    status text NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'completed', 'skipped')),
    rationale text NOT NULL,
    expected_delta numeric NOT NULL DEFAULT 0.0,
    dimension text NOT NULL,
    sequence_order integer NOT NULL,
    completed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Extend learning.missions to support additional details
ALTER TABLE learning.missions ADD COLUMN IF NOT EXISTS title text;
ALTER TABLE learning.missions ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE learning.missions ADD COLUMN IF NOT EXISTS challenge_id uuid;
ALTER TABLE learning.missions ADD COLUMN IF NOT EXISTS completed_at timestamptz;

-- Enable RLS
ALTER TABLE learning.roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning.roadmap_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY roadmaps_owner_policy ON learning.roadmaps
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE POLICY roadmap_items_owner_policy ON learning.roadmap_items
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());
