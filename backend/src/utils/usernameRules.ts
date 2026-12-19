/** Only letters, numbers and _, so no @ either: that way a username never looks like an email. */
export const isGoodUsername = (username: string) => {
  return /^[A-Za-z0-9_]{3,16}$/.test(username)
}
