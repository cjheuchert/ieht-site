'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createPortalBrowserClient as createClient } from '@/lib/myieht/client'
import { securityErrorMessage } from '@/lib/myieht/security'

type Factor = { id: string; friendly_name?: string; status: string }
type Enrollment = { id: string; qrCode: string; secret: string }

export function TwoFactorSettings() {
  const router = useRouter()
  const [factors, setFactors] = useState<Factor[]>([])
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function load() {
    const { data, error } = await createClient().auth.mfa.listFactors()
    if (error) throw error
    setFactors(data.totp.filter(factor => factor.status === 'verified'))
    setReady(true)
  }
  useEffect(() => { void load().catch(error => setError(securityErrorMessage(error))) }, [])

  async function run(action: () => Promise<void>) {
    if (busy) return
    setBusy(true); setError(null); setMessage(null)
    try { await action() } catch (error) { setError(securityErrorMessage(error)) }
    finally { setBusy(false) }
  }

  function startEnrollment() {
    void run(async () => {
      const auth = createClient().auth
      const { data: existing, error: listError } = await auth.mfa.listFactors()
      if (listError) throw listError
      // Clear only abandoned IEHT setup attempts; never remove a verified factor.
      for (const factor of existing.all.filter(f => f.status === 'unverified' && f.factor_type === 'totp' && (f.friendly_name === 'MyIEHT' || f.friendly_name === 'IEHT Suite'))) {
        const { error } = await auth.mfa.unenroll({ factorId: factor.id })
        if (error) throw error
      }
      const { data, error } = await auth.mfa.enroll({ factorType: 'totp', friendlyName: 'MyIEHT', issuer: 'MyIEHT' })
      if (error) throw error
      setEnrollment({ id: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret })
      setCode('')
    })
  }

  function verify(event: React.FormEvent) {
    event.preventDefault()
    if (!/^\d{6}$/.test(code)) return
    void run(async () => {
      const factorId = enrollment?.id ?? removing
      if (!factorId) return
      const auth = createClient().auth
      const { error } = await auth.mfa.challengeAndVerify({ factorId, code })
      if (error) throw error
      if (removing) {
        const { error } = await auth.mfa.unenroll({ factorId: removing })
        if (error) throw error
      }
      setMessage(removing ? 'Authenticator removed.' : 'Two-factor authentication is enabled. Keep a secure backup of your authenticator.')
      setEnrollment(null); setRemoving(null); setCode('')
      await load()
      router.refresh()
    })
  }

  function cancel() {
    void run(async () => {
      if (enrollment) {
        const { error } = await createClient().auth.mfa.unenroll({ factorId: enrollment.id })
        if (error) throw error
      }
      setEnrollment(null); setRemoving(null); setCode('')
    })
  }

  return <div className="portal-form" aria-busy={busy}>
    {!ready && !error && <p role="status" className="portal-muted">Loading authenticators…</p>}
    {ready && <p className="portal-muted">{factors.length ? 'Enabled — an authenticator code is required when signing in.' : 'Add an authenticator app to protect your account with a second sign-in step.'}</p>}
    {factors.map(factor => <div key={factor.id} className="portal-row">
      <span className="portal-muted">{factor.friendly_name || 'Authenticator app'}</span>
      <button className="btn" type="button" disabled={busy || Boolean(enrollment) || Boolean(removing)}
        onClick={() => { setRemoving(factor.id); setCode(''); setError(null); setMessage(null) }}>Remove</button>
    </div>)}
    {ready && !factors.length && !enrollment && <button className="btn" type="button" onClick={startEnrollment} disabled={busy}>Set up authenticator</button>}
    {enrollment && <div className="portal-form">
      <p className="portal-muted">Scan this QR code in your authenticator app, then enter its current code to finish setup.</p>
      {/* The enrollment secret stays in component memory and is never sent to an image service. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={enrollment.qrCode} alt="Scan to add MyIEHT to your authenticator" width={220} height={220} className="portal-auth-qr" />
      <details className="portal-muted"><summary className="btn secondary">Can&apos;t scan the code?</summary>
        <p className="portal-muted">Enter this setup key manually:</p><code className="portal-auth-key">{enrollment.secret}</code>
      </details>
    </div>}
    {(enrollment || removing) && <form className="portal-form" onSubmit={verify}>
      {removing && <p className="portal-muted">Verify your authenticator code to remove it. Removing the last authenticator turns off 2FA.</p>}
      <div className="portal-form"><label htmlFor="setup-code">Verification code</label>
        <input id="setup-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required
          value={code} disabled={busy} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
      </div>
      <div className="portal-actions"><button className="btn" type="submit" disabled={busy || code.length !== 6}>{busy ? 'Verifying…' : removing ? 'Verify and remove' : 'Verify and enable'}</button>
        <button className="btn" type="button" disabled={busy} onClick={cancel}>Cancel</button></div>
    </form>}
    {error && <p role="alert" className="portal-notice error">{error}</p>}
    {message && <p role="status" className="portal-notice">{message}</p>}
    <p className="portal-muted">Keep a secure backup in your authenticator app. If you lose access, contact Inside Edge for account recovery.</p>
  </div>
}