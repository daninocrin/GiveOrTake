import { HttpError } from '../utils/httpError.js'

const SENDER = 'Give or Take <login@giveortake.fun>'

/** Sends an email with Resend. */
export const sendMail = async (to: string, subject: string, text: string) => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: SENDER, to, subject, text }),
  })

  if (!response.ok) {
    console.error('Resend refused the email:', await response.text()) // the reason is only for us
    throw new HttpError(502, "The email couldn't be sent. Try again later.")
  }
}
