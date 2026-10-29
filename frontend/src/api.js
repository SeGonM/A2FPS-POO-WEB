import { authHeaders } from './auth'

const apiUrl = import.meta.env.VITE_API_URL

export async function requestApi(path, options = {}) {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  })
  const data = response.status === 204 ? null : await response.json()

  if (!response.ok) {
    throw new Error(data?.error || 'No se pudo completar la operación.')
  }
  return data
}

export { apiUrl }
