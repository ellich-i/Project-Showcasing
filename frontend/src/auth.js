const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '')

export async function authRequest(path, body) {
  const response = await fetch(`${API_BASE}/api/auth/${path}`, {
    credentials: 'include',
    ...(body !== undefined
      ? {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        }
      : {}),
  })

  const data = await response.json()

  if (!response.ok) {
    throw Object.assign(
      new Error(data.message || 'Request failed.'),
      { status: response.status }
    )
  }

  return data
}