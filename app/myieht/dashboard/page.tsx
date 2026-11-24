import Link from 'next/link';
import { portalRead } from '@/lib/myieht/auth';
import type { Player,Registration,Session } from '@/lib/myieht/types';
import { PortalHeading,SessionList } from '@/components/myieht/display';
export default async function Dashboard(){
 const [players,registrations,sessions]=await Promise.all([portalRead<Player[]>('playermanager','my_players'),portalRead<Registration[]>('registrations','customer_registrations'),portalRead<Session[]>('registrations','customer_calendar')]);
 const upcoming=sessions.filter(s=>new Date(s.ends_at).getTime()>=Date.now()).sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 return <><PortalHeading title="Your hockey, organized" description="Players, registrations and upcoming ice times in one place."><Link className="btn" href="/myieht/registrations/new">Register a player</Link></PortalHeading><div className="portal-stats"><Link href="/myieht/players"><strong>{players.length}</strong><span>Linked players</span></Link><Link href="/myieht/registrations"><strong>{registrations.filter(r=>r.status!=='cancelled').length}</strong><span>Active registrations</span></Link><a href="#upcoming"><strong>{upcoming.length}</strong><span>Upcoming sessions</span></a></div><section className="portal-panel" id="upcoming"><h2>Upcoming sessions</h2><p className="portal-muted">All times are Pacific. Check cancellation status before travelling.</p><SessionList sessions={upcoming}/></section></>;
}
