const rawBaseUrl =
  import.meta.env.VITE_API_URL || 'https://devtasks-api-tacs.onrender.com/api';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export async function apiRequest(endpoint, options = {}) {
  const config = {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  // Las respuestas 204 no tienen contenido.
  if (response.status === 204) {
    if (!response.ok) {
      throw new Error('The request failed.');
    }

    return null;
  }

  const contentType = response.headers.get('content-type');

  let result = null;

  if (contentType?.includes('application/json')) {
    result = await response.json();
  }

  if (!response.ok) {
    throw new Error(
      result?.message || `Request failed with status ${response.status}`
    );
  }

  return result;
}
