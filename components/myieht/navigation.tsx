'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export function PortalNavigation(){const path=usePathname();return <nav className="portal-nav" aria-label="MyIEHT">{[['dashboard','Overview'],['players','Players'],['registrations','Registrations'],['billing','Invoices & receipts'],['account','Account']].map(([route,label])=>{const href='/myieht/'+route;return <Link key={route} href={href} aria-current={path===href||path.startsWith(href+'/')?'page':undefined}>{label}</Link>;})}</nav>;}
