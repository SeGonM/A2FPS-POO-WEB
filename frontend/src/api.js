import { authHeaders } from "./auth";

const configuredApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
export const apiUrl = configuredApiUrl.replace(/\/+$/, '');

export function buildApiUrl(path) {
  const normalizedPath = String(path).replace(/^\/+/, '');
  return new URL(normalizedPath, `${apiUrl}/`).toString();
}

export function buildImageUrl(imagePath) {
  if (!imagePath) return '';
  if (/^(https?:|blob:|data:)/.test(imagePath)) return imagePath;
  return buildApiUrl(imagePath);
}

export async function requestApi(path, options = {}) {
  const response = await fetch(buildApiUrl(path), {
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
