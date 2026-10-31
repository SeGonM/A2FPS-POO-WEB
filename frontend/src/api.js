import { authHeaders } from "./auth";

const apiUrl = import.meta.env.VITE_API_URL;

export async function requestApi(path, options = {}) {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });
  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage = typeof data?.error === 'string'
      ? data.error
      : typeof data?.message === 'string'
        ? data.message
        : 'No se pudo completar la operación.';
    throw new Error(errorMessage);
  }
  return data;
}
