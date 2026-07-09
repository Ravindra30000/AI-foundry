import { SupabaseClient } from '@supabase/supabase-js'

export interface Actor {
  id: string
  roles: string[]
}

export interface Resource {
  type: string
  id?: string
  owner_id?: string
  is_public?: boolean
  shared?: boolean
  shared_with_mentor?: boolean
  [key: string]: any
}

export interface AuthzRequest {
  actor: Actor
  verb: string
  object: Resource
}

export interface AuthzResponse {
  allow: boolean
  reason?: string
}

/**
 * Local PDP evaluator that runs on the same server database context.
 */
export async function evaluateAuthz(req: AuthzRequest, supabase: SupabaseClient): Promise<AuthzResponse> {
  const { actor, verb, object } = req

  // SEC-3 & Invariant #1: Score-write is unreachable from user token/BFF plane
  if (verb === 'write_score' || verb === 'update_score' || verb === 'delete_score') {
    return { allow: false, reason: 'Score-write operations are restricted to the Readiness Engine.' }
  }

  // SEC-5 & Invariant #3: Consent gates the Graph (fail-closed)
  if (object.type === 'graph' || object.type === 'graph_projection') {
    const { data: consent, error } = await supabase
      .schema('identity')
      .from('consent_records')
      .select('granted')
      .eq('user_id', actor.id)
      .eq('scope', 'graph')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error || !consent || !consent.granted) {
      return { allow: false, reason: 'Active consent for Skill/Workflow Graph projection is required.' }
    }
  }

  // Invariant #4: One owner per entity ABAC check
  if (object.owner_id && object.owner_id !== actor.id) {
    // Only support/admin roles can read other user data for support tickets (audited)
    if (verb === 'read') {
      if (actor.roles.includes('SUPPORT') || actor.roles.includes('ADMIN')) {
        return { allow: true }
      }
      
      // If resource is specifically public or shared
      if (object.is_public || object.shared) {
        return { allow: true }
      }

      // Mentors can read if shared with mentor
      if (actor.roles.includes('MENTOR') && object.shared_with_mentor) {
        return { allow: true }
      }
    }

    // Write operations are strictly blocked for non-owners
    return { allow: false, reason: 'Access denied: resource is owned by another user.' }
  }

  // RBAC checks
  if (actor.roles.includes('ADMIN')) {
    return { allow: true }
  }

  if (actor.roles.includes('PRO') || actor.roles.includes('PRO+')) {
    // Cannot do administrative/curation modifications
    if (object.type === 'curation_item' && verb !== 'read') {
      return { allow: false, reason: 'Curation actions are restricted to internal roles.' }
    }
    return { allow: true }
  }

  // Fail-closed default
  return { allow: false, reason: 'No matching authorization policy.' }
}

/**
 * Remote PDP client to query authorization choices over HTTP.
 */
export async function checkAuthzRemote(
  actor: Actor,
  verb: string,
  object: Resource,
  baseUrl: string,
  serviceSecret: string
): Promise<AuthzResponse> {
  try {
    const res = await fetch(`${baseUrl}/api/internal/authz/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${serviceSecret}`,
      },
      body: JSON.stringify({ actor, verb, object }),
    })

    if (!res.ok) {
      return { allow: false, reason: `PDP returned status ${res.status}` }
    }

    return await res.json()
  } catch (err: any) {
    console.error('PDP communication failure:', err)
    return { allow: false, reason: `PDP communication error: ${err.message}` }
  }
}
