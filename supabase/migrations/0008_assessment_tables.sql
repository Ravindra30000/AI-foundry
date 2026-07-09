-- Migration 0008: Baseline Assessment Tables and RPC Functions

CREATE TABLE IF NOT EXISTS assessment.items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    dimension text NOT NULL,
    question_text text NOT NULL,
    options jsonb NOT NULL, -- Array of objects: [{"value": "a", "text": "..."}, ...]
    correct_option text NOT NULL, -- e.g., 'b'
    difficulty numeric NOT NULL DEFAULT 0.5,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assessment.responses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id uuid NOT NULL REFERENCES assessment.attempts(id) ON DELETE CASCADE,
    item_id uuid NOT NULL REFERENCES assessment.items(id) ON DELETE CASCADE,
    selected_option text NOT NULL,
    is_correct boolean NOT NULL,
    time_spent_ms integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT unique_attempt_item UNIQUE (attempt_id, item_id)
);

-- Modify assessment.attempts to add progress tracking
ALTER TABLE assessment.attempts ADD COLUMN IF NOT EXISTS current_item_index integer NOT NULL DEFAULT 0;
ALTER TABLE assessment.attempts ADD COLUMN IF NOT EXISTS completed_at timestamptz;
ALTER TABLE assessment.attempts ADD COLUMN IF NOT EXISTS profession text;

-- Enable RLS
ALTER TABLE assessment.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment.responses ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY items_select_policy ON assessment.items
    FOR SELECT TO authenticated
    USING (true);

CREATE POLICY responses_owner_policy ON assessment.responses
    FOR ALL TO authenticated
    USING (EXISTS (
        SELECT 1 FROM assessment.attempts a
        WHERE a.id = attempt_id AND a.user_id = auth.uid()
    ))
    WITH CHECK (EXISTS (
        SELECT 1 FROM assessment.attempts a
        WHERE a.id = attempt_id AND a.user_id = auth.uid()
    ));

-- Seed 8 scenario questions (one for each of the 8 dimensions)
INSERT INTO assessment.items (dimension, question_text, options, correct_option, difficulty) VALUES
(
  'Foundations',
  'When explaining to a business stakeholder why a language model generates different responses for the exact same prompt, which explanation is most technically accurate?',
  '[
    {"value": "a", "text": "The model is retraining itself dynamically in real-time based on session history."},
    {"value": "b", "text": "LLMs are inherently probabilistic; the ''temperature'' parameter controls randomness in token selection."},
    {"value": "c", "text": "Your browser session sends distinct context tokens that alter the model''s weight matrices."},
    {"value": "d", "text": "The model alternates between different fine-tuned sub-networks to balance server load."}
  ]'::jsonb,
  'b',
  0.5
),
(
  'Prompting & Direction',
  'You want a model to extract key points from a long document, format them as JSON, and ensure no hallucinated claims are included. Which prompting strategy is most effective?',
  '[
    {"value": "a", "text": "A simple instructions prompt: ''Summarize the attached document as JSON without lying.''"},
    {"value": "b", "text": "Few-shot prompting with strict JSON schemas, combined with structured constraints and a ''rag-verification'' step."},
    {"value": "c", "text": "An emotional leverage prompt, asking the AI to perform perfectly for an important presentation."},
    {"value": "d", "text": "Splitting the text into single words and prompting the model to classify each word''s relevance."}
  ]'::jsonb,
  'b',
  0.5
),
(
  'Workflow Maturity',
  'When designing an automated agentic workflow to draft reports, how should you structure the process to ensure high-quality outputs?',
  '[
    {"value": "a", "text": "Send a single long prompt to a model and save the output directly to the database."},
    {"value": "b", "text": "Chain multiple steps: research/retrieval, drafting, critical editing by a separate prompt, and a human-in-the-loop review gate."},
    {"value": "c", "text": "Run 10 parallel identical prompts and select the longest draft."},
    {"value": "d", "text": "Ask the model to write code that writes the report, then run that code blindly."}
  ]'::jsonb,
  'b',
  0.5
),
(
  'Automation & Leverage',
  'You need to scale a prompt-based classification task to 50,000 customer reviews. What is the most efficient and cost-effective approach?',
  '[
    {"value": "a", "text": "Paste them in batches of 100 into a web chatbot interface manually."},
    {"value": "b", "text": "Write a script to call a lightweight model API with batching, local caching, and exponential backoff."},
    {"value": "c", "text": "Fine-tune a 70B parameter open-source model from scratch on a single local GPU."},
    {"value": "d", "text": "Use a slow, expensive reasoning model for every review to maximize precision."}
  ]'::jsonb,
  'b',
  0.5
),
(
  'Judgment & Decision-Making',
  'A model suggests a complex code optimization that looks extremely elegant but uses a library function you aren''t familiar with. What is your first action?',
  '[
    {"value": "a", "text": "Merge the code immediately to staging because the model writes cleaner code than humans."},
    {"value": "b", "text": "Research the library function, check for security vulnerabilities, run isolated unit tests, and verify performance."},
    {"value": "c", "text": "Reject the code entirely because models should never write production code."},
    {"value": "d", "text": "Prompt another model: ''Is this optimization safe?'' and trust its yes/no response."}
  ]'::jsonb,
  'b',
  0.5
),
(
  'Ethics, Safety & Governance',
  'You are deploying a customer-facing chatbot. A user starts asking the chatbot to bypass safety constraints or write malicious code. How should the system handle this?',
  '[
    {"value": "a", "text": "Echo the user''s instructions back to show them what they entered."},
    {"value": "b", "text": "Enforce system prompt instructions, run input safety classifiers, validate outputs, and return a neutral refusal."},
    {"value": "c", "text": "Permanently delete the user''s account automatically without warning."},
    {"value": "d", "text": "Disable the chatbot''s system instructions temporarily to avoid frustrating the customer."}
  ]'::jsonb,
  'b',
  0.5
),
(
  'Collaboration & Diffusion',
  'You want to introduce AI tooling to a team of non-technical researchers who are skeptical about AI utility. What is the best adoption strategy?',
  '[
    {"value": "a", "text": "Mandate that they do 100% of their work using the command line API."},
    {"value": "b", "text": "Share a specific, high-friction template and tell them to figure it out."},
    {"value": "c", "text": "Create a shared repository of tested prompts and run a interactive workshop solving one of their common manual tasks."},
    {"value": "d", "text": "Replace their existing software licenses with an generic chatbot subscription overnight."}
  ]'::jsonb,
  'c',
  0.5
),
(
  'Reflection & Habit',
  'How do you maintain and improve your personal AI workflow as new models and techniques are released?',
  '[
    {"value": "a", "text": "Stick strictly to the prompts you wrote last year because they still work."},
    {"value": "b", "text": "Spend 8 hours a day reading social media hype channels without testing anything."},
    {"value": "c", "text": "Periodically test your existing prompts against new models, audit failure points, and refine your prompt libraries."},
    {"value": "d", "text": "Rebuild your entire system architecture from scratch every week."}
  ]'::jsonb,
  'c',
  0.5
);

-- Re-create update_my_profile to support new onboarding steps
CREATE OR REPLACE FUNCTION public.update_my_profile(
  p_handle          text      DEFAULT NULL,
  p_display_name    text      DEFAULT NULL,
  p_profession      text      DEFAULT NULL,
  p_role_seniority  text      DEFAULT NULL,
  p_experience      text      DEFAULT NULL,
  p_tools           text[]    DEFAULT NULL,
  p_goals           text[]    DEFAULT NULL,
  p_onboarding_step text      DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = identity, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_result  jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Validate onboarding_step if provided
  IF p_onboarding_step IS NOT NULL AND
     p_onboarding_step NOT IN ('profession','profile','consent','assessment','score-reveal','roadmap-intro','first-challenge','completed') THEN
    RAISE EXCEPTION 'Invalid onboarding step: %', p_onboarding_step;
  END IF;

  UPDATE identity.profiles
  SET
    handle          = COALESCE(p_handle,          handle),
    display_name    = COALESCE(p_display_name,    display_name),
    profession      = COALESCE(p_profession,      profession),
    role_seniority  = COALESCE(p_role_seniority,  role_seniority),
    experience      = COALESCE(p_experience,      experience),
    tools           = COALESCE(p_tools,           tools),
    goals           = COALESCE(p_goals,           goals),
    onboarding_step = COALESCE(p_onboarding_step, onboarding_step)
  WHERE id = v_user_id
  RETURNING to_jsonb(identity.profiles.*) INTO v_result;

  IF v_result IS NULL THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  RETURN v_result;
END;
$$;

-- =========================================================================
-- assessment RPC handlers
-- =========================================================================

-- 1. start_assessment_session
CREATE OR REPLACE FUNCTION public.start_assessment_session()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = assessment, identity, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_profession text;
  v_attempt_id uuid;
  v_status text;
  v_index integer;
  v_result jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Fetch user profession
  SELECT profession INTO v_profession
  FROM identity.profiles
  WHERE id = v_user_id;

  -- Check if there is an active assessment
  SELECT id, status, current_item_index
  INTO v_attempt_id, v_status, v_index
  FROM assessment.attempts
  WHERE user_id = v_user_id AND status != 'completed'
  ORDER BY created_at DESC
  LIMIT 1;

  -- Create new one if it doesn''t exist
  IF v_attempt_id IS NULL THEN
    INSERT INTO assessment.attempts (user_id, status, current_item_index, profession)
    VALUES (v_user_id, 'in_progress', 0, v_profession)
    RETURNING id, status, current_item_index INTO v_attempt_id, v_status, v_index;
  END IF;

  v_result := jsonb_build_object(
    'attempt_id', v_attempt_id,
    'status', v_status,
    'current_item_index', v_index,
    'profession', v_profession
  );

  RETURN v_result;
END;
$$;

-- 2. get_assessment_session
CREATE OR REPLACE FUNCTION public.get_assessment_session(p_attempt_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = assessment, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_result jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT jsonb_build_object(
    'attempt_id', id,
    'status', status,
    'current_item_index', current_item_index,
    'profession', profession
  ) INTO v_result
  FROM assessment.attempts
  WHERE id = p_attempt_id AND user_id = v_user_id;

  IF v_result IS NULL THEN
    RAISE EXCEPTION 'Assessment session not found or access denied';
  END IF;

  RETURN v_result;
END;
$$;

-- 3. get_next_assessment_item
CREATE OR REPLACE FUNCTION public.get_next_assessment_item(p_attempt_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = assessment, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_index integer;
  v_item_id uuid;
  v_dimension text;
  v_question_text text;
  v_options jsonb;
  v_total_items integer;
  v_result jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Verify user owns the attempt and get current index
  SELECT current_item_index INTO v_index
  FROM assessment.attempts
  WHERE id = p_attempt_id AND user_id = v_user_id;

  IF v_index IS NULL THEN
    RAISE EXCEPTION 'Assessment session not found or access denied';
  END IF;

  -- Count total items
  SELECT COUNT(1) INTO v_total_items FROM assessment.items;

  -- Get question at current_item_index (order by created_at or id)
  SELECT id, dimension, question_text, options
  INTO v_item_id, v_dimension, v_question_text, v_options
  FROM assessment.items
  ORDER BY created_at ASC, id ASC
  LIMIT 1 OFFSET v_index;

  IF v_item_id IS NULL THEN
    -- If index is out of bounds, return completed flag
    RETURN jsonb_build_object('completed', true, 'total_items', v_total_items);
  END IF;

  v_result := jsonb_build_object(
    'completed', false,
    'item_id', v_item_id,
    'dimension', v_dimension,
    'question_text', v_question_text,
    'options', v_options,
    'current_item_index', v_index,
    'total_items', v_total_items
  );

  RETURN v_result;
END;
$$;

-- 4. submit_assessment_answer
CREATE OR REPLACE FUNCTION public.submit_assessment_answer(
  p_attempt_id      uuid,
  p_item_id         uuid,
  p_selected_option text,
  p_time_spent_ms   integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = assessment, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_correct_option text;
  v_is_correct boolean;
  v_index integer;
  v_status text;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Verify ownership and in_progress status
  SELECT current_item_index, status INTO v_index, v_status
  FROM assessment.attempts
  WHERE id = p_attempt_id AND user_id = v_user_id;

  IF v_index IS NULL THEN
    RAISE EXCEPTION 'Assessment session not found or access denied';
  END IF;

  IF v_status != 'in_progress' THEN
    RAISE EXCEPTION 'Assessment is not in progress';
  END IF;

  -- Fetch item details
  SELECT correct_option INTO v_correct_option
  FROM assessment.items
  WHERE id = p_item_id;

  IF v_correct_option IS NULL THEN
    RAISE EXCEPTION 'Item not found';
  END IF;

  v_is_correct := (v_correct_option = lower(trim(p_selected_option)));

  -- Record response (idempotent, if already exists update or raise error. RLS blocks duplicate item submissions via CONSTRAINT)
  INSERT INTO assessment.responses (attempt_id, item_id, selected_option, is_correct, time_spent_ms)
  VALUES (p_attempt_id, p_item_id, p_selected_option, v_is_correct, p_time_spent_ms)
  ON CONFLICT (attempt_id, item_id) DO UPDATE
  SET selected_option = EXCLUDED.selected_option,
      is_correct = EXCLUDED.is_correct,
      time_spent_ms = EXCLUDED.time_spent_ms;

  -- Advance index
  UPDATE assessment.attempts
  SET current_item_index = current_item_index + 1
  WHERE id = p_attempt_id;

  RETURN jsonb_build_object('success', true);
END;
$$;

-- 5. complete_assessment_session
CREATE OR REPLACE FUNCTION public.complete_assessment_session(p_attempt_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = assessment, identity, readiness, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_status text;
  v_index integer;
  v_total_items integer;
  r record;
  v_dimension_scores jsonb := '{}'::jsonb;
  v_reliabilities jsonb := '{}'::jsonb;
  v_confidences jsonb := '{}'::jsonb;
  v_attributions jsonb := '{}'::jsonb;
  v_payload jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Verify ownership
  SELECT status, current_item_index INTO v_status, v_index
  FROM assessment.attempts
  WHERE id = p_attempt_id AND user_id = v_user_id;

  IF v_index IS NULL THEN
    RAISE EXCEPTION 'Assessment session not found or access denied';
  END IF;

  -- Fetch total items
  SELECT COUNT(1) INTO v_total_items FROM assessment.items;

  -- Enforce completion condition (e.g. index must be at least the total items)
  IF v_index < v_total_items THEN
    RAISE EXCEPTION 'Cannot complete assessment before answering all questions (current: %, total: %)', v_index, v_total_items;
  END IF;

  -- Mark attempt as completed
  UPDATE assessment.attempts
  SET status = 'completed',
      completed_at = now()
  WHERE id = p_attempt_id;

  -- Update onboarding step to 'score-reveal'
  UPDATE identity.profiles
  SET onboarding_step = 'score-reveal'
  WHERE id = v_user_id;

  -- Process responses to construct readiness event
  -- Map: Correct answer = 80.0 score, Incorrect = 30.0
  FOR r IN (
    SELECT i.dimension, r.is_correct
    FROM assessment.responses r
    JOIN assessment.items i ON i.id = r.item_id
    WHERE r.attempt_id = p_attempt_id
  ) LOOP
    v_dimension_scores := v_dimension_scores || jsonb_build_object(r.dimension, CASE WHEN r.is_correct THEN 80.0 ELSE 30.0 END);
    v_reliabilities := v_reliabilities || jsonb_build_object(r.dimension, 0.8);
    v_confidences := v_confidences || jsonb_build_object(r.dimension, 0.9);
    v_attributions := v_attributions || jsonb_build_object(r.dimension, 1.0);
  END LOOP;

  -- Construct payload for outbox
  v_payload := jsonb_build_object(
    'dimension_scores', v_dimension_scores,
    'reliabilities', v_reliabilities,
    'confidences', v_confidences,
    'attributions', v_attributions,
    'source', 'assessment'
  );

  -- Write to transactional outbox
  PERFORM public.write_outbox_event(
    p_aggregate => 'profile',
    p_type => 'AssessmentCompleted',
    p_payload => v_payload
  );

  RETURN jsonb_build_object('status', 'completed');
END;
$$;

-- 6. pause_assessment_session
CREATE OR REPLACE FUNCTION public.pause_assessment_session(p_attempt_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = assessment, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_count integer;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  UPDATE assessment.attempts
  SET status = 'paused'
  WHERE id = p_attempt_id AND user_id = v_user_id;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count = 0 THEN
    RAISE EXCEPTION 'Assessment session not found or access denied';
  END IF;

  RETURN jsonb_build_object('status', 'paused');
END;
$$;

-- 7. resume_assessment_session
CREATE OR REPLACE FUNCTION public.resume_assessment_session(p_attempt_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = assessment, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_count integer;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  UPDATE assessment.attempts
  SET status = 'in_progress'
  WHERE id = p_attempt_id AND user_id = v_user_id;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count = 0 THEN
    RAISE EXCEPTION 'Assessment session not found or access denied';
  END IF;

  RETURN jsonb_build_object('status', 'in_progress');
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.start_assessment_session TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_assessment_session TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_next_assessment_item TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_assessment_answer TO authenticated;
GRANT EXECUTE ON FUNCTION public.complete_assessment_session TO authenticated;
GRANT EXECUTE ON FUNCTION public.pause_assessment_session TO authenticated;
GRANT EXECUTE ON FUNCTION public.resume_assessment_session TO authenticated;
