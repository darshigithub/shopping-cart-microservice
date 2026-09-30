export async function api(path, options = {}, token) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(path, { ...options, headers });
  if (response.status === 204) return null;

  const type = response.headers.get('content-type') || '';
  const payload = type.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) {
    const message = payload?.message
      || payload?.detail
      || payload?.error
      || payload
      || `Request failed (${response.status})`;
    throw new Error(String(message));
  }
  return payload;
}
