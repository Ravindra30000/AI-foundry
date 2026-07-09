import { SupabaseClient } from '@supabase/supabase-js'
import { evaluateAuthz, Actor, Resource, AuthzResponse } from './pdp'
import { getUserRoles } from './token'

/**
 * Enforces PEP authorization for a given user, verb, and object resource.
 */
export async function enforcePEP(
  supabase: SupabaseClient,
  userId: string,
  verb: string,
  object: Resource
): Promise<AuthzResponse> {
  const roles = await getUserRoles(supabase, userId)
  const actor: Actor = { id: userId, roles }
  
  return evaluateAuthz({ actor, verb, object }, supabase)
}
