/** The one account that may open the admin console. firestore.rules enforces the same check. */
export const ADMIN_EMAIL = 'bhanuprakashachari5092@gmail.com'

/** The address must be confirmed: anyone can sign up with an email they do not own. */
export function isAdminAccount(user: { email: string | null; emailVerified: boolean } | null | undefined): boolean {
  return Boolean(user?.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL)
}
