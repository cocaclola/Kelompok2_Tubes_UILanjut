import {
  isRequestAuthenticated,
  parseJsonBody,
  validateProjectsPayload
} from './_lib/auth.js';
import {
  commitProjectsToGitHub,
  getProjectsFromGitHub
} from './_lib/github.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!isRequestAuthenticated(req)) {
    return res.status(401).json({
      error: 'Sesi admin belum aktif atau sudah berakhir. Silakan login kembali.'
    });
  }

  if (req.method === 'GET') {
    try {
      const result = await getProjectsFromGitHub();
      return res.status(200).json(result);
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        error: err.message || 'Gagal mengambil data proyek dari GitHub.'
      });
    }
  }

  if (req.method === 'PUT' || req.method === 'POST') {
    const body = await parseJsonBody(req);
    if (!body) {
      return res.status(400).json({ error: 'Payload JSON tidak valid.' });
    }

    const validation = validateProjectsPayload(body.projects);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    try {
      const result = await commitProjectsToGitHub({
        projects: validation.projects,
        sha: body.sha,
        message: body.message
      });
      return res.status(200).json({
        ok: true,
        ...result
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        error: err.message || 'Gagal menyimpan perubahan proyek ke GitHub.'
      });
    }
  }

  res.setHeader('Allow', 'GET, PUT, POST');
  return res.status(405).json({ error: 'Metode HTTP tidak diizinkan.' });
}
