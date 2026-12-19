import type { Request } from 'express'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'

/** The address of the player. Online everything comes through Cloudflare, which puts it in this header. */
const getPlayerIp = (req: Request) => {
    return ipKeyGenerator(req.get('cf-connecting-ip') ?? req.ip ?? '')
}

/** Stops someone who keeps guessing passwords. */
export const loginLimiter = rateLimit({
    limit: 10, // wrong tries
    windowMs: 15 * 60 * 1000, // in 15 minutes
    skipSuccessfulRequests: true, // logging in correctly doesn't count
    keyGenerator: getPlayerIp, // everyone has their own limit
    message: { error: 'Too many tries. Try again in 15 minutes.' }
})

/** Stops someone who makes a lot of accounts. */
export const registerLimiter = rateLimit({
    limit: 5, // new accounts
    windowMs: 60 * 60 * 1000, // in 1 hour
    skipFailedRequests: true, // a typo in the form doesn't count
    keyGenerator: getPlayerIp,
    message: { error: 'Too many new accounts. Try again in an hour.' }
})

/** Stops someone who lets us send a lot of emails. */
export const mailLimiter = rateLimit({
    limit: 5, // emails
    windowMs: 60 * 60 * 1000, // in 1 hour
    keyGenerator: getPlayerIp,
    message: { error: 'Too many emails. Try again in an hour.' }
})
