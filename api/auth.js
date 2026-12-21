import {
  clearSessionCookie,
  createSessionToken,
  isRequestAuthenticated,
  isServerAuthConfigured,
  parseJsonBody,
  setSessionCookie,
  verifyPassword
} from './_lib/auth.js';
import { getGitHubConfig, isLocalFileFallbackEnabled } from './_lib/github.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const authenticated = isRequestAuthenticated(req);
    const gh = getGitHubConfig();
    const localMode = isLocalFileFallbackEnabled();
    return res.status(200).json({
      authenticated,
      configured: {
        hasAdminPassword: isServerAuthConfigured(),
        hasGithubToken: Boolean(gh.token) || localMode
      },
      repoInfo: authenticated
        ? {
            owner: localMode ? 'local-dev' : gh.owner,
            repo: localMode ? 'filesystem' : gh.repo,
            branch: localMode ? 'local' : gh.branch,
            path: gh.path
          }
        : null
    });
  }

  if (req.method === 'POST') {
    if (!isServerAuthConfigured()) {
      return res.status(500).json({
        error:
          'Environment variable ADMIN_PASSWORD belum diatur di Vercel. Atur terlebih dahulu sebelum login.'
      });
    }

    const body = await parseJsonBody(req);
    const password = body?.password;

    if (typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({ error: 'Password wajib diisi.' });
    }

    if (!verifyPassword(password)) {
      return res.status(401).json({ error: 'Password salah. Silakan coba lagi.' });
    }

    const token = createSessionToken();
    setSessionCookie(req, res, token);

    const gh = getGitHubConfig();
    const localMode = isLocalFileFallbackEnabled();
    return res.status(200).json({
      authenticated: true,
      configured: {
        hasAdminPassword: true,
        hasGithubToken: Boolean(gh.token) || localMode
      },
      repoInfo: {
        owner: localMode ? 'local-dev' : gh.owner,
        repo: localMode ? 'filesystem' : gh.repo,
        branch: localMode ? 'local' : gh.branch,
        path: gh.path
      }
    });
  }

  if (req.method === 'DELETE') {
    clearSessionCookie(req, res);
    return res.status(200).json({ authenticated: false });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Metode HTTP tidak diizinkan.' });
}
