/** Sends something to the backend, and throws an error the player can read if it fails. */
export const sendAuth = async (action: string, data?: object, method = 'POST') => {
  const response = await fetch(`/api/auth/${action}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data ?? {}),
  }).catch(() => null) // the backend is down

  if (response?.ok) return response

  const answer = await response?.json().catch(() => null)
  throw new Error(answer?.error ?? 'Something went wrong. Try again in a moment.')
}
