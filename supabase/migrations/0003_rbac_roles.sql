-- Migration 0003: RBAC Roles Setup

CREATE TABLE IF NOT EXISTS identity.user_roles (
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, role)
);

-- Enable RLS
ALTER TABLE identity.user_roles ENABLE ROW LEVEL SECURITY;

-- Owner select policy
CREATE POLICY user_roles_owner_select ON identity.user_roles
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

-- Re-define handle_new_user trigger function to auto-assign default 'PRO' role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO identity.profiles (id, handle, display_name, profession)
  VALUES (
    new.id,
    COALESCE(
      new.raw_user_meta_data->>'handle', 
      'user_' || substring(new.id::text from 1 for 8)
    ),
    COALESCE(
      new.raw_user_meta_data->>'display_name', 
      split_part(new.email, '@', 1)
    ),
    COALESCE(
      new.raw_user_meta_data->>'profession', 
      'Professional'
    )
  );

  INSERT INTO identity.user_roles (user_id, role)
  VALUES (new.id, 'PRO');

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
