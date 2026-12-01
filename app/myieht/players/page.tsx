import Link from 'next/link';
import { portalRead } from '@/lib/myieht/auth';
import { date, type Player } from '@/lib/myieht/types';
import { PortalHeading, Empty } from '@/components/myieht/display';

export default async function Players() {
  const players = await portalRead<Player[]>('playermanager', 'my_players', {}, '/myieht/players');

  return <>
    <PortalHeading title="Players" description="Player IDs stay the same across Inside Edge programs.">
      <Link className="btn secondary" href="/myieht/players/link">Link existing player</Link>
      <Link className="btn" href="/myieht/players/new">Create player</Link>
    </PortalHeading>
    {players.length ? <div className="portal-player-grid">
      {players.map(player => <article className="portal-player-card" key={player.player_number} aria-labelledby={`player-${player.player_number}`}>
        <div className="portal-player-card-heading">
          <span className="portal-badge">{player.is_creator ? 'Creator' : 'Linked account'}</span>
          <h2 id={`player-${player.player_number}`}>{player.first_name} {player.last_name}</h2>
        </div>
        <dl className="portal-player-card-facts">
          <div><dt>Player ID</dt><dd className="portal-player-number">{player.player_number}</dd></div>
          <div><dt>Date of birth</dt><dd>{date(player.date_of_birth)}</dd></div>
        </dl>
        <Link className="btn" href={`/myieht/players/${player.player_number}`} aria-label={`View player: ${player.first_name} ${player.last_name}, Player ID ${player.player_number}`}>View player</Link>
      </article>)}
    </div> : <Empty>No linked players yet. Create a player, or link an existing player using their eight-digit Player ID or exact name and date of birth.</Empty>}
  </>;
}
