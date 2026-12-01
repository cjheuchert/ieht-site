import { requirePortal } from '@/lib/myieht/auth';
import { accountRpc } from '@/lib/myieht/rpc';
import { PortalHeading } from '@/components/myieht/display';
import { PasswordForm, SessionsForm } from '@/components/myieht/account-forms';
import { TwoFactorSettings } from '@/components/myieht/two-factor-settings';
export default async function Account() {
  const {claims}=await requirePortal('/myieht/account');
  const profile=await accountRpc(claims,'identity','my_profile') as {name:string;email:string;phone:string|null};
  return <>
    <PortalHeading title="My account" />
    <section className="portal-panel"><h2>Profile</h2><dl className="portal-facts">
      <div><dt>Name</dt><dd>{profile.name}</dd></div>
      <div><dt>Email</dt><dd>{profile.email}</dd></div>
      <div><dt>Phone</dt><dd>{profile.phone || 'Not provided'}</dd></div>
    </dl></section>
    <section className="portal-panel"><h2>Password</h2><PasswordForm /></section>
    <section className="portal-panel"><h2>Two-factor authentication</h2><TwoFactorSettings /></section>
    <section className="portal-panel"><h2>Sessions</h2><SessionsForm /></section>
  </>;
}
