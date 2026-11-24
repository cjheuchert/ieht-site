export function portalCookieOptions(host: string) {
  return { path: '/', sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production',
    ...(host === 'site.insideedgehockey.com' ? { domain: '.insideedgehockey.com' } : {}) };
}
export function portalLogin(path = '/myieht/dashboard', mfa = false) {
  const url = new URL(mfa ? '/auth/mfa' : '/login', 'https://identity.insideedgehockey.com');
  const safe = /^\/myieht(?:\/[a-zA-Z0-9-]+)*$/.test(path) ? path : '/myieht/dashboard';
  url.searchParams.set('return_to', `https://site.insideedgehockey.com${safe}`);
  return url.href;
}
