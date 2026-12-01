import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { legacyDestination } from './lib/redirects';
import { siteOrigin } from './lib/site-origin';
import { portalCookieOptions, portalLogin } from './lib/myieht/session';
export async function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.toLowerCase().split(":")[0];
  const url = request.nextUrl;
  const isStagingHost = (host ?? url.hostname) === siteOrigin.hostname;
  const origin = isStagingHost ? siteOrigin : url;
  const target = legacyDestination(url.pathname);
  if (target && target !== url.pathname + url.search) {
    const destination = new URL(target, origin);
    if (
      destination.pathname !== url.pathname ||
      destination.search !== url.search
    ) {
      return NextResponse.redirect(destination, 308);
    }
  }
  if (
    isStagingHost &&
    (request.headers.get("x-forwarded-proto") ||
      url.protocol.replace(":", "")) === "http"
  ) {
    const destination = new URL(siteOrigin);
    destination.pathname = url.pathname;
    destination.search = url.search;
    return NextResponse.redirect(destination, 308);
  }
  const protectedPage = url.pathname === '/myieht' || url.pathname.startsWith('/myieht/');
  const hasSession = request.cookies.getAll().some(cookie => /^sb-.*-auth-token(?:\.\d+)?$/.test(cookie.name));
  if (!protectedPage && !hasSession) return NextResponse.next();

  let response = NextResponse.next({ request });
  const client = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookieOptions: portalCookieOptions(request.nextUrl.host), cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values, cacheHeaders) {
        values.forEach(({name,value}) => request.cookies.set(name,value));
        response = NextResponse.next({request});
        values.forEach(({name,value,options}) => response.cookies.set(name,value,options));
        Object.entries(cacheHeaders || {}).forEach(([key,value]) => response.headers.set(key,value));
      },
    },
  });
  let destination: string | null = null;
  try {
    const { data: { user }, error } = await client.auth.getUser();
    destination = error || !user ? portalLogin(request.nextUrl.pathname) : null;
    if (user?.factors?.some(f=>f.status==='verified')) {
      const {data,error:claimsError}=await client.auth.getClaims();
      if(claimsError||data?.claims.aal!=='aal2') destination=portalLogin(request.nextUrl.pathname,true);
    }
  } catch {
    // A session refresh outage must not turn the public site into a login wall.
    // Protected pages still require server-verified authentication.
    destination = portalLogin(request.nextUrl.pathname);
  }
  if(destination && protectedPage) {
    const redirect=NextResponse.redirect(destination);
    response.cookies.getAll().forEach(cookie=>redirect.cookies.set(cookie));
    redirect.headers.set('Cache-Control','private, no-store');
    return redirect;
  }
  response.headers.set('Cache-Control','private, no-store');
  return response;
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.png|.*\\.(?:png|jpg|jpeg|webp|svg|css|js|woff2)$).*)",
  ],
};
