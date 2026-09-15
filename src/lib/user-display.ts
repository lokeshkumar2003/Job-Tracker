/** Falls back to a capitalized email local-part when the user hasn't set a display name. */
export function displayName(name: string | null | undefined, email: string): string {
  if (name && name.trim()) return name.trim()
  const local = email.split('@')[0] || 'User'
  return local.charAt(0).toUpperCase() + local.slice(1)
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'U'
}
