import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { accountRpc } from './rpc';
import { portalCookieOptions, portalLogin } from './session';
export async function requirePortal(path = '/myieht/dashboard') {
  const jar = await cookies();
  const host = (await headers()).get('host') || '';
  const client = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookieOptions: portalCookieOptions(host), cookies: { getAll: () => jar.getAll(), setAll: values => {
      try { values.forEach(({name,value,options}) => jar.set(name,value,options)); } catch { /* Proxy writes refresh cookies. */ }
    } },
  });
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) redirect(portalLogin(path));
  const { data: verified, error: claimsError } = await client.auth.getClaims();
  if (claimsError || !verified || verified.claims.sub !== user.id) redirect(portalLogin(path));
  if (user.factors?.some(f => f.status === 'verified') && verified.claims.aal !== 'aal2') redirect(portalLogin(path, true));
  const claims = {sub:user.id,aal:String(verified.claims.aal || 'aal1'),session_id:typeof verified.claims.session_id==='string'?verified.claims.session_id:undefined};
  const account = await accountRpc(claims,'playermanager','my_account');
  if (!account || !['customer','staff'].includes(account.account_type)) throw new Error('Your account is not available. Please contact Inside Edge for assistance.');
  return { client, claims, account: account as { name: string; account_type: string } };
}
export async function portalRead<T>(schema: 'playermanager'|'registrations', rpc: string, args: Record<string, unknown> = {}, path?: string): Promise<T> {
  const { claims } = await requirePortal(path);
  return await accountRpc(claims,schema,rpc,args) as T;
}
