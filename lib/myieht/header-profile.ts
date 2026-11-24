import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies, headers } from 'next/headers';
import { database } from '@/lib/db';
import { portalCookieOptions } from './session';
export type HeaderProfile = { name: string; avatarUrl: string | null };
export async function headerProfile(): Promise<HeaderProfile | null> {
  const jar = await cookies();
  if (!jar.getAll().some(cookie => /^sb-.*-auth-token(?:\.\d+)?$/.test(cookie.name))) return null;
  try {
    const client = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      cookieOptions: portalCookieOptions((await headers()).get('host') || ''),
      cookies: { getAll: () => jar.getAll(), setAll: () => { /* Proxy refreshes cookies. */ } },
    });
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) return null;
    const { data, error: claimsError } = await client.auth.getClaims();
    if (claimsError || data?.claims.sub !== user.id) return null;
    if (user.factors?.some(f => f.status === 'verified') && data.claims.aal !== 'aal2') return null;
    const claims = {sub:user.id,role:'authenticated',aal:data.claims.aal || 'aal1',session_id:data.claims.session_id};
    const rows = await database().begin(async tx => {
      await tx`select set_config('request.jwt.claims',${JSON.stringify(claims)},true)`;
      await tx`set local role authenticated`;
      return tx`select name, avatar_url from identity.profiles where id = playermanager.require_account()`;
    });
    const profile = rows[0];
    if (!profile) return null;
    const avatarUrl = typeof profile.avatar_url === 'string' && /^https:\/\//i.test(profile.avatar_url) ? profile.avatar_url : null;
    return {name:profile.name || 'My account',avatarUrl};
  } catch {
    // Public pages stay accessible if the session is expired or unavailable.
    return null;
  }
}
