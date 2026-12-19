import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { Op, ValidationError } from 'sequelize'
import { ResetCode, User } from '../models/index.js'
import { HttpError } from '../utils/httpError.js'
import { getBrokenRules } from '../utils/passwordRules.js'
import { isGoodUsername } from '../utils/usernameRules.js'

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

/** Checks the email or username and the password, and gives a token that keeps the player logged in. */
export const loginUser = async (emailOrUsername: string, password: string) => {
  const user = await User.findOne({
    where: { [Op.or]: [{ email: emailOrUsername }, { username: emailOrUsername }] },
  })
  const isCorrect = user && (await bcrypt.compare(password, user.get('passwordHash') as string))

  // same error for both, so nobody can find out which one was wrong
  if (!isCorrect) {
    throw new HttpError(401, 'Wrong login or password')
  }

  return jwt.sign({ id: user.get('id') }, getSecret(), { expiresIn: '30d' })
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

/** Deletes a player forever, but only with the right password. */
export const deleteUser = async (id: number, password: string) => {
  const user = await User.findByPk(id)
  if (!user) throw new HttpError(401, 'Please log in again')

  if (!(await bcrypt.compare(password, user.get('passwordHash') as string))) {
    throw new HttpError(403, 'Wrong password')
  }

  await ResetCode.destroy({ where: { userId: id } })
  await user.destroy()
}

/** Gets what the page may know about a player. */
export const getPlayer = async (id: number) => {
  const user = await User.findByPk(id)
  if (!user) throw new HttpError(401, 'Please log in again') // the account was deleted

  return { id: user.get('id'), username: user.get('username') }
}
