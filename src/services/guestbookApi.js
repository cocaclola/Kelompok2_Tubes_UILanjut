const DEFAULT_GUESTBOOK_URL =
  'https://6b22418e41ba3cb43e90395e.mockapi.io/guestbook';

export const GUESTBOOK_API_URL = (
  import.meta.env.VITE_GUESTBOOK_API_URL || DEFAULT_GUESTBOOK_URL
).replace(/\/+$/, '');

function normalizeTimestamp(value) {
  if (!value) return 0;
  if (typeof value === 'number') {
    return value < 1e12 ? value * 1000 : value;
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function formatRelativeTime(value) {
  const ts = normalizeTimestamp(value);
  if (!ts) return 'Baru saja';

  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 45) return 'Baru saja';

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;

  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;

  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date(ts));
}

export async function fetchGuestbookEntries(signal) {
  const response = await fetch(GUESTBOOK_API_URL, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal
  });

  if (!response.ok) {
    throw new Error(`Gagal memuat buku tamu (HTTP ${response.status}).`);
  }

  const data = await response.json();
  if (!Array.isArray(data)) return [];

  return [...data].sort((a, b) => {
    const timeDiff = normalizeTimestamp(b.createdAt) - normalizeTimestamp(a.createdAt);
    if (timeDiff !== 0) return timeDiff;
    return Number(b.id || 0) - Number(a.id || 0);
  });
}

export async function createGuestbookEntry({ name, message }) {
  const payload = {
    name: name.trim(),
    message: message.trim(),
    createdAt: new Date().toISOString()
  };

  const response = await fetch(GUESTBOOK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Gagal mengirim pesan (HTTP ${response.status}).`);
  }

  return response.json();
}
