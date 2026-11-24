import Link from 'next/link';
import { date, type Session } from '@/lib/myieht/types';
export function PortalHeading({title,description,children}:{title:string;description?:string;children?:React.ReactNode}) {return <header className="portal-heading"><div><h1>{title}</h1>{description&&<p className="portal-muted">{description}</p>}</div>{children&&<div className="portal-actions">{children}</div>}</header>;}
export function Empty({children}:{children:React.ReactNode}) {return <div className="portal-empty">{children}</div>;}
export function SessionList({sessions}:{sessions:Session[]}) {
 return sessions.length?<div className="portal-list">{sessions.map(s=><article className="portal-row" key={`${s.id}-${s.registration_id}`}><div><p className="portal-label">{date(s.starts_at,true)}</p><h3><Link className="btn secondary" href={`/myieht/registrations/${s.registration_id}`}>{s.program_name}</Link></h3><p>{s.player_name} · {s.venue||'Venue to be confirmed'}</p><p className="portal-muted">Ends {date(s.ends_at,true)}</p></div><span className={`portal-badge ${s.status==='cancelled'?'cancelled':''}`}>{s.status}</span></article>)}</div>:<Empty>No upcoming sessions. Confirmed Clinic registrations will appear here once sessions are scheduled. Team registrations do not have sessions.</Empty>;
}
