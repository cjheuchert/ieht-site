import Link from 'next/link';
import { requirePortal } from '@/lib/myieht/auth';
import './portal.css';
import { PortalNavigation } from '@/components/myieht/navigation';
export const dynamic='force-dynamic';
export const metadata={title:'MyIEHT',robots:{index:false,follow:false}};
export default async function PortalLayout({children}:{children:React.ReactNode}) {
 const {account}=await requirePortal();
 return <div className="portal"><div className="portal-top"><Link href="/myieht/dashboard" className="portal-brand">MyIEHT</Link><span>{account.name}</span><a href="https://identity.insideedgehockey.com/account">Account & security</a></div><PortalNavigation/><div className="portal-content">{children}</div></div>;
}
