import { Request, Response } from 'express'
import { getPlayer, loginUser, planDeletion, registerUser, verifyToken } from '../services/authService.js'
import { resetPassword, sendResetCode } from '../services/passwordResetService.js'
import { HttpError } from '../utils/httpError.js'

export const COOKIE_NAME = 'token'
const COOKIE_OPTIONS = {
    httpOnly: true, // JavaScript in the browser can't read it
    secure: true, // only sent over https (and localhost)
    sameSite: 'lax' as const // other websites can't use it to do things as the player
}
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000 // in milliseconds, the same as the token

/** Gets one text from the data the player sent, without spaces around it. */
const getText = (value: unknown, name: string) => {
    if (typeof value !== 'string' || value.trim() === '') {
        throw new HttpError(400, `${name} is required`)
    }

    return value.trim()
}

/** Gets the password exactly as it was typed, spaces can be part of it. */
const getPassword = (value: unknown) => {
    getText(value, 'Password') // only to check that it's there
    return value as string
}

/** Logs the player in: checks the password, and puts the token in the cookie. */
const logPlayerIn = async (res: Response, emailOrUsername: string, password: string) => {
    const { token, isSaved } = await loginUser(emailOrUsername, password)
    res.cookie(COOKIE_NAME, token, { ...COOKIE_OPTIONS, maxAge: THIRTY_DAYS })

    return { ...(await getPlayer(verifyToken(token))), isSaved }
}

export const register = async (req: Request, res: Response) => {
    const { email, username, password } = req.body ?? {} // data player sends
    const cleanEmail = getText(email, 'Email')
    const rawPassword = getPassword(password)

    await registerUser(cleanEmail, getText(username, 'Username'), rawPassword)
    res.status(201).json(await logPlayerIn(res, cleanEmail, rawPassword)) // log in right away
}

export const login = async (req: Request, res: Response) => {
    const { emailOrUsername, password } = req.body ?? {} // data player sends

    res.json(await logPlayerIn(res, getText(emailOrUsername, 'Email or username'), getPassword(password)))
}

export const logout = (req: Request, res: Response) => {
    res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS)
    res.status(204).end() // done, nothing to send back
}

// tells the page who is logged in, or null if nobody is
export const getMe = async (req: Request, res: Response) => {
    const token = req.cookies[COOKIE_NAME]
    res.json(token ? await getPlayer(verifyToken(token)) : null)
}

export const deleteMe = async (req: Request, res: Response) => {
    const { password } = req.body ?? {} // data player sends

    await planDeletion(verifyToken(req.cookies[COOKIE_NAME]), getPassword(password))

    res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS) // logged out too
    res.status(204).end()
}

export const forgotPassword = async (req: Request, res: Response) => {
    const { email } = req.body ?? {} // data player sends

    await sendResetCode(getText(email, 'Email'))
    res.status(204).end() // the email is on its way
}

export const changeForgottenPassword = async (req: Request, res: Response) => {
    const { email, code, password } = req.body ?? {} // data player sends
    const cleanEmail = getText(email, 'Email')
    const rawPassword = getPassword(password)

    await resetPassword(cleanEmail, getText(code, 'Code'), rawPassword)
    res.json(await logPlayerIn(res, cleanEmail, rawPassword)) // log in right away
}
