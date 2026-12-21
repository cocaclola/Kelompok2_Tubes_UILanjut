import crypto from 'node:crypto';

export const COOKIE_NAME = 'k2_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 jam

function sha256(value) {
  return crypto.createHash('sha256').update(String(value || '')).digest();
}

export function isServerAuthConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

export function verifyPassword(inputPassword) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof inputPassword !== 'string') return false;
  return crypto.timingSafeEqual(sha256(inputPassword), sha256(expected));
}

function getSigningKey() {
  const secret =
    process.env.SESSION_SECRET ||
    `${process.env.ADMIN_PASSWORD || ''}::${process.env.GITHUB_TOKEN || ''}::k2-cms`;
  return sha256(secret);
}

function signPayload(encodedPayload) {
  return crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');
}

export function createSessionToken() {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    role: 'admin',
    iat: now,
    exp: now + SESSION_TTL_SECONDS
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return false;

  const expectedSig = signPayload(encoded);
  const a = Buffer.from(signature, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (payload?.role !== 'admin') return false;
    const now = Math.floor(Date.now() / 1000);
    return typeof payload.exp === 'number' && payload.exp > now;
  } catch {
    return false;
  }
}

export function parseCookies(req) {
  const header = req.headers?.cookie || '';
  const result = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  });
  return result;
}

export function isRequestAuthenticated(req) {
  if (!isServerAuthConfigured()) return false;
  const cookies = parseCookies(req);
  return verifySessionToken(cookies[COOKIE_NAME]);
}

function isSecureRequest(req) {
  return (
    process.env.VERCEL === '1' ||
    process.env.NODE_ENV === 'production' ||
    req.headers?.['x-forwarded-proto'] === 'https'
  );
}

export function setSessionCookie(req, res, token) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req, res) {
  const parts = [
    `${COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0'
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  if (chunks.length === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

export function validateProjectsPayload(projects) {
  if (!Array.isArray(projects)) {
    return { ok: false, error: 'Format data proyek harus berupa daftar (array).' };
  }

  const seenIds = new Set();
  const normalized = [];

  for (let i = 0; i < projects.length; i++) {
    const raw = projects[i];
    if (!raw || typeof raw !== 'object') {
      return { ok: false, error: `Data proyek pada baris #${i + 1} tidak valid.` };
    }

    const id = String(raw.id || '').trim();
    const title = String(raw.title || '').trim();
    const category = String(raw.category || '').trim();
    const description = String(raw.description || '').trim();

    if (!id || !/^[a-zA-Z0-9_-]{1,40}$/.test(id)) {
      return {
        ok: false,
        error: `ID proyek #${i + 1} wajib diisi (huruf, angka, "-" atau "_").`
      };
    }
    if (seenIds.has(id)) {
      return { ok: false, error: `ID proyek "${id}" duplikat.` };
    }
    seenIds.add(id);

    if (!title || title.length > 200) {
      return { ok: false, error: `Judul proyek "${id}" wajib diisi (maks 200 karakter).` };
    }
    if (!category || category.length > 100) {
      return { ok: false, error: `Kategori proyek "${title}" wajib diisi.` };
    }
    if (description.length < 10 || description.length > 2500) {
      return {
        ok: false,
        error: `Deskripsi proyek "${title}" minimal 10 karakter (maks 2500 karakter).`
      };
    }

    const techStack = Array.isArray(raw.techStack)
      ? [...new Set(raw.techStack.map((t) => String(t || '').trim()).filter(Boolean))]
      : [];
    if (techStack.length === 0) {
      return { ok: false, error: `Proyek "${title}" wajib memiliki minimal 1 teknologi.` };
    }

    const members = Array.isArray(raw.members)
      ? raw.members
          .map((m) => ({
            id: String(m?.id || '').trim(),
            role: String(m?.role || '').trim()
          }))
          .filter((m) => m.id && m.role)
      : [];
    if (members.length === 0) {
      return {
        ok: false,
        error: `Proyek "${title}" wajib memiliki minimal 1 anggota beserta perannya.`
      };
    }

    const rawGallery = Array.isArray(raw.gallery) ? raw.gallery : [];
    const gallery = rawGallery
      .map((g) => ({
        src: String(g?.src || '').trim(),
        alt: String(g?.alt || '').trim() || title
      }))
      .filter((g) => g.src || g.alt);

    const normalizedGallery =
      gallery.length > 0 ? gallery : [{ src: '', alt: title }];

    const demoUrl = String(raw.demoUrl || '#').trim() || '#';
    const repoUrl = String(raw.repoUrl || '#').trim() || '#';

    if (demoUrl !== '#' && !/^https?:\/\//i.test(demoUrl)) {
      return {
        ok: false,
        error: `Tautan demo pada "${title}" harus diawali http:// atau https:// (atau kosong/#).`
      };
    }
    if (repoUrl !== '#' && !/^https?:\/\//i.test(repoUrl)) {
      return {
        ok: false,
        error: `Tautan repositori pada "${title}" harus diawali http:// atau https:// (atau kosong/#).`
      };
    }

    normalized.push({
      id,
      title,
      category,
      description,
      techStack,
      members,
      gallery: normalizedGallery,
      demoUrl,
      repoUrl
    });
  }

  return { ok: true, projects: normalized };
}
