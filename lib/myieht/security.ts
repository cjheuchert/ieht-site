export function securityErrorMessage(error: unknown): string {
  const { code, name, status } = (error ?? {}) as { code?: string; name?: string; status?: number }
  if (status === 429 || code === 'over_request_rate_limit') return 'Too many attempts. Please wait a moment and try again.'
  if (name === 'NotAllowedError' || code === 'ERROR_CEREMONY_ABORTED' || code === 'ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY')
    return 'The passkey request was cancelled or timed out. Please try again.'
  if (code === 'passkey_disabled') return 'Passkey sign-in is not available yet. Please use your email to sign in.'
  if (code === 'mfa_verification_failed') return 'That code was not accepted. Enter the current six-digit code from your authenticator app.'
  if (code === 'insufficient_aal') return 'Please verify your two-factor code before changing security settings.'
  return 'Unable to complete this security request. Please try again.'
}
