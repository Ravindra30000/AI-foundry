-- Migration 0017: Community Pods, Projects, and Custom Workflows (BYOW) Schema

CREATE SCHEMA IF NOT EXISTS community;

-- 1. Create community.pods table
CREATE TABLE IF NOT EXISTS community.pods (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text UNIQUE NOT NULL,
    description text NOT NULL,
    profession text NOT NULL, -- 'pm', 'dev', 'mkt', or 'general'
    created_at timestamptz DEFAULT now()
);

-- 2. Create community.pod_memberships table
CREATE TABLE IF NOT EXISTS community.pod_memberships (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id uuid NOT NULL REFERENCES community.pods(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamptz DEFAULT now(),
    UNIQUE(pod_id, user_id)
);

-- 3. Create community.pod_posts table
CREATE TABLE IF NOT EXISTS community.pod_posts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    pod_id uuid NOT NULL REFERENCES community.pods(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    artifact_id uuid NOT NULL REFERENCES work.artifacts(id) ON DELETE CASCADE,
    title text NOT NULL,
    content text,
    status text NOT NULL DEFAULT 'active', -- 'active', 'flagged', 'hidden'
    created_at timestamptz DEFAULT now()
);

-- 4. Create community.pod_feedback table
CREATE TABLE IF NOT EXISTS community.pod_feedback (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid NOT NULL REFERENCES community.pod_posts(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content text NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- 5. Create community.flags table
CREATE TABLE IF NOT EXISTS community.flags (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid NOT NULL REFERENCES community.pod_posts(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    reason text NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- 6. Create work.projects table
CREATE TABLE IF NOT EXISTS work.projects (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    status text NOT NULL DEFAULT 'active', -- 'active', 'completed'
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 7. Modify work.challenge_attempts table to support project references
ALTER TABLE work.challenge_attempts ADD COLUMN IF NOT EXISTS project_id uuid REFERENCES work.projects(id) ON DELETE CASCADE;

-- 8. Create work.custom_workflows table for BYOW
CREATE TABLE IF NOT EXISTS work.custom_workflows (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text NOT NULL,
    expected_artifact text NOT NULL,
    dimensions text[] NOT NULL,
    status text NOT NULL DEFAULT 'approved', -- 'pending', 'approved', 'rejected'
    created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE community.pods ENABLE ROW LEVEL SECURITY;
ALTER TABLE community.pod_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE community.pod_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE community.pod_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE community.flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE work.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE work.custom_workflows ENABLE ROW LEVEL SECURITY;

-- 9. Create RLS Policies
-- community.pods policies
CREATE POLICY pods_select_policy ON community.pods
    FOR SELECT TO authenticated, anon
    USING (true);

-- community.pod_memberships policies
CREATE POLICY pod_memberships_select_policy ON community.pod_memberships
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY pod_memberships_owner_policy ON community.pod_memberships
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- community.pod_posts policies
CREATE POLICY pod_posts_select_policy ON community.pod_posts
    FOR SELECT TO authenticated, anon
    USING (status = 'active');

CREATE POLICY pod_posts_owner_policy ON community.pod_posts
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- community.pod_feedback policies
CREATE POLICY pod_feedback_select_policy ON community.pod_feedback
    FOR SELECT TO authenticated, anon
    USING (true);

CREATE POLICY pod_feedback_owner_policy ON community.pod_feedback
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- community.flags policies
CREATE POLICY flags_insert_policy ON community.flags
    FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid());

CREATE POLICY flags_admin_policy ON community.flags
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM identity.user_roles ur 
            WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
        )
    );

-- work.projects policies
CREATE POLICY projects_owner_policy ON work.projects
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- work.custom_workflows policies
CREATE POLICY custom_workflows_owner_policy ON work.custom_workflows
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- Allow anyone to read custom workflows so they can be run in the workspace
CREATE POLICY custom_workflows_read_policy ON work.custom_workflows
    FOR SELECT TO authenticated
    USING (true);

-- 10. RPC Helper Functions

-- public.get_pods
CREATE OR REPLACE FUNCTION public.get_pods()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, community, auth
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_result jsonb;
BEGIN
  SELECT coalesce(jsonb_agg(t), '[]'::jsonb) INTO v_result
  FROM (
    SELECT 
      p.id,
      p.name,
      p.description,
      p.profession,
      p.created_at,
      (SELECT count(*)::integer FROM community.pod_memberships pm WHERE pm.pod_id = p.id) as member_count,
      EXISTS (
        SELECT 1 FROM community.pod_memberships pm 
        WHERE pm.pod_id = p.id AND pm.user_id = v_user_id
      ) as joined
    FROM community.pods p
    ORDER BY p.name ASC
  ) t;
  
  RETURN v_result;
END;
$$;

-- public.join_pod
CREATE OR REPLACE FUNCTION public.join_pod(p_pod_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, community, auth
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_membership_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO community.pod_memberships (pod_id, user_id)
  VALUES (p_pod_id, v_user_id)
  ON CONFLICT (pod_id, user_id) DO NOTHING
  RETURNING id INTO v_membership_id;

  RETURN jsonb_build_object('success', true, 'membership_id', v_membership_id);
END;
$$;

-- public.leave_pod
CREATE OR REPLACE FUNCTION public.leave_pod(p_pod_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, community, auth
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  DELETE FROM community.pod_memberships
  WHERE pod_id = p_pod_id AND user_id = v_user_id;

  RETURN jsonb_build_object('success', true);
END;
$$;

-- public.create_pod_post
CREATE OR REPLACE FUNCTION public.create_pod_post(
  p_pod_id uuid,
  p_artifact_id uuid,
  p_title text,
  p_content text,
  p_consent_granted boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, community, work, identity, auth, readiness
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_artifact_owner uuid;
  v_confidential boolean;
  v_post_id uuid;
  v_consent_exists boolean;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- 1. Get artifact metadata and verify ownership
  SELECT user_id, confidential INTO v_artifact_owner, v_confidential
  FROM work.artifacts
  WHERE id = p_artifact_id;

  IF v_artifact_owner IS NULL THEN
    RAISE EXCEPTION 'Artifact not found';
  END IF;

  IF v_artifact_owner != v_user_id THEN
    RAISE EXCEPTION 'You do not own this artifact';
  END IF;

  -- 2. Handle confidential consent checks
  IF v_confidential = true THEN
    -- Check if consent already exists
    SELECT EXISTS (
      SELECT 1 FROM identity.consent_records 
      WHERE user_id = v_user_id 
        AND scope = 'pod_share:' || p_artifact_id 
        AND granted = true
    ) INTO v_consent_exists;

    IF NOT v_consent_exists THEN
      IF p_consent_granted = true THEN
        -- Record consent
        INSERT INTO identity.consent_records (user_id, scope, version, granted)
        VALUES (v_user_id, 'pod_share:' || p_artifact_id, 1, true);
      ELSE
        RETURN jsonb_build_object('success', false, 'error', 'consent_required');
      END IF;
    END IF;
  END IF;

  -- 3. Insert the post
  INSERT INTO community.pod_posts (pod_id, user_id, artifact_id, title, content)
  VALUES (p_pod_id, v_user_id, p_artifact_id, p_title, p_content)
  RETURNING id INTO v_post_id;

  -- 4. Log outbox event
  PERFORM public.write_outbox_event('community', 'PodPostCreated', jsonb_build_object(
    'post_id', v_post_id,
    'pod_id', p_pod_id,
    'user_id', v_user_id,
    'artifact_id', p_artifact_id
  ));

  RETURN jsonb_build_object('success', true, 'post_id', v_post_id);
END;
$$;

-- public.flag_post
CREATE OR REPLACE FUNCTION public.flag_post(p_post_id uuid, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, community, auth
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Insert flag
  INSERT INTO community.flags (post_id, user_id, reason)
  VALUES (p_post_id, v_user_id, p_reason);

  -- Update post status to flagged
  UPDATE community.pod_posts
  SET status = 'flagged'
  WHERE id = p_post_id;

  RETURN jsonb_build_object('success', true);
END;
$$;

-- public.start_project
CREATE OR REPLACE FUNCTION public.start_project(p_title text, p_description text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, work, auth
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_project_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO work.projects (user_id, title, description, status)
  VALUES (v_user_id, p_title, p_description, 'active')
  RETURNING id INTO v_project_id;

  RETURN jsonb_build_object('success', true, 'project_id', v_project_id);
END;
$$;

-- public.complete_project
CREATE OR REPLACE FUNCTION public.complete_project(p_project_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, work, auth, readiness
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_project_owner uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT user_id INTO v_project_owner FROM work.projects WHERE id = p_project_id;
  IF v_project_owner IS NULL THEN
    RAISE EXCEPTION 'Project not found';
  END IF;

  IF v_project_owner != v_user_id THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  UPDATE work.projects
  SET status = 'completed', updated_at = now()
  WHERE id = p_project_id;

  -- Log outbox event
  PERFORM public.write_outbox_event('work', 'ProjectCompleted', jsonb_build_object(
    'project_id', p_project_id,
    'user_id', v_user_id
  ));

  RETURN jsonb_build_object('success', true);
END;
$$;

-- Grant permissions on functions
GRANT EXECUTE ON FUNCTION public.get_pods() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.join_pod(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.leave_pod(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_pod_post(uuid, uuid, text, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.flag_post(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.start_project(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.complete_project(uuid) TO authenticated;

-- Seed pods
INSERT INTO community.pods (name, description, profession) VALUES
('Product Management Pod', 'For PMs exploring AI product workflows, PRD generation, and validation.', 'pm'),
('Software Engineering Pod', 'For developers optimizing AI coding agents, refactoring, and code review workflows.', 'dev'),
('Marketing & Growth Pod', 'For marketers leveraging LLMs for copywriting, SEO, and audience analysis.', 'mkt'),
('General AI Curation Pod', 'For cross-functional AI techniques, prompt engineering, and core workflows.', 'general')
ON CONFLICT (name) DO UPDATE 
SET description = EXCLUDED.description, profession = EXCLUDED.profession;

-- 11. Expose custom schemas via public views to PostgREST
CREATE OR REPLACE VIEW public.projects WITH (security_invoker = true) AS SELECT * FROM work.projects;
CREATE OR REPLACE VIEW public.challenge_attempts WITH (security_invoker = true) AS SELECT * FROM work.challenge_attempts;
CREATE OR REPLACE VIEW public.artifacts WITH (security_invoker = true) AS SELECT * FROM work.artifacts;
CREATE OR REPLACE VIEW public.custom_workflows WITH (security_invoker = true) AS SELECT * FROM work.custom_workflows;
CREATE OR REPLACE VIEW public.pod_posts WITH (security_invoker = true) AS SELECT * FROM community.pod_posts;
CREATE OR REPLACE VIEW public.pod_feedback WITH (security_invoker = true) AS SELECT * FROM community.pod_feedback;
CREATE OR REPLACE VIEW public.pods WITH (security_invoker = true) AS SELECT * FROM community.pods;
CREATE OR REPLACE VIEW public.pod_memberships WITH (security_invoker = true) AS SELECT * FROM community.pod_memberships;
CREATE OR REPLACE VIEW public.flags WITH (security_invoker = true) AS SELECT * FROM community.flags;

-- 12. Grant schema and table permissions
GRANT USAGE ON SCHEMA work TO authenticated, anon, service_role;
GRANT USAGE ON SCHEMA community TO authenticated, anon, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA work TO authenticated, anon, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA community TO authenticated, anon, service_role;

NOTIFY pgrst, 'reload schema';
