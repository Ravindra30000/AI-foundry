-- Migration 0016: Portfolio Schema, Tables, RLS, and RPC functions

CREATE SCHEMA IF NOT EXISTS portfolio;

-- 1. Create portfolios table
CREATE TABLE IF NOT EXISTS portfolio.portfolios (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    published boolean NOT NULL DEFAULT false,
    bio text,
    featured_skills text[],
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Create portfolio_items table
CREATE TABLE IF NOT EXISTS portfolio.portfolio_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    portfolio_id uuid NOT NULL REFERENCES portfolio.portfolios(id) ON DELETE CASCADE,
    artifact_id uuid NOT NULL REFERENCES work.artifacts(id) ON DELETE CASCADE,
    display_order integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(portfolio_id, artifact_id)
);

-- 3. Modify work.artifacts table to store solution content and review data
ALTER TABLE work.artifacts ADD COLUMN IF NOT EXISTS solution_text text;
ALTER TABLE work.artifacts ADD COLUMN IF NOT EXISTS review_result jsonb;
ALTER TABLE work.artifacts ADD COLUMN IF NOT EXISTS confidential boolean NOT NULL DEFAULT false;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE portfolio.portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio.portfolio_items ENABLE ROW LEVEL SECURITY;

-- 5. Create RLS Policies
-- Owner policy on portfolios (full access)
CREATE POLICY portfolios_owner_policy ON portfolio.portfolios
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- Public select policy on portfolios (read published portfolios)
CREATE POLICY portfolios_public_read ON portfolio.portfolios
    FOR SELECT USING (published = true);

-- Owner policy on portfolio_items (full access)
CREATE POLICY portfolio_items_owner_policy ON portfolio.portfolio_items
    FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM portfolio.portfolios p 
            WHERE p.id = portfolio_id AND p.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM portfolio.portfolios p 
            WHERE p.id = portfolio_id AND p.user_id = auth.uid()
        )
    );

-- Public select policy on portfolio_items (read curated items of published portfolios)
CREATE POLICY portfolio_items_public_read ON portfolio.portfolio_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM portfolio.portfolios p 
            WHERE p.id = portfolio_id AND p.published = true
        )
    );

-- Policy on work.artifacts to allow public select if curated in a published portfolio
CREATE POLICY artifacts_public_portfolio_read ON work.artifacts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM portfolio.portfolios p
            JOIN portfolio.portfolio_items pi ON p.id = pi.portfolio_id
            WHERE pi.artifact_id = work.artifacts.id AND p.published = true
        )
    );

-- 6. Helper RPC Functions
-- RPC to get private portfolio data for current user
CREATE OR REPLACE FUNCTION public.get_my_portfolio_data()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, portfolio, identity, work, learning, readiness
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_profile record;
  v_portfolio record;
  v_score record;
  v_artifacts jsonb;
  v_result jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Fetch profile
  SELECT * INTO v_profile FROM identity.profiles WHERE id = v_user_id;

  -- Fetch or create portfolio
  SELECT * INTO v_portfolio FROM portfolio.portfolios WHERE user_id = v_user_id;
  IF v_portfolio.id IS NULL THEN
    INSERT INTO portfolio.portfolios (user_id, published)
    VALUES (v_user_id, false)
    RETURNING * INTO v_portfolio;
  END IF;

  -- Fetch current score
  SELECT * INTO v_score FROM readiness.scores WHERE profile_id = v_user_id ORDER BY created_at DESC LIMIT 1;

  -- Fetch all completed artifacts for user with curation status
  SELECT coalesce(jsonb_agg(t), '[]'::jsonb) INTO v_artifacts
  FROM (
    SELECT 
      a.id as artifact_id,
      a.solution_text,
      a.review_result,
      a.confidential,
      a.created_at,
      coalesce(r.title, 'Completed Milestone') as title,
      coalesce(r.dimension, 'General') as dimension,
      EXISTS (
        SELECT 1 FROM portfolio.portfolio_items pi 
        WHERE pi.portfolio_id = v_portfolio.id AND pi.artifact_id = a.id
      ) as is_curated
    FROM work.artifacts a
    LEFT JOIN work.challenge_attempts ca ON a.attempt_id = ca.id
    LEFT JOIN learning.roadmap_items r ON ca.challenge_id = r.id
    WHERE a.user_id = v_user_id
    ORDER BY a.created_at DESC
  ) t;

  -- Build response json
  v_result := jsonb_build_object(
    'profile', jsonb_build_object(
      'handle', v_profile.handle,
      'display_name', v_profile.display_name,
      'profession', v_profile.profession,
      'role_seniority', v_profile.role_seniority,
      'experience', v_profile.experience
    ),
    'portfolio', jsonb_build_object(
      'id', v_portfolio.id,
      'published', v_portfolio.published,
      'bio', v_portfolio.bio,
      'featured_skills', v_portfolio.featured_skills
    ),
    'score', CASE WHEN v_score.composite IS NOT NULL THEN
      jsonb_build_object(
        'composite', v_score.composite,
        'level', v_score.level,
        'confidence_interval', v_score.ci_high - v_score.ci_low
      )
    ELSE NULL END,
    'artifacts', v_artifacts
  );

  RETURN v_result;
END;
$$;

-- RPC to get public portfolio data
CREATE OR REPLACE FUNCTION public.get_public_portfolio_data(p_handle text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, portfolio, identity, work, learning, readiness
AS $$
DECLARE
  v_profile record;
  v_portfolio record;
  v_score record;
  v_artifacts jsonb;
  v_result jsonb;
BEGIN
  -- Find profile by handle
  SELECT * INTO v_profile FROM identity.profiles WHERE handle = p_handle;
  IF v_profile.id IS NULL THEN
    RETURN NULL;
  END IF;

  -- Fetch portfolio (must be published)
  SELECT * INTO v_portfolio FROM portfolio.portfolios WHERE user_id = v_profile.id AND published = true;
  IF v_portfolio.id IS NULL THEN
    RETURN NULL;
  END IF;

  -- Fetch score
  SELECT * INTO v_score FROM readiness.scores WHERE profile_id = v_profile.id ORDER BY created_at DESC LIMIT 1;

  -- Fetch ONLY curated artifacts for the public portfolio
  SELECT coalesce(jsonb_agg(t), '[]'::jsonb) INTO v_artifacts
  FROM (
    SELECT 
      a.id as artifact_id,
      a.solution_text,
      a.review_result,
      a.confidential,
      a.created_at,
      coalesce(r.title, 'Completed Milestone') as title,
      coalesce(r.dimension, 'General') as dimension
    FROM portfolio.portfolio_items pi
    JOIN work.artifacts a ON pi.artifact_id = a.id
    LEFT JOIN work.challenge_attempts ca ON a.attempt_id = ca.id
    LEFT JOIN learning.roadmap_items r ON ca.challenge_id = r.id
    WHERE pi.portfolio_id = v_portfolio.id
    ORDER BY pi.display_order ASC, a.created_at DESC
  ) t;

  -- Build public response
  v_result := jsonb_build_object(
    'profile', jsonb_build_object(
      'handle', v_profile.handle,
      'display_name', v_profile.display_name,
      'profession', v_profile.profession,
      'role_seniority', v_profile.role_seniority,
      'experience', v_profile.experience
    ),
    'portfolio', jsonb_build_object(
      'published', v_portfolio.published,
      'bio', v_portfolio.bio,
      'featured_skills', v_portfolio.featured_skills
    ),
    'score', CASE WHEN v_score.composite IS NOT NULL THEN
      jsonb_build_object(
        'composite', v_score.composite,
        'level', v_score.level,
        'confidence_interval', v_score.ci_high - v_score.ci_low
      )
    ELSE NULL END,
    'artifacts', v_artifacts
  );

  RETURN v_result;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.get_my_portfolio_data TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_portfolio_data TO anon, authenticated;

-- RPC to publish portfolio
CREATE OR REPLACE FUNCTION public.publish_portfolio(p_consented_artifacts uuid[])
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'portfolio', 'identity', 'work', 'learning', 'readiness'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_portfolio_id uuid;
  v_unconsented_confidential_count integer;
  v_artifact_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT id INTO v_portfolio_id FROM portfolio.portfolios WHERE user_id = v_user_id;
  IF v_portfolio_id IS NULL THEN
    RAISE EXCEPTION 'Portfolio not found';
  END IF;

  -- Verify if there are curated confidential artifacts that aren't in the consented array
  SELECT count(*) INTO v_unconsented_confidential_count
  FROM portfolio.portfolio_items pi
  JOIN work.artifacts a ON pi.artifact_id = a.id
  WHERE pi.portfolio_id = v_portfolio_id
    AND a.confidential = true
    AND NOT (a.id = ANY(p_consented_artifacts));

  IF v_unconsented_confidential_count > 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'confidential_locked');
  END IF;

  -- Insert consent records for the consented items
  FOREACH v_artifact_id IN ARRAY p_consented_artifacts LOOP
    -- Only insert if it actually is curated on this portfolio and is confidential
    IF EXISTS (
      SELECT 1 FROM portfolio.portfolio_items pi
      JOIN work.artifacts a ON pi.artifact_id = a.id
      WHERE pi.portfolio_id = v_portfolio_id 
        AND pi.artifact_id = v_artifact_id 
        AND a.confidential = true
    ) THEN
      IF NOT EXISTS (
        SELECT 1 FROM identity.consent_records 
        WHERE user_id = v_user_id AND scope = 'portfolio_publish:' || v_artifact_id AND granted = true
      ) THEN
        INSERT INTO identity.consent_records (user_id, scope, version, granted)
        VALUES (v_user_id, 'portfolio_publish:' || v_artifact_id, 1, true);
      END IF;
    END IF;
  END LOOP;

  -- Update portfolios set published = true
  UPDATE portfolio.portfolios SET published = true, updated_at = now() WHERE id = v_portfolio_id;

  -- Write outbox event
  PERFORM public.write_outbox_event('portfolio', 'PortfolioPublished', jsonb_build_object(
    'portfolio_id', v_portfolio_id,
    'user_id', v_user_id,
    'consented_artifacts', p_consented_artifacts
  ));

  RETURN jsonb_build_object('success', true);
END;
$$;

-- RPC to unpublish portfolio
CREATE OR REPLACE FUNCTION public.unpublish_portfolio()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'portfolio', 'identity', 'work', 'learning', 'readiness'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_portfolio_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT id INTO v_portfolio_id FROM portfolio.portfolios WHERE user_id = v_user_id;
  IF v_portfolio_id IS NULL THEN
    RAISE EXCEPTION 'Portfolio not found';
  END IF;

  UPDATE portfolio.portfolios SET published = false, updated_at = now() WHERE id = v_portfolio_id;

  PERFORM public.write_outbox_event('portfolio', 'PortfolioUnpublished', jsonb_build_object(
    'portfolio_id', v_portfolio_id,
    'user_id', v_user_id
  ));

  RETURN jsonb_build_object('success', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.publish_portfolio(uuid[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.unpublish_portfolio() TO authenticated;

