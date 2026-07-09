import { SupabaseClient } from '@supabase/supabase-js'

export interface UserContext {
  id: string
  email?: string
  roles: string[]
}

/**
 * Fetches roles assigned to a user from the identity.user_roles table.
 */
export async function getUserRoles(supabase: SupabaseClient, userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .schema('identity')
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)

  if (error) {
    console.error('Error fetching user roles:', error)
    return ['PRO'] // Fallback to default 'PRO' role
  }

  if (!data || data.length === 0) {
    return ['PRO'] // Default role
  }

  return data.map((r: any) => r.role)
}

/**
 * Verifies the current active session and returns user context (ID, email, roles).
 */
export async function getCurrentUser(supabase: SupabaseClient): Promise<UserContext | null> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  const roles = await getUserRoles(supabase, user.id)

  return {
    id: user.id,
    email: user.email,
    roles,
  }
}
