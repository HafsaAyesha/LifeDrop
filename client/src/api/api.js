async function request(path, { signal } = {}) {
  const response = await fetch(`/api${path}`, {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    signal,
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || 'The API could not be reached.');
  }

  return payload.data;
}

export function getHealth(options) {
  return request('/health', options);
}
