import React, { useEffect, useState, useCallback } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import {
  fetchGuestbookEntries,
  createGuestbookEntry,
  formatRelativeTime
} from '../services/guestbookApi';

export default function TeamView({ onSelectBox }) {
  const { projects, members } = PORTFOLIO_DATA;
  const projectCount = String(projects.length).padStart(2, '0');
  const memberCount = String(members.length).padStart(2, '0');

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadEntries = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchGuestbookEntries(signal);
      setEntries(data);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Gagal memuat jejak tamu dari server.');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadEntries(controller.signal);
    return () => controller.abort();
  }, [loadEntries]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setStatusMsg('');

    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setFormError('Nama wajib diisi.');
      return;
    }
    if (trimmedMessage.length < 3) {
      setFormError('Pesan singkat minimal 3 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createGuestbookEntry({
        name: trimmedName,
        message: trimmedMessage
      });
      setEntries((prev) => [created, ...prev]);
      setName('');
      setMessage('');
      setStatusMsg('Terima kasih! Jejakmu berhasil tersimpan.');
    } catch (err) {
      setFormError(err.message || 'Gagal mengirim jejak. Coba lagi ya.');
    } finally {
      setSubmitting(false);
    }
  };

  const guestCount = loading && entries.length === 0
    ? '—'
    : String(entries.length).padStart(2, '0');

  const fastLinksRow1 = [
    { label: '01 HOME', index: 0 },
    { label: '02 ABOUT', index: 1 },
    { label: '03 SKILLS', index: 2 },
    { label: '04 EXPERIENCE', index: 3 }
  ];

  const fastLinksRow2 = [
    { label: '05 PORTFOLIO', index: 4 },
    { label: '06 CONTACT', index: 5 },
    { label: '07 THE TEAM', index: 6 }
  ];

  return (
    <div className="team-closure-container">
      <p className="kick">07 / Tim Kami</p>
      <h2 className="team-title" tabIndex="-1">
        Terima kasih sudah <em>mampir</em>.
      </h2>

      <div className="team-section-label">Tautan cepat ke semua kardus</div>
      <div className="team-fast-links">
        <div className="team-pills-row">
          {fastLinksRow1.map((link) => (
            <button
              key={link.label}
              type="button"
              className="team-pill-btn"
              onClick={() => onSelectBox(link.index)}
            >
              {link.label}
            </button>
          ))}
        </div>
        <div className="team-pills-row">
          {fastLinksRow2.map((link) => (
            <button
              key={link.label}
              type="button"
              className="team-pill-btn"
              onClick={() => onSelectBox(link.index)}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>

      <div className="team-section-label" style={{ marginTop: '20px' }}>
        Ringkasan statistik
      </div>
      <div className="team-stats-grid">
        <div className="team-stat-card">
          <div className="team-stat-number">{projectCount}</div>
          <div className="team-stat-name">Proyek</div>
        </div>
        <div className="team-stat-card">
          <div className="team-stat-number">{memberCount}</div>
          <div className="team-stat-name">Anggota</div>
        </div>
        <div className="team-stat-card">
          <div className="team-stat-number team-stat-accent">{guestCount}</div>
          <div className="team-stat-name">Jejak Tamu</div>
        </div>
      </div>

      <section className="team-guestbook-box" aria-labelledby="gb-heading">
        <div className="team-guestbook-header">
          <div>
            <h3 id="gb-heading" className="team-guestbook-heading">
              Tinggalkan Jejak di Kardus Penutup
            </h3>
            <p className="team-guestbook-sub">
              Pesan tersimpan secara langsung melalui MockAPI.
            </p>
          </div>
          <button
            type="button"
            className="team-pill-btn team-gb-refresh"
            onClick={() => loadEntries()}
            disabled={loading}
            title="Muat ulang daftar jejak tamu"
          >
            {loading ? 'Memuat...' : '↻ Muat ulang'}
          </button>
        </div>

        <form className="team-gb-form" noValidate onSubmit={handleSubmit}>
          <input
            type="text"
            name="gb-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (formError) setFormError('');
            }}
            placeholder="Nama kamu..."
            aria-label="Nama pengunjung"
            maxLength={60}
            disabled={submitting}
            className="team-gb-input team-gb-name"
          />
          <input
            type="text"
            name="gb-message"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (formError) setFormError('');
            }}
            placeholder="Tulis kesan singkat tentang portofolio ini..."
            aria-label="Kesan singkat pengunjung"
            maxLength={280}
            disabled={submitting}
            className="team-gb-input team-gb-msg"
          />
          <button
            type="submit"
            className="btn team-gb-submit"
            disabled={submitting}
          >
            {submitting ? 'Mengirim...' : 'Kirim Jejak'}
          </button>
        </form>

        {formError && (
          <p className="er team-gb-feedback" role="alert">
            {formError}
          </p>
        )}
        {statusMsg && (
          <p className="team-gb-success team-gb-feedback" role="status" aria-live="polite">
            {statusMsg}
          </p>
        )}

        <div className="team-gb-list-wrap" aria-live="polite">
          {loading && entries.length === 0 ? (
            <p className="team-gb-state">Memuat jejak pengunjung...</p>
          ) : error ? (
            <div className="team-gb-error-box" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="team-pill-btn"
                onClick={() => loadEntries()}
              >
                Coba lagi
              </button>
            </div>
          ) : entries.length === 0 ? (
            <p className="team-gb-state">
              Belum ada jejak pengunjung. Jadilah yang pertama meninggalkan pesan!
            </p>
          ) : (
            <div className="team-gb-grid">
              {entries.map((entry) => (
                <article key={entry.id} className="team-gb-item">
                  <div className="team-gb-item-head">
                    <strong className="team-gb-author">
                      {entry.name || 'Pengunjung'}
                    </strong>
                    <span className="team-gb-time">
                      {formatRelativeTime(entry.createdAt)}
                    </span>
                  </div>
                  <p className="team-gb-text">{entry.message}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
