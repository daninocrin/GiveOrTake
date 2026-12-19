import bcrypt from 'bcrypt'
import { randomInt } from 'node:crypto'
import { Op } from 'sequelize'
import { ResetCode, User, sequelize } from '../models/index.js'
import { HttpError } from '../utils/httpError.js'
import { getBrokenRules } from '../utils/passwordRules.js'
import { sendMail } from './mailService.js'

const MINUTE = 60 * 1000
const CODE_MINUTES = 15 // how long a code works
const MAX_TRIES = 5 // wrong codes before it stops working

/** Emails a 6-digit code. */
export const sendResetCode = async (email: string) => {
  const user = await User.findOne({ where: { email } })
  if (!user) throw new HttpError(404, "There's no account with this email")

  const userId = user.get('id') as number

  // at most one email per minute, so nobody can fill up someone's inbox
  const lastMinute = new Date(Date.now() - MINUTE)
  if (await ResetCode.findOne({ where: { userId, createdAt: { [Op.gt]: lastMinute } } })) return

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')

  await sendMail(
    user.get('email') as string,
    `${code} is your code for Give or Take`,
    `Hi ${user.get('username')},

Your code is ${code}. It works for ${CODE_MINUTES} minutes.

Didn't ask for this? Then you can ignore this email, your password stays the same.

Give or Take
https://giveortake.fun`,
  )

  await ResetCode.destroy({ where: { userId } }) // an older code stops working
  await ResetCode.create({
    userId,
    codeHash: await bcrypt.hash(code, 10),
    expiresAt: new Date(Date.now() + CODE_MINUTES * MINUTE),
    triesLeft: MAX_TRIES,
  })
}

/** Changes the password if the code is right. */
export const resetPassword = async (email: string, code: string, newPassword: string) => {
  const brokenRules = getBrokenRules(newPassword)
  if (brokenRules.length > 0) {
    throw new HttpError(400, `Your password needs ${brokenRules.join(', ')}`)
  }

  const user = await User.findOne({ where: { email } })
  const userId = (user?.get('id') as number) ?? 0 // 0 is nobody

  // use up a try before checking the code, so a lot of guesses at once don't help either
  const [hasTries] = await ResetCode.update(
    { triesLeft: sequelize.literal('triesLeft - 1') },
    { where: { userId, triesLeft: { [Op.gt]: 0 }, expiresAt: { [Op.gt]: new Date() } } },
  )
  const resetCode = hasTries ? await ResetCode.findOne({ where: { userId } }) : null
  const isCorrect = resetCode && (await bcrypt.compare(code, resetCode.get('codeHash') as string))

  if (!user || !isCorrect) {
    throw new HttpError(400, 'This code is wrong or too old')
  }

  await user.update({ passwordHash: await bcrypt.hash(newPassword, 10) })
  await resetCode.destroy() // a code works only once
}
