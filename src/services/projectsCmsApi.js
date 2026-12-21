async function requestJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {})
      },
      ...options
    });
  } catch {
    throw new Error('Tidak dapat menghubungi server API. Periksa koneksi internet Anda.');
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Endpoint /api belum aktif di server ini. Jalankan melalui Vercel (atau "vercel dev" secara lokal).'
    );
  }

  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data?.error || `Permintaan gagal (HTTP ${response.status}).`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export function checkAdminAuth() {
  return requestJson('/api/auth', { method: 'GET' });
}

export function loginAdmin(password) {
  return requestJson('/api/auth', {
    method: 'POST',
    body: JSON.stringify({ password })
  });
}

export function logoutAdmin() {
  return requestJson('/api/auth', { method: 'DELETE' });
}

export function fetchAdminProjects() {
  return requestJson('/api/projects', { method: 'GET' });
}

export function saveAdminProjects({ projects, sha, message }) {
  return requestJson('/api/projects', {
    method: 'PUT',
    body: JSON.stringify({ projects, sha, message })
  });
}
