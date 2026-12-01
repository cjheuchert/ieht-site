import { requirePortal } from '@/lib/myieht/auth';
import './portal.css';
export const dynamic='force-dynamic';
export const metadata={title:'MyIEHT',robots:{index:false,follow:false}};
export default async function PortalLayout({children}:{children:React.ReactNode}) {
 await requirePortal();
 return <div className="portal"><div className="portal-content">{children}</div></div>;
}
