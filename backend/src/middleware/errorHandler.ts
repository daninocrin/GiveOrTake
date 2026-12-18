import { Request, Response, NextFunction } from 'express'
import { HttpError } from '../utils/httpError.js'

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error(err)

    // errors thrown by the code
    if (err instanceof HttpError) {
        res.status(err.status).json({ error: err.message })
        return
    }

    // every other error
    res.status(500).json({ error: 'Something went wrong' })
}