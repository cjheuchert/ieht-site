import Link from 'next/link';
import { notFound } from 'next/navigation';
import { portalRead } from '@/lib/myieht/auth';
import type { Player,LinkedAccount } from '@/lib/myieht/types';
import { PortalHeading,Empty } from '@/components/myieht/display';
import { PortalForm,PlayerFields } from '@/components/myieht/forms';
export default async function PlayerDetail({params}:{params:Promise<{number:string}>}){
 const {number}=await params;if(!/^\d{8}$/.test(number))notFound();
 const players=await portalRead<Player[]>('playermanager','my_players',{},`/myieht/players/${number}`),player=players.find(p=>p.player_number===number);if(!player)notFound();
 const accounts=player.is_creator?await portalRead<LinkedAccount[]>('playermanager','other_accounts',{p_player_number:number}):[];
 return <><Link className="btn secondary" href="/myieht/players">← Players</Link><PortalHeading title={`${player.first_name} ${player.last_name}`} description={`Player ID ${number} · ${player.is_creator?'You created this player':'You are linked to this player'}`}/><section className="portal-panel"><h2>Player details</h2><PortalForm label="Save player"><input type="hidden" name="operation" value="edit-player"/><input type="hidden" name="player_number" value={number}/><PlayerFields player={player}/></PortalForm></section>{player.is_creator&&<section className="portal-panel"><h2>Other linked accounts</h2><p className="portal-muted">Only you, as the creator, can remove or restore another account’s access. Removing access does not transfer or cancel registrations.</p>{accounts.length?accounts.map(a=><article className="portal-row" key={a.link_handle}><div><h3>{a.name}</h3><span className="portal-badge">{a.revoked?'Access removed':'Linked'}</span></div><PortalForm label={a.revoked?'Restore access':'Remove access'} confirm={`${a.revoked?'Restore':'Remove'} this account’s player access?`}><input type="hidden" name="operation" value="account-access"/><input type="hidden" name="player_number" value={number}/><input type="hidden" name="link_handle" value={a.link_handle}/><input type="hidden" name="allow" value={String(a.revoked)}/></PortalForm></article>):<Empty>No other accounts are linked to this player.</Empty>}</section>}</>;
}
