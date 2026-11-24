import Link from 'next/link';
import { requirePortal } from '@/lib/myieht/auth';
import { PortalHeading } from '@/components/myieht/display';
import { LinkPlayerForm } from '@/components/myieht/forms';
export default async function LinkPlayer(){await requirePortal('/myieht/players/link');return <><Link className="btn secondary" href="/myieht/players">← Players</Link><PortalHeading title="Link an existing player" description="Use the player’s exact details. No directory or search results are shown."/><section className="portal-panel"><LinkPlayerForm/></section></>;}
