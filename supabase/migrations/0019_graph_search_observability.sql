-- Migration 0019: Graph, Search, and Observability optimizations

-- 1. Create learning.graph_edges table if not exists
CREATE TABLE IF NOT EXISTS learning.graph_edges (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    from_challenge_id text NOT NULL,
    to_challenge_id text NOT NULL,
    profession text NOT NULL,
    count integer NOT NULL DEFAULT 1,
    average_delta numeric NOT NULL DEFAULT 0.0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT unique_edge UNIQUE (from_challenge_id, to_challenge_id, profession)
);

-- Enable RLS
ALTER TABLE learning.graph_edges ENABLE ROW LEVEL SECURITY;

-- Create select policy for graph_edges
CREATE POLICY graph_edges_select_policy ON learning.graph_edges
    FOR SELECT TO authenticated, anon
    USING (true);

-- 2. Consented Graph Projection trigger function
CREATE OR REPLACE FUNCTION public.project_challenge_to_graph()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, learning, identity, auth
AS $$
DECLARE
  v_user_id uuid := NEW.user_id;
  v_consent_granted boolean;
  v_profession text;
  v_prev_completed_title text;
  v_expected_delta numeric := NEW.expected_delta;
BEGIN
  -- Only project if status changed to 'completed'
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    -- Check if consent for 'graph' is active (granted = true)
    SELECT granted INTO v_consent_granted
    FROM identity.consent_records
    WHERE user_id = v_user_id AND scope = 'graph'
    ORDER BY created_at DESC
    LIMIT 1;

    -- Gate the projection
    IF v_consent_granted = true THEN
      -- Get user's profession
      SELECT profession INTO v_profession
      FROM identity.profiles
      WHERE id = v_user_id;

      IF v_profession IS NULL THEN
        v_profession := 'dev';
      END IF;

      -- Find user's previously completed roadmap item (other than current)
      SELECT title INTO v_prev_completed_title
      FROM learning.roadmap_items
      WHERE user_id = v_user_id 
        AND status = 'completed' 
        AND id != NEW.id
        AND completed_at IS NOT NULL
      ORDER BY completed_at DESC
      LIMIT 1;

      -- Create transition edge if previous exists
      IF v_prev_completed_title IS NOT NULL THEN
        INSERT INTO learning.graph_edges (from_challenge_id, to_challenge_id, profession, count, average_delta)
        VALUES (v_prev_completed_title, NEW.title, v_profession, 1, v_expected_delta)
        ON CONFLICT (from_challenge_id, to_challenge_id, profession)
        DO UPDATE SET 
          count = learning.graph_edges.count + 1,
          average_delta = (learning.graph_edges.average_delta * learning.graph_edges.count + EXCLUDED.average_delta) / (learning.graph_edges.count + 1),
          updated_at = now();
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- Create the trigger
DROP TRIGGER IF EXISTS project_challenge_to_graph_trg ON learning.roadmap_items;
CREATE TRIGGER project_challenge_to_graph_trg
AFTER UPDATE ON learning.roadmap_items
FOR EACH ROW
EXECUTE FUNCTION public.project_challenge_to_graph();

-- 3. GIN Full-Text indices for consented search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS pods_name_trgm_idx ON community.pods USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS pods_desc_trgm_idx ON community.pods USING gin (description gin_trgm_ops);

CREATE INDEX IF NOT EXISTS pod_posts_title_trgm_idx ON community.pod_posts USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS pod_posts_content_trgm_idx ON community.pod_posts USING gin (content gin_trgm_ops);

CREATE INDEX IF NOT EXISTS custom_workflows_title_trgm_idx ON work.custom_workflows USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS custom_workflows_desc_trgm_idx ON work.custom_workflows USING gin (description gin_trgm_ops);

-- 4. Seed initial mock graph edges
INSERT INTO learning.graph_edges (from_challenge_id, to_challenge_id, profession, count, average_delta)
VALUES
  ('Structured Schema Extraction', 'Multi-Agent API Pipelines', 'dev', 12, 0.20),
  ('Multi-Agent API Pipelines', 'Critical Code Audit & Safety Gates', 'dev', 8, 0.18),
  ('Spec Framing & PRD Validation', 'Automated Competitive Audit', 'pm', 15, 0.19),
  ('Automated Competitive Audit', 'Agentic Product Prioritization', 'pm', 10, 0.17),
  ('Copy Variation & Audience Alignment', 'High-Volume Campaign Pipeline', 'mkt', 9, 0.21),
  ('High-Volume Campaign Pipeline', 'Governance & Output Compliance', 'mkt', 7, 0.16)
ON CONFLICT (from_challenge_id, to_challenge_id, profession) DO UPDATE
SET count = EXCLUDED.count, average_delta = EXCLUDED.average_delta;

-- Create view for graph edges
CREATE OR REPLACE VIEW public.graph_edges WITH (security_invoker = true) AS SELECT * FROM learning.graph_edges;

GRANT USAGE ON SCHEMA learning TO authenticated, anon, service_role;
GRANT ALL PRIVILEGES ON learning.graph_edges TO authenticated, anon, service_role;

NOTIFY pgrst, 'reload schema';
