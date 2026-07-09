-- Trigger function to automatically create a profile for new users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO identity.profiles (id, handle, display_name, profession)
  VALUES (
    new.id,
    -- Fallback to a default handle format if not provided in metadata
    COALESCE(
      new.raw_user_meta_data->>'handle', 
      'user_' || substring(new.id::text from 1 for 8)
    ),
    -- Fallback to email prefix or email itself
    COALESCE(
      new.raw_user_meta_data->>'display_name', 
      split_part(new.email, '@', 1)
    ),
    COALESCE(
      new.raw_user_meta_data->>'profession', 
      'Professional'
    )
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to run after new auth.users insertion
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
