import React, { useEffect, useMemo, useState } from 'react';
import { PORTFOLIO_DATA, getMember } from '../data/portfolioData';
import {
  checkAdminAuth,
  fetchAdminProjects,
  loginAdmin,
  logoutAdmin,
  saveAdminProjects
} from '../services/projectsCmsApi';

const CUSTOM_CATEGORY_VALUE = '__custom__';

function generateNextProjectId(projects) {
  let maxNum = 0;
  projects.forEach((p) => {
    const m = /^p(\d+)$/i.exec(String(p.id || '').trim());
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  });
  let candidate = maxNum + 1;
  const existing = new Set(projects.map((p) => p.id));
  while (existing.has(`p${candidate}`)) candidate += 1;
  return `p${candidate}`;
}

function createEmptyForm(projects, defaultMemberId) {
  return {
    id: generateNextProjectId(projects),
    title: '',
    categorySelect: '',
    customCategory: '',
    description: '',
    techStack: [],
    techInput: '',
    members: [{ id: defaultMemberId || 'm1', role: '' }],
    gallery: [{ src: '', alt: '' }],
    demoUrl: '',
    repoUrl: ''
  };
}

function projectToForm(project, existingCategories) {
  const inList = existingCategories.includes(project.category);
  return {
    id: project.id || '',
    title: project.title || '',
    categorySelect: inList ? project.category : CUSTOM_CATEGORY_VALUE,
    customCategory: inList ? '' : project.category || '',
    description: project.description || '',
    techStack: Array.isArray(project.techStack) ? [...project.techStack] : [],
    techInput: '',
    members:
      Array.isArray(project.members) && project.members.length > 0
        ? project.members.map((m) => ({ id: m.id || 'm1', role: m.role || '' }))
        : [{ id: 'm1', role: '' }],
    gallery:
      Array.isArray(project.gallery) && project.gallery.length > 0
        ? project.gallery.map((g) => ({ src: g.src || '', alt: g.alt || '' }))
        : [{ src: '', alt: project.title || '' }],
    demoUrl: project.demoUrl === '#' ? '' : project.demoUrl || '',
    repoUrl: project.repoUrl === '#' ? '' : project.repoUrl || ''
  };
}

export default function AdminPage({ onNavigateHome }) {
  const teamMembers = PORTFOLIO_DATA.members;

  // Auth state
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [serverConfig, setServerConfig] = useState({
    hasAdminPassword: true,
    hasGithubToken: true
  });
  const [repoInfo, setRepoInfo] = useState(null);
  const [authError, setAuthError] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);

  // Projects state
  const [projects, setProjects] = useState([]);
  const [savedOrderSnapshot, setSavedOrderSnapshot] = useState([]);
  const [fileSha, setFileSha] = useState('');
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [orderDirty, setOrderDirty] = useState(false);

  // Filter / Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Status banner state: idle | saving | success | error
  const [statusBanner, setStatusBanner] = useState({
    type: 'idle',
    message: '',
    commitUrl: ''
  });

  // Modal form state (add / edit)
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => createEmptyForm([], teamMembers[0]?.id));
  const [formErrors, setFormErrors] = useState({});

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState(null);

  const isSaving = statusBanner.type === 'saving';

  const loadProjects = async (silentBanner = false) => {
    setLoadingProjects(true);
    if (!silentBanner) {
      setStatusBanner({ type: 'idle', message: '', commitUrl: '' });
    }
    try {
      const data = await fetchAdminProjects();
      const list = Array.isArray(data.projects) ? data.projects : [];
      setProjects(list);
      setSavedOrderSnapshot(list);
      setFileSha(data.sha || '');
      setOrderDirty(false);
      if (data.owner && data.repo) {
        setRepoInfo({
          owner: data.owner,
          repo: data.repo,
          branch: data.branch,
          path: data.path
        });
      }
    } catch (err) {
      if (err.status === 401) {
        setAuthenticated(false);
        setAuthError(err.message);
      } else {
        setStatusBanner({
          type: 'error',
          message: err.message || 'Gagal memuat daftar proyek.',
          commitUrl: ''
        });
      }
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    let active = true;
    document.title = 'Admin CMS Proyek · Kelompok 2';
    checkAdminAuth()
      .then((res) => {
        if (!active) return;
        setAuthenticated(Boolean(res.authenticated));
        if (res.configured) setServerConfig(res.configured);
        if (res.repoInfo) setRepoInfo(res.repoInfo);
        if (res.authenticated) {
          loadProjects(true);
        }
      })
      .catch((err) => {
        if (!active) return;
        setAuthError(err.message || 'Gagal memeriksa status autentikasi.');
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
      document.title = 'Kelompok 2 · Portofolio Tim';
    };
  }, []);

  const existingCategories = useMemo(
    () => [...new Set(projects.map((p) => p.category).filter(Boolean))],
    [projects]
  );

  const existingTech = useMemo(
    () => [...new Set(projects.flatMap((p) => p.techStack || []).filter(Boolean))],
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const memberText = (p.members || [])
        .map((m) => `${getMember(m.id)?.name || ''} ${m.role || ''}`)
        .join(' ');
      const haystack = [
        p.id,
        p.title,
        p.category,
        p.description,
        (p.techStack || []).join(' '),
        memberText
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, searchQuery, categoryFilter]);

  const isFiltering = searchQuery.trim().length > 0 || categoryFilter !== 'all';

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!password) {
      setAuthError('Password admin wajib diisi.');
      return;
    }
    setLoggingIn(true);
    try {
      const res = await loginAdmin(password);
      setAuthenticated(true);
      setPassword('');
      if (res.configured) setServerConfig(res.configured);
      if (res.repoInfo) setRepoInfo(res.repoInfo);
      await loadProjects(true);
    } catch (err) {
      setAuthError(err.message || 'Login gagal. Periksa kembali password Anda.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } catch {
      // tetap bersihkan state lokal
    }
    setAuthenticated(false);
    setProjects([]);
    setFileSha('');
    setOrderDirty(false);
    setStatusBanner({ type: 'idle', message: '', commitUrl: '' });
  };

  const persistProjects = async (nextList, commitMessage, successText) => {
    setStatusBanner({
      type: 'saving',
      message: 'Menyimpan perubahan...',
      commitUrl: ''
    });
    try {
      const res = await saveAdminProjects({
        projects: nextList,
        sha: fileSha,
        message: commitMessage
      });
      setProjects(res.projects);
      setSavedOrderSnapshot(res.projects);
      setFileSha(res.sha || '');
      setOrderDirty(false);
      setStatusBanner({
        type: 'success',
        message: successText,
        commitUrl: res.commitUrl || ''
      });
      return true;
    } catch (err) {
      if (err.status === 401) {
        setAuthenticated(false);
        setAuthError(err.message);
      } else {
        setStatusBanner({
          type: 'error',
          message: err.message || 'Gagal menyimpan perubahan.',
          commitUrl: ''
        });
      }
      return false;
    }
  };

  // Form helpers
  const openAddForm = () => {
    const empty = createEmptyForm(projects, teamMembers[0]?.id);
    if (existingCategories.length > 0) {
      empty.categorySelect = existingCategories[0];
    } else {
      empty.categorySelect = CUSTOM_CATEGORY_VALUE;
    }
    setEditingId(null);
    setForm(empty);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditForm = (project) => {
    setEditingId(project.id);
    setForm(projectToForm(project, existingCategories));
    setFormErrors({});
    setFormOpen(true);
  };

  const closeForm = () => {
    if (isSaving) return;
    setFormOpen(false);
    setEditingId(null);
    setFormErrors({});
  };

  const addTechTag = (rawValue) => {
    const items = String(rawValue || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    setForm((prev) => {
      const next = [...prev.techStack];
      items.forEach((item) => {
        if (!next.some((x) => x.toLowerCase() === item.toLowerCase())) {
          next.push(item);
        }
      });
      return { ...prev, techStack: next, techInput: '' };
    });
    setFormErrors((prev) => ({ ...prev, techStack: '' }));
  };

  const removeTechTag = (tag) => {
    setForm((prev) => ({
      ...prev,
      techStack: prev.techStack.filter((t) => t !== tag)
    }));
  };

  const updateMemberRow = (idx, field, val) => {
    setForm((prev) => {
      const next = prev.members.map((m, i) => (i === idx ? { ...m, [field]: val } : m));
      return { ...prev, members: next };
    });
    setFormErrors((prev) => ({ ...prev, members: '' }));
  };

  const addMemberRow = () => {
    const usedIds = new Set(form.members.map((m) => m.id));
    const nextMember = teamMembers.find((m) => !usedIds.has(m.id)) || teamMembers[0];
    setForm((prev) => ({
      ...prev,
      members: [...prev.members, { id: nextMember?.id || 'm1', role: '' }]
    }));
  };

  const removeMemberRow = (idx) => {
    if (form.members.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      members: prev.members.filter((_, i) => i !== idx)
    }));
  };

  const updateGalleryRow = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g, i) => (i === idx ? { ...g, [field]: val } : g))
    }));
  };

  const addGalleryRow = () => {
    setForm((prev) => ({
      ...prev,
      gallery: [...prev.gallery, { src: '', alt: prev.title || '' }]
    }));
  };

  const removeGalleryRow = (idx) => {
    if (form.gallery.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== idx)
    }));
  };

  const validateAndBuildProject = () => {
    const errors = {};
    const id = form.id.trim();
    const title = form.title.trim();
    const category =
      form.categorySelect === CUSTOM_CATEGORY_VALUE
        ? form.customCategory.trim()
        : form.categorySelect.trim();
    const description = form.description.trim();

    // Gabungkan sisa teks pada input teknologi bila belum ditekan Enter
    const pendingTech = form.techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const techStack = [...form.techStack];
    pendingTech.forEach((t) => {
      if (!techStack.some((x) => x.toLowerCase() === t.toLowerCase())) {
        techStack.push(t);
      }
    });

    if (!id || !/^[a-zA-Z0-9_-]{1,40}$/.test(id)) {
      errors.id = 'ID proyek wajib diisi (hanya huruf, angka, "-" atau "_").';
    } else if (!editingId && projects.some((p) => p.id === id)) {
      errors.id = `ID "${id}" sudah digunakan proyek lain.`;
    }

    if (!title) {
      errors.title = 'Judul proyek wajib diisi.';
    }

    if (!category) {
      errors.category = 'Kategori proyek wajib dipilih atau diisi.';
    }

    if (description.length < 10) {
      errors.description = 'Deskripsi proyek wajib diisi minimal 10 karakter.';
    }

    if (techStack.length === 0) {
      errors.techStack = 'Tambahkan minimal 1 teknologi.';
    }

    const cleanedMembers = form.members
      .map((m) => ({ id: m.id.trim(), role: m.role.trim() }))
      .filter((m) => m.id);
    if (cleanedMembers.length === 0 || cleanedMembers.some((m) => !m.role)) {
      errors.members = 'Pilih minimal 1 anggota dan isi perannya.';
    }

    const demoUrl = form.demoUrl.trim();
    const repoUrl = form.repoUrl.trim();
    if (demoUrl && demoUrl !== '#' && !/^https?:\/\//i.test(demoUrl)) {
      errors.demoUrl = 'URL demo harus diawali http:// atau https:// (atau kosongkan).';
    }
    if (repoUrl && repoUrl !== '#' && !/^https?:\/\//i.test(repoUrl)) {
      errors.repoUrl = 'URL repositori harus diawali http:// atau https:// (atau kosongkan).';
    }

    const cleanedGallery = form.gallery
      .map((g) => ({
        src: g.src.trim(),
        alt: g.alt.trim() || title
      }))
      .filter((g) => g.src || g.alt);

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return null;

    return {
      id,
      title,
      category,
      description,
      techStack,
      members: cleanedMembers,
      gallery: cleanedGallery.length > 0 ? cleanedGallery : [{ src: '', alt: title }],
      demoUrl: demoUrl || '#',
      repoUrl: repoUrl || '#'
    };
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const built = validateAndBuildProject();
    if (!built) return;

    const isEdit = Boolean(editingId);
    const nextList = isEdit
      ? projects.map((p) => (p.id === editingId ? built : p))
      : [...projects, built];

    const commitMsg = isEdit
      ? `cms(projects): ubah proyek "${built.title}"`
      : `cms(projects): tambah proyek "${built.title}"`;
    const okMsg = isEdit
      ? `Proyek "${built.title}" berhasil diperbarui.`
      : `Proyek "${built.title}" berhasil ditambahkan.`;

    const ok = await persistProjects(nextList, commitMsg, okMsg);
    if (ok) {
      setFormOpen(false);
      setEditingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    const nextList = projects.filter((p) => p.id !== target.id);
    const ok = await persistProjects(
      nextList,
      `cms(projects): hapus proyek "${target.title}"`,
      `Proyek "${target.title}" berhasil dihapus.`
    );
    if (ok) {
      setDeleteTarget(null);
    }
  };

  const moveProject = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;
    setProjects((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setOrderDirty(true);
  };

  const handleSaveOrder = async () => {
    await persistProjects(
      projects,
      `cms(projects): perbarui urutan proyek (${projects.length} proyek)`,
      'Urutan proyek berhasil disimpan.'
    );
  };

  const handleCancelOrder = () => {
    setProjects(savedOrderSnapshot);
    setOrderDirty(false);
  };

  // RENDER: Loading check
  if (authLoading) {
    return (
      <div className="cms-page">
        <div className="cms-auth-card">
          <p className="kick">CMS Proyek · Kelompok 2</p>
          <h1 className="cms-title">
            Memeriksa <em>sesi admin</em>...
          </h1>
          <p className="cms-muted">Mohon tunggu sebentar.</p>
        </div>
      </div>
    );
  }

  // RENDER: Login screen
  if (!authenticated) {
    return (
      <div className="cms-page">
        <div className="cms-auth-card">
          <div className="cms-auth-top">
            <p className="kick">CMS Proyek · Kelompok 2</p>
            <button
              type="button"
              className="cms-link-btn"
              onClick={onNavigateHome}
            >
              ← Kembali ke Website
            </button>
          </div>

          <h1 className="cms-title">
            Masuk <em>Admin</em>.
          </h1>

          {!serverConfig.hasAdminPassword && (
            <div className="cms-alert cms-alert-error" role="alert">
              Environment variable <code>ADMIN_PASSWORD</code> belum diatur di Vercel.
            </div>
          )}

          <form className="cms-login-form" onSubmit={handleLogin} noValidate>
            <label htmlFor="cms-password">Password Admin</label>
            <div className="cms-password-row">
              <input
                id="cms-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="Masukkan password admin..."
                autoComplete="current-password"
                disabled={loggingIn}
                aria-invalid={Boolean(authError)}
              />
              <button
                type="button"
                className="cms-btn-secondary"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? 'Sembunyikan' : 'Lihat'}
              </button>
            </div>

            {authError && (
              <p className="er" role="alert" style={{ marginTop: '6px' }}>
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="cms-btn-primary cms-btn-full"
              disabled={loggingIn}
            >
              {loggingIn ? 'Memverifikasi...' : 'Masuk ke CMS Proyek →'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // RENDER: Admin Dashboard
  return (
    <div className="cms-page cms-page-wide">
      <header className="cms-header">
        <div>
          <p className="kick">CMS Proyek · Kelompok 2</p>
          <h1 className="cms-title">
            Kelola <em>Proyek</em>.
          </h1>
          <p className="cms-muted">
            Total <strong>{projects.length}</strong> proyek
          </p>
        </div>

        <div className="cms-header-actions">
          <button
            type="button"
            className="cms-btn-primary"
            onClick={openAddForm}
            disabled={isSaving}
          >
            + Tambah Proyek
          </button>
          <button
            type="button"
            className="cms-btn-secondary"
            onClick={() => loadProjects(false)}
            disabled={loadingProjects || isSaving}
          >
            {loadingProjects ? 'Memuat...' : '↻ Muat Ulang'}
          </button>
          <button
            type="button"
            className="cms-btn-secondary"
            onClick={onNavigateHome}
          >
            Lihat Website ↗
          </button>
          <button
            type="button"
            className="cms-btn-ghost"
            onClick={handleLogout}
            disabled={isSaving}
          >
            Keluar
          </button>
        </div>
      </header>

      {!serverConfig.hasGithubToken && (
        <div className="cms-alert cms-alert-error" role="alert">
          Environment variable <code>GITHUB_TOKEN</code> belum diatur di server Vercel.
          Penyimpanan ke GitHub tidak akan berfungsi sampai token ditambahkan.
        </div>
      )}

      {statusBanner.type !== 'idle' && (
        <div
          className={`cms-alert cms-alert-${statusBanner.type}`}
          role={statusBanner.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          <div className="cms-alert-body">
            <span>{statusBanner.message}</span>
            {statusBanner.commitUrl && (
              <a
                href={statusBanner.commitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cms-alert-link"
              >
                Lihat commit di GitHub ↗
              </a>
            )}
          </div>
          {statusBanner.type !== 'saving' && (
            <button
              type="button"
              className="cms-alert-close"
              onClick={() => setStatusBanner({ type: 'idle', message: '', commitUrl: '' })}
              aria-label="Tutup notifikasi"
            >
              ×
            </button>
          )}
        </div>
      )}

      {orderDirty && (
        <div className="cms-order-bar" role="region" aria-label="Simpan urutan proyek">
          <span>
            <strong>Urutan proyek berubah.</strong> Simpan untuk menerapkan urutan baru.
          </span>
          <div className="cms-order-actions">
            <button
              type="button"
              className="cms-btn-primary"
              onClick={handleSaveOrder}
              disabled={isSaving}
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Urutan'}
            </button>
            <button
              type="button"
              className="cms-btn-secondary"
              onClick={handleCancelOrder}
              disabled={isSaving}
            >
              Batalkan
            </button>
          </div>
        </div>
      )}

      {/* Search & Category Filter Bar */}
      <section className="cms-toolbar" aria-label="Pencarian dan filter proyek">
        <div className="cms-search-wrap">
          <label htmlFor="cms-search" className="cms-sr-label">
            Cari proyek
          </label>
          <input
            id="cms-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul, kategori, teknologi, atau anggota..."
          />
        </div>

        <div className="cms-filter-wrap">
          <label htmlFor="cms-cat-filter" className="cms-sr-label">
            Filter kategori
          </label>
          <select
            id="cms-cat-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">Semua Kategori ({projects.length})</option>
            {existingCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {isFiltering && (
          <button
            type="button"
            className="cms-btn-ghost"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
            }}
          >
            Reset Filter
          </button>
        )}
      </section>

      {isFiltering && (
        <p className="cms-hint">
          Menampilkan <strong>{filteredProjects.length}</strong> dari {projects.length}{' '}
          proyek. Tombol atur urutan (↑/↓) aktif kembali setelah pencarian/filter direset.
        </p>
      )}

      {/* Project List */}
      <section className="cms-list" aria-live="polite">
        {loadingProjects && projects.length === 0 ? (
          <div className="cms-empty">Memuat daftar proyek...</div>
        ) : filteredProjects.length === 0 ? (
          <div className="cms-empty">
            {projects.length === 0
              ? 'Belum ada proyek. Klik "+ Tambah Proyek" untuk menambahkan proyek pertama.'
              : 'Tidak ada proyek yang cocok dengan pencarian Anda.'}
          </div>
        ) : (
          filteredProjects.map((p) => {
            const realIndex = projects.findIndex((item) => item.id === p.id);
            const hasDemo = p.demoUrl && p.demoUrl !== '#';
            const hasRepo = p.repoUrl && p.repoUrl !== '#';

            return (
              <article key={p.id} className="cms-item">
                <div className="cms-item-order">
                  <span className="cms-index-badge">
                    {String(realIndex + 1).padStart(2, '0')}
                  </span>
                  <div className="cms-move-group">
                    <button
                      type="button"
                      className="cms-icon-btn"
                      onClick={() => moveProject(realIndex, -1)}
                      disabled={isFiltering || realIndex === 0 || isSaving}
                      title={
                        isFiltering
                          ? 'Reset filter untuk mengubah urutan'
                          : 'Naikkan urutan'
                      }
                      aria-label={`Naikkan urutan ${p.title}`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="cms-icon-btn"
                      onClick={() => moveProject(realIndex, 1)}
                      disabled={
                        isFiltering || realIndex === projects.length - 1 || isSaving
                      }
                      title={
                        isFiltering
                          ? 'Reset filter untuk mengubah urutan'
                          : 'Turunkan urutan'
                      }
                      aria-label={`Turunkan urutan ${p.title}`}
                    >
                      ↓
                    </button>
                  </div>
                </div>

                <div className="cms-item-main">
                  <div className="cms-item-head">
                    <span className="cms-cat-pill">{p.category}</span>
                    <span className="cms-id-code">{p.id}</span>
                    {hasDemo && <span className="cms-meta-tag">Demo ↗</span>}
                    {hasRepo && <span className="cms-meta-tag">Repo ↗</span>}
                  </div>
                  <h2 className="cms-item-title">{p.title}</h2>
                  <p className="cms-item-desc">{p.description}</p>

                  <div className="cms-item-members">
                    {(p.members || []).map((m, idx) => (
                      <span key={`${m.id}-${idx}`} className="cms-member-chip">
                        <strong>{getMember(m.id)?.name || m.id}</strong> — {m.role}
                      </span>
                    ))}
                  </div>

                  <div className="cms-item-tech">
                    {(p.techStack || []).map((t) => (
                      <span key={t} className="bdg">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="cms-item-actions">
                  <button
                    type="button"
                    className="cms-btn-secondary"
                    onClick={() => openEditForm(p)}
                    disabled={isSaving}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="cms-btn-danger"
                    onClick={() => setDeleteTarget(p)}
                    disabled={isSaving}
                  >
                    Hapus
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Modal Form Add/Edit */}
      {formOpen && (
        <div
          className="cms-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cms-form-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="cms-modal">
            <div className="cms-modal-head">
              <div>
                <p className="kick">{editingId ? 'Ubah Proyek' : 'Proyek Baru'}</p>
                <h2 id="cms-form-title" className="cms-modal-title">
                  {editingId ? `Edit "${form.title || editingId}"` : 'Tambah Proyek Baru'}
                </h2>
              </div>
              <button
                type="button"
                className="cms-icon-btn"
                onClick={closeForm}
                disabled={isSaving}
                aria-label="Tutup form"
              >
                ×
              </button>
            </div>

            <form className="cms-form" onSubmit={handleFormSubmit} noValidate>
              <div className="cms-form-grid-2">
                <div>
                  <label htmlFor="f-title">Judul Proyek *</label>
                  <input
                    id="f-title"
                    value={form.title}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, title: e.target.value }));
                      setFormErrors((prev) => ({ ...prev, title: '' }));
                    }}
                    placeholder="Contoh: Aplikasi Manajemen Inventaris"
                    aria-invalid={Boolean(formErrors.title)}
                  />
                  {formErrors.title && <p className="er">{formErrors.title}</p>}
                </div>

                <div>
                  <label htmlFor="f-id">ID Proyek *</label>
                  <input
                    id="f-id"
                    value={form.id}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, id: e.target.value }));
                      setFormErrors((prev) => ({ ...prev, id: '' }));
                    }}
                    disabled={Boolean(editingId)}
                    placeholder="Contoh: p19"
                    aria-invalid={Boolean(formErrors.id)}
                  />
                  {formErrors.id && <p className="er">{formErrors.id}</p>}
                </div>
              </div>

              <div className="cms-form-grid-2">
                <div>
                  <label htmlFor="f-cat">Kategori *</label>
                  <select
                    id="f-cat"
                    value={form.categorySelect}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, categorySelect: e.target.value }));
                      setFormErrors((prev) => ({ ...prev, category: '' }));
                    }}
                    aria-invalid={Boolean(formErrors.category)}
                  >
                    {existingCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value={CUSTOM_CATEGORY_VALUE}>+ Buat kategori baru...</option>
                  </select>
                </div>

                {form.categorySelect === CUSTOM_CATEGORY_VALUE && (
                  <div>
                    <label htmlFor="f-cat-custom">Nama Kategori Baru *</label>
                    <input
                      id="f-cat-custom"
                      value={form.customCategory}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, customCategory: e.target.value }));
                        setFormErrors((prev) => ({ ...prev, category: '' }));
                      }}
                      placeholder="Contoh: Mobile Development"
                      aria-invalid={Boolean(formErrors.category)}
                    />
                  </div>
                )}
              </div>
              {formErrors.category && <p className="er">{formErrors.category}</p>}

              <div>
                <label htmlFor="f-desc">Deskripsi Proyek * (min. 10 karakter)</label>
                <textarea
                  id="f-desc"
                  rows="3"
                  value={form.description}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, description: e.target.value }));
                    setFormErrors((prev) => ({ ...prev, description: '' }));
                  }}
                  placeholder="Jelaskan tujuan, fitur utama, dan teknologi proyek..."
                  aria-invalid={Boolean(formErrors.description)}
                />
                {formErrors.description && <p className="er">{formErrors.description}</p>}
              </div>

              {/* Multi-Tech Input */}
              <div className="cms-field-box">
                <label htmlFor="f-tech">Teknologi * (bisa lebih dari satu)</label>
                <div className="cms-inline-add">
                  <input
                    id="f-tech"
                    value={form.techInput}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, techInput: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTechTag(form.techInput);
                      }
                    }}
                    placeholder="Ketik teknologi (pisah koma atau tekan Enter), mis: React, Vite"
                    aria-invalid={Boolean(formErrors.techStack)}
                  />
                  <button
                    type="button"
                    className="cms-btn-secondary"
                    onClick={() => addTechTag(form.techInput)}
                  >
                    + Tambah
                  </button>
                </div>

                {form.techStack.length > 0 && (
                  <div className="cms-tag-list">
                    {form.techStack.map((tag) => (
                      <span key={tag} className="cms-removable-tag">
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTechTag(tag)}
                          aria-label={`Hapus teknologi ${tag}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {existingTech.length > 0 && (
                  <div className="cms-suggestions">
                    <span className="cms-sug-label">Pilih cepat:</span>
                    {existingTech
                      .filter((t) => !form.techStack.includes(t))
                      .slice(0, 14)
                      .map((t) => (
                        <button
                          key={t}
                          type="button"
                          className="cms-sug-btn"
                          onClick={() => addTechTag(t)}
                        >
                          + {t}
                        </button>
                      ))}
                  </div>
                )}
                {formErrors.techStack && <p className="er">{formErrors.techStack}</p>}
              </div>

              {/* Members */}
              <div className="cms-field-box">
                <div className="cms-box-head">
                  <label style={{ marginTop: 0 }}>Anggota &amp; Peran *</label>
                  <button
                    type="button"
                    className="cms-btn-secondary cms-btn-sm"
                    onClick={addMemberRow}
                  >
                    + Tambah Anggota
                  </button>
                </div>

                <div className="cms-repeat-list">
                  {form.members.map((m, idx) => (
                    <div key={idx} className="cms-repeat-row">
                      <select
                        value={m.id}
                        onChange={(e) => updateMemberRow(idx, 'id', e.target.value)}
                        aria-label={`Anggota ${idx + 1}`}
                      >
                        {teamMembers.map((tm) => (
                          <option key={tm.id} value={tm.id}>
                            {tm.name} ({tm.id})
                          </option>
                        ))}
                      </select>
                      <input
                        value={m.role}
                        onChange={(e) => updateMemberRow(idx, 'role', e.target.value)}
                        placeholder="Peran, mis: Full-Stack Developer"
                        aria-label={`Peran anggota ${idx + 1}`}
                      />
                      <button
                        type="button"
                        className="cms-icon-btn"
                        onClick={() => removeMemberRow(idx)}
                        disabled={form.members.length <= 1}
                        aria-label="Hapus baris anggota"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                {formErrors.members && <p className="er">{formErrors.members}</p>}
              </div>

              {/* Gallery */}
              <div className="cms-field-box">
                <div className="cms-box-head">
                  <label style={{ marginTop: 0 }}>Galeri Gambar (opsional)</label>
                  <button
                    type="button"
                    className="cms-btn-secondary cms-btn-sm"
                    onClick={addGalleryRow}
                  >
                    + Tambah Gambar
                  </button>
                </div>
                <p className="cms-hint" style={{ margin: '0 0 8px' }}>
                  Kosongkan URL jika ingin memakai placeholder otomatis.
                </p>

                <div className="cms-repeat-list">
                  {form.gallery.map((g, idx) => (
                    <div key={idx} className="cms-repeat-row">
                      <input
                        value={g.src}
                        onChange={(e) => updateGalleryRow(idx, 'src', e.target.value)}
                        placeholder="URL / path gambar (opsional)"
                        aria-label={`URL gambar ${idx + 1}`}
                      />
                      <input
                        value={g.alt}
                        onChange={(e) => updateGalleryRow(idx, 'alt', e.target.value)}
                        placeholder="Keterangan / teks alt gambar"
                        aria-label={`Alt gambar ${idx + 1}`}
                      />
                      <button
                        type="button"
                        className="cms-icon-btn"
                        onClick={() => removeGalleryRow(idx)}
                        disabled={form.gallery.length <= 1}
                        aria-label="Hapus baris gambar"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* URLs */}
              <div className="cms-form-grid-2">
                <div>
                  <label htmlFor="f-demo">URL Demo Langsung (opsional)</label>
                  <input
                    id="f-demo"
                    type="url"
                    value={form.demoUrl}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, demoUrl: e.target.value }));
                      setFormErrors((prev) => ({ ...prev, demoUrl: '' }));
                    }}
                    placeholder="https://contoh-demo.vercel.app"
                    aria-invalid={Boolean(formErrors.demoUrl)}
                  />
                  {formErrors.demoUrl && <p className="er">{formErrors.demoUrl}</p>}
                </div>

                <div>
                  <label htmlFor="f-repo">URL Repositori (opsional)</label>
                  <input
                    id="f-repo"
                    type="url"
                    value={form.repoUrl}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, repoUrl: e.target.value }));
                      setFormErrors((prev) => ({ ...prev, repoUrl: '' }));
                    }}
                    placeholder="https://github.com/username/repo"
                    aria-invalid={Boolean(formErrors.repoUrl)}
                  />
                  {formErrors.repoUrl && <p className="er">{formErrors.repoUrl}</p>}
                </div>
              </div>

              <div className="cms-modal-foot">
                <button
                  type="button"
                  className="cms-btn-secondary"
                  onClick={closeForm}
                  disabled={isSaving}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="cms-btn-primary"
                  disabled={isSaving}
                >
                  {isSaving
                    ? 'Menyimpan...'
                    : editingId
                      ? 'Simpan Perubahan'
                      : 'Simpan Proyek'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="cms-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cms-del-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSaving) setDeleteTarget(null);
          }}
        >
          <div className="cms-modal cms-modal-sm">
            <p className="kick">Konfirmasi Hapus</p>
            <h2 id="cms-del-title" className="cms-modal-title">
              Hapus proyek ini?
            </h2>
            <p className="cms-muted" style={{ marginTop: '8px' }}>
              Proyek <strong>"{deleteTarget.title}"</strong> ({deleteTarget.id}) akan
              dihapus dari daftar proyek.
            </p>
            <div className="cms-modal-foot">
              <button
                type="button"
                className="cms-btn-secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={isSaving}
              >
                Batal
              </button>
              <button
                type="button"
                className="cms-btn-danger"
                onClick={handleConfirmDelete}
                disabled={isSaving}
              >
                {isSaving ? 'Menghapus...' : 'Ya, Hapus Proyek'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
