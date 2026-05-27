export function isTokenValid(token: string | null): boolean {
  if (!token) return false
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return false

    // Fix base64url to base64 and add padding so atob doesn't throw InvalidCharacterError
    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    while (base64.length % 4) {
      base64 += '='
    }

    const payload = JSON.parse(atob(base64))
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return false
    }
    return true
  } catch (e) {
    return false
  }
}
