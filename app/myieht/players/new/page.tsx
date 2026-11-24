import Link from 'next/link';
import { requirePortal } from '@/lib/myieht/auth';
import { PortalHeading } from '@/components/myieht/display';
import { PortalForm,PlayerFields } from '@/components/myieht/forms';
export default async function NewPlayer(){await requirePortal('/myieht/players/new');return <><Link className="btn secondary" href="/myieht/players">← Players</Link><PortalHeading title="Create player" description="Already registered with Inside Edge? Link the existing player instead of creating a duplicate."/><section className="portal-panel"><PortalForm label="Create player"><input type="hidden" name="operation" value="create-player"/><PlayerFields/><p className="portal-muted">You will be the player’s creator and can manage other linked accounts. A permanent eight-digit Player ID will be assigned.</p></PortalForm></section></>;}
