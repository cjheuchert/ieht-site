'use client';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { HeaderProfile } from '@/lib/myieht/header-profile';
import { loginUrl } from '@/lib/login-url';
import { signOutAccount } from '@/app/myieht/account/actions';
export function HeaderAccount({profile}:{profile:HeaderProfile|null}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open,setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    function dismiss(event:PointerEvent) { if (!root.current?.contains(event.target as Node)) setOpen(false); }
    function escape(event:KeyboardEvent) { if(event.key==='Escape') { setOpen(false);trigger.current?.focus(); } }
    document.addEventListener('pointerdown',dismiss);document.addEventListener('keydown',escape);
    return () => {document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape);};
  },[open]);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === 'visible') router.refresh(); };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => { window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', refresh); };
  }, [router]);
  if (!profile) return <a className="btn header-cta" href={loginUrl}>Login</a>;
  const initials=profile.name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase();
  return <div className="header-account" ref={root} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setOpen(false);}}>
    <button ref={trigger} className="btn account-trigger" aria-label={`Account menu for ${profile.name}`} aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)}>
      <span className="account-avatar" aria-hidden="true"><span>{initials}</span>{profile.avatarUrl&&<img key={profile.avatarUrl} src={profile.avatarUrl} alt="" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.style.display='none';}}/>}</span>
      <span className="account-name">{profile.name}</span><span aria-hidden="true">▾</span>
    </button>
    {open&&<nav id={id} className="account-dropdown" aria-label="Your account">
      {[['My dashboard','/myieht/dashboard'],['My account','/myieht/account'],['Players','/myieht/players'],['Registrations','/myieht/registrations'],['Invoices & receipts','/myieht/billing']].map(([label,href])=><Link className="btn account-menu-item" key={href} href={href} aria-current={pathname===href||pathname.startsWith(href+'/')?'page':undefined} onClick={()=>setOpen(false)}>{label}</Link>)}
      <form action={signOutAccount}><button className="btn account-menu-item" type="submit">Sign out</button></form>
    </nav>}
  </div>;
}
