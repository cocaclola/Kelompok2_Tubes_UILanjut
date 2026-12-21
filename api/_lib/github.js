import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const GITHUB_API_BASE = 'https://api.github.com';

export function isLocalFileFallbackEnabled() {
  return (
    process.env.VERCEL !== '1' &&
    process.env.CMS_LOCAL_DEV === '1' &&
    !(process.env.GITHUB_TOKEN || '').trim()
  );
}

function getLocalProjectsFilePath(relPath) {
  return path.resolve(process.cwd(), relPath || 'src/data/projects.json');
}

function hashContent(text) {
  return crypto.createHash('sha1').update(text, 'utf8').digest('hex');
}

export function getGitHubConfig() {
  const token = (process.env.GITHUB_TOKEN || '').trim();
  const owner = (process.env.GITHUB_OWNER || 'cocaclola').trim();
  const repo = (process.env.GITHUB_REPO || 'Kelompok2_Tubes_UILanjut').trim();
  const branch = (process.env.GITHUB_BRANCH || 'main').trim();
  const path = (process.env.GITHUB_PROJECTS_PATH || 'src/data/projects.json').replace(/^\/+/, '');
  return { token, owner, repo, branch, path };
}

function buildHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'kelompok2-portfolio-cms',
    'Content-Type': 'application/json'
  };
}

function encodeGitHubPath(filePath) {
  return filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

export async function getProjectsFromGitHub() {
  const { token, owner, repo, branch, path: filePath } = getGitHubConfig();
  if (isLocalFileFallbackEnabled()) {
    const absPath = getLocalProjectsFilePath(filePath);
    const rawJson = await fs.readFile(absPath, 'utf8');
    const projects = JSON.parse(rawJson);
    return {
      projects,
      sha: hashContent(rawJson),
      owner: 'local-dev',
      repo: 'filesystem',
      branch: 'local',
      path: filePath
    };
  }
  if (!token) {
    const err = new Error(
      'Environment variable GITHUB_TOKEN belum diatur di server Vercel.'
    );
    err.statusCode = 500;
    throw err;
  }

  const url = `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
    repo
  )}/contents/${encodeGitHubPath(filePath)}?ref=${encodeURIComponent(branch)}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: buildHeaders(token)
  });

  if (!response.ok) {
    let detail = '';
    try {
      const errBody = await response.json();
      detail = errBody?.message ? ` (${errBody.message})` : '';
    } catch {
      // ignore parse failure
    }
    const err = new Error(
      response.status === 401 || response.status === 403
        ? `Token GitHub tidak valid atau tidak memiliki izin baca/tulis pada repository ${owner}/${repo}${detail}.`
        : response.status === 404
          ? `File ${filePath} pada branch ${branch} (${owner}/${repo}) tidak ditemukan di GitHub${detail}.`
          : `Gagal membaca data proyek dari GitHub (HTTP ${response.status})${detail}.`
    );
    err.statusCode = response.status === 404 ? 404 : 502;
    throw err;
  }

  const data = await response.json();
  const rawJson = Buffer.from(data.content || '', 'base64').toString('utf8');
  let projects;
  try {
    projects = JSON.parse(rawJson);
  } catch {
    const err = new Error('Isi src/data/projects.json di GitHub bukan JSON yang valid.');
    err.statusCode = 500;
    throw err;
  }

  if (!Array.isArray(projects)) {
    const err = new Error('Struktur src/data/projects.json di GitHub harus berupa array.');
    err.statusCode = 500;
    throw err;
  }

  return {
    projects,
    sha: data.sha,
    owner,
    repo,
    branch,
    path: filePath
  };
}

export async function commitProjectsToGitHub({ projects, sha, message }) {
  const { token, owner, repo, branch, path: filePath } = getGitHubConfig();
  if (isLocalFileFallbackEnabled()) {
    const absPath = getLocalProjectsFilePath(filePath);
    const formattedJson = JSON.stringify(projects, null, 2) + '\n';
    await fs.writeFile(absPath, formattedJson, 'utf8');
    return {
      projects,
      sha: hashContent(formattedJson),
      commitSha: 'local-save',
      commitUrl: '',
      owner: 'local-dev',
      repo: 'filesystem',
      branch: 'local',
      path: filePath
    };
  }
  if (!token) {
    const err = new Error(
      'Environment variable GITHUB_TOKEN belum diatur di server Vercel.'
    );
    err.statusCode = 500;
    throw err;
  }

  let targetSha = sha;
  if (!targetSha) {
    const current = await getProjectsFromGitHub();
    targetSha = current.sha;
  }

  const formattedJson = JSON.stringify(projects, null, 2) + '\n';
  const encodedContent = Buffer.from(formattedJson, 'utf8').toString('base64');

  const url = `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
    repo
  )}/contents/${encodeGitHubPath(filePath)}`;

  const commitMessage =
    (typeof message === 'string' && message.trim().slice(0, 140)) ||
    `cms(projects): perbarui data proyek (${projects.length} proyek)`;

  const response = await fetch(url, {
    method: 'PUT',
    headers: buildHeaders(token),
    body: JSON.stringify({
      message: commitMessage,
      content: encodedContent,
      sha: targetSha,
      branch
    })
  });

  if (!response.ok) {
    let detail = '';
    try {
      const errBody = await response.json();
      detail = errBody?.message ? ` (${errBody.message})` : '';
    } catch {
      // ignore parse failure
    }

    const err = new Error(
      response.status === 409
        ? 'Data proyek di GitHub baru saja berubah oleh sesi lain. Klik "Muat Ulang" lalu coba simpan lagi.'
        : response.status === 401 || response.status === 403
          ? `Token GitHub ditolak. Pastikan GITHUB_TOKEN memiliki izin Contents: Read and write pada ${owner}/${repo}${detail}.`
          : `Gagal menyimpan perubahan ke GitHub (HTTP ${response.status})${detail}.`
    );
    err.statusCode = response.status === 409 ? 409 : 502;
    throw err;
  }

  const result = await response.json();
  return {
    projects,
    sha: result.content?.sha || '',
    commitSha: result.commit?.sha || '',
    commitUrl: result.commit?.html_url || '',
    owner,
    repo,
    branch,
    path: filePath
  };
}
