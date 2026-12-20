import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { Op, ValidationError } from 'sequelize'
import { PlayedQuestion, ResetCode, User } from '../models/index.js'
import { HttpError } from '../utils/httpError.js'
import { getBrokenRules } from '../utils/passwordRules.js'
import { hasBadWord, isGoodUsername, isReservedUsername } from '../utils/usernameRules.js'
import { getStreak } from './streakService.js'

const DAYS_UNTIL_DELETED = 30 // time to change your mind

/** The secret that signs the tokens, only the server knows it. */
const getSecret = () => {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET is missing in .env')
  return secret
}

/** Makes a new player and saves them in the database. */
export const registerUser = async (email: string, username: string, password: string) => {
  if (!isGoodUsername(username)) {
    throw new HttpError(400, 'Your username needs 3 to 16 letters, numbers or _')
  }

  if (isReservedUsername(username) || hasBadWord(username)) {
    throw new HttpError(400, "You can't use this username")
  }

  const brokenRules = getBrokenRules(password)
  if (brokenRules.length > 0) {
    throw new HttpError(400, `Your password needs ${brokenRules.join(', ')}`)
  }

  if (await User.findOne({ where: { email } })) {
    throw new HttpError(409, 'Email is already registered')
  }

  if (await User.findOne({ where: { username } })) {
    throw new HttpError(409, 'Username is already taken')
  }

  const passwordHash = await bcrypt.hash(password, 10)

  try {
    const user = await User.create({ email, username, passwordHash })
    return { id: user.get('id'), username: user.get('username') } // never send the hash back
  } catch (error) {
    // the model refused it, for example because the email isn't a real one
    if (error instanceof ValidationError) {
      throw new HttpError(400, 'Check your email and username')
    }
    throw error
  }
}

/**
 * Checks the email or username and the password.
 * Logging in also saves an account that was going to be deleted.
 *
 * @returns a token that keeps the player logged in, and if the account was saved
 */
export const loginUser = async (emailOrUsername: string, password: string) => {
  const user = await User.findOne({
    where: { [Op.or]: [{ email: emailOrUsername }, { username: emailOrUsername }] },
  })
  const isCorrect = user && (await bcrypt.compare(password, user.get('passwordHash') as string))

  // same error for both, so nobody can find out which one was wrong
  if (!isCorrect) {
    throw new HttpError(401, 'Wrong login or password')
  }

  const token = jwt.sign({ id: user.get('id') }, getSecret(), { expiresIn: '30d' })
  const isSaved = Boolean(user.get('deleteAt'))
  if (isSaved) await user.update({ deleteAt: null })

  return { token, isSaved }
}

/** Reads a token and gives the id of the player. */
export const verifyToken = (token: string) => {
  const secret = getSecret()

  try {
    const { id } = jwt.verify(token, secret) as { id: number }
    return id
  } catch {
    throw new HttpError(401, 'Please log in again')
  }
}

/** Plans to delete a player, but only with the right password. */
export const planDeletion = async (id: number, password: string) => {
  const user = await User.findByPk(id)
  if (!user) throw new HttpError(401, 'Please log in again')

  if (!(await bcrypt.compare(password, user.get('passwordHash') as string))) {
    throw new HttpError(403, 'Wrong password')
  }

  const deleteAt = new Date()
  deleteAt.setDate(deleteAt.getDate() + DAYS_UNTIL_DELETED)
  await user.update({ deleteAt })
}

/** Gets what the page may know about a player. */
export const getPlayer = async (id: number) => {
  const user = await User.findByPk(id)

  // the account is deleted, or will be
  if (!user || user.get('deleteAt')) throw new HttpError(401, 'Please log in again')

  return { id: user.get('id') as number, username: user.get('username') as string, streak: getStreak(user) }
}

/** Gives the id of the player who is logged in, or null if nobody is. */
export const findPlayerId = async (token?: string) => {
  if (!token) return null

  try {
    return (await getPlayer(verifyToken(token))).id
  } catch (error) {
    if (error instanceof HttpError) return null // an old token, the game still works without an account
    throw error
  }
}

/** Really deletes the players whose time is up. */
export const deleteOldAccounts = async () => {
  const users = await User.findAll({ where: { deleteAt: { [Op.lte]: new Date() } } })

  for (const user of users) {
    await ResetCode.destroy({ where: { userId: user.get('id') as number } })
    await PlayedQuestion.destroy({ where: { userId: user.get('id') as number } })
    await user.destroy()
  }
}
