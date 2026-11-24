export const PROFILE_PICTURE_BUCKET = 'pfp'
export const PROFILE_PICTURE_MAX_BYTES = 750_000

export function validProfilePicture(bytes: Uint8Array, mime: string) {
  return mime === 'image/webp' && bytes.length >= 12 && bytes.length <= PROFILE_PICTURE_MAX_BYTES &&
    String.fromCharCode(...bytes.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.subarray(8, 12)) === 'WEBP'
}

// Only clean up files in this user's folder in the suite's own bucket.
export function ownedProfilePicturePath(value: string | null, supabaseUrl: string, userId: string) {
  if (!value) return null
  try {
    const url = new URL(value)
    const base = new URL(supabaseUrl)
    const prefix = `/storage/v1/object/public/${PROFILE_PICTURE_BUCKET}/${userId}/`
    if (url.origin !== base.origin || !url.pathname.startsWith(prefix)) return null
    const filename = url.pathname.slice(prefix.length)
    return /^[a-zA-Z0-9-]+\.webp$/.test(filename) ? `${userId}/${filename}` : null
  } catch { return null }
}
