-- Consented Skill/Workflow Graph Trigger Integration Test
DO $$
DECLARE
  v_user_id uuid := gen_random_uuid();
  v_roadmap_id uuid;
  v_edge_count integer;
BEGIN
  -- Create dummy auth user
  INSERT INTO auth.users (id, email)
  VALUES (v_user_id, 'test_' || v_user_id || '@example.com');

  -- Update auto-bootstrapped profile
  UPDATE identity.profiles
  SET display_name = 'Test User ' || v_user_id,
      handle = 'test_' || substring(v_user_id::text, 1, 8),
      profession = 'dev'
  WHERE id = v_user_id;

  -- Create roadmap container
  INSERT INTO learning.roadmaps (user_id)
  VALUES (v_user_id)
  RETURNING id INTO v_roadmap_id;

  -- Create two sequential roadmap items
  INSERT INTO learning.roadmap_items (id, roadmap_id, user_id, title, description, type, status, sequence_order, expected_delta, rationale, dimension)
  VALUES 
    (gen_random_uuid(), v_roadmap_id, v_user_id, 'Test Challenge A', 'First challenge description', 'challenge', 'assigned', 1, 0.1, 'Test rationale', 'coding'),
    (gen_random_uuid(), v_roadmap_id, v_user_id, 'Test Challenge B', 'Second challenge description', 'challenge', 'assigned', 2, 0.2, 'Test rationale', 'coding');

  -- =========================================================================
  -- CASE A: Complete items WITHOUT consent
  -- =========================================================================
  -- Complete item 1
  UPDATE learning.roadmap_items
  SET status = 'completed', completed_at = now()
  WHERE user_id = v_user_id AND title = 'Test Challenge A';

  -- Complete item 2 (triggers projection check)
  UPDATE learning.roadmap_items
  SET status = 'completed', completed_at = now()
  WHERE user_id = v_user_id AND title = 'Test Challenge B';

  -- Verify no edge was created
  SELECT count(*) INTO v_edge_count
  FROM learning.graph_edges
  WHERE from_challenge_id = 'Test Challenge A' AND to_challenge_id = 'Test Challenge B';

  IF v_edge_count > 0 THEN
    RAISE EXCEPTION 'TEST_FAILED: Projected edge was created without consent!';
  ELSE
    RAISE NOTICE 'TEST_PASSED: No edge projected without consent.';
  END IF;

  -- Reset statuses to assigned
  UPDATE learning.roadmap_items
  SET status = 'assigned', completed_at = NULL
  WHERE user_id = v_user_id AND title IN ('Test Challenge A', 'Test Challenge B');

  -- =========================================================================
  -- CASE B: Complete items WITH consent
  -- =========================================================================
  -- Grant consent
  INSERT INTO identity.consent_records (user_id, scope, version, granted)
  VALUES (v_user_id, 'graph', 1, true);

  -- Complete item 1
  UPDATE learning.roadmap_items
  SET status = 'completed', completed_at = now()
  WHERE user_id = v_user_id AND title = 'Test Challenge A';

  -- Complete item 2 (should trigger projection now)
  UPDATE learning.roadmap_items
  SET status = 'completed', completed_at = now()
  WHERE user_id = v_user_id AND title = 'Test Challenge B';

  -- Verify edge was created
  SELECT count(*) INTO v_edge_count
  FROM learning.graph_edges
  WHERE from_challenge_id = 'Test Challenge A' AND to_challenge_id = 'Test Challenge B';

  IF v_edge_count >= 1 THEN
    RAISE NOTICE 'TEST_PASSED: Edge projected successfully with consent!';
  ELSE
    RAISE EXCEPTION 'TEST_FAILED: Edge was not projected despite consent!';
  END IF;

  -- Clean up graph edges for subsequent tests
  DELETE FROM learning.graph_edges WHERE from_challenge_id = 'Test Challenge A' AND to_challenge_id = 'Test Challenge B';
END;
$$;
