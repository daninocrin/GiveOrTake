import { Request, Response } from 'express'
import { getPlayer, loginUser, registerUser, verifyToken } from '../services/authService.js'
import { HttpError } from '../utils/httpError.js'

const COOKIE_NAME = 'token'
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

export const register = async (req: Request, res: Response) => {
    const { email, username, password } = req.body ?? {} // data player sends
    const cleanEmail = getText(email, 'Email')
    const rawPassword = getPassword(password)

    const player = await registerUser(cleanEmail, getText(username, 'Username'), rawPassword)
    const token = await loginUser(cleanEmail, rawPassword) // log in right away

    res.cookie(COOKIE_NAME, token, { ...COOKIE_OPTIONS, maxAge: THIRTY_DAYS })
    res.status(201).json(player)
}

export const login = async (req: Request, res: Response) => {
    const { emailOrUsername, password } = req.body ?? {} // data player sends

    const token = await loginUser(getText(emailOrUsername, 'Email or username'), getPassword(password))

    res.cookie(COOKIE_NAME, token, { ...COOKIE_OPTIONS, maxAge: THIRTY_DAYS })
    res.json(await getPlayer(verifyToken(token)))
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
