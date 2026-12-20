/** Only letters, numbers and _, so no @ either: that way a username never looks like an email. */
export const isGoodUsername = (username: string) => {
  return /^[A-Za-z0-9_]{3,16}$/.test(username)
}

// names that look like someone from the game itself
const RESERVED_NAMES = ['admin', 'administrator', 'moderator', 'mod', 'support', 'official', 'staff', 'system', 'giveortake']
const RESERVED_PARTS = ['admin', 'moderator', 'support', 'giveortake'] // also not at the start or the end of a name

// numbers people use instead of letters
const LETTERS: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't' }

/** Checks if a username pretends to be the game or its team, also when it's written like 4dm1n or _admin_99. */
export const isReservedUsername = (username: string) => {
  const name = username.toLowerCase().replaceAll('_', '')
  const versions = [name.replace(/[0-9]/g, ''), name.replace(/[0-9]/g, (number) => LETTERS[number] ?? '')]

  return versions.some(
    (version) =>
      RESERVED_NAMES.includes(version) ||
      RESERVED_PARTS.some((part) => version.startsWith(part) || version.endsWith(part)),
  )
}
