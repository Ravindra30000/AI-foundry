-- Migration 0004: Session Management RPCs

CREATE OR REPLACE FUNCTION identity.get_my_sessions()
RETURNS TABLE (
    id uuid,
    user_agent text,
    ip_address text,
    created_at timestamptz,
    updated_at timestamptz
) AS $$
BEGIN
    RETURN QUERY
    SELECT s.id, s.user_agent, s.ip_address, s.created_at, s.updated_at
    FROM auth.sessions s
    WHERE s.user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION identity.revoke_session(session_id uuid)
RETURNS boolean AS $$
DECLARE
    deleted_rows integer;
BEGIN
    -- Delete related refresh tokens
    DELETE FROM auth.refresh_tokens r
    WHERE r.session_id = session_id
      AND EXISTS (
          SELECT 1 FROM auth.sessions s
          WHERE s.id = session_id AND s.user_id = auth.uid()
      );

    -- Delete the session itself
    DELETE FROM auth.sessions s
    WHERE s.id = session_id
      AND s.user_id = auth.uid();

    GET DIAGNOSTICS deleted_rows = ROW_COUNT;
    RETURN deleted_rows > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
