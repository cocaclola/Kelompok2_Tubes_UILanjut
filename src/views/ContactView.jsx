import React, { useState } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { sendContactMessage } from '../services/contactApi';

export default function ContactView() {
  const { team, members } = PORTFOLIO_DATA;

  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    pesan: '',
    botcheck: false
  });
  const [errors, setErrors] = useState({ nama: '', email: '', pesan: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState({
    type: '',
    message: ''
  });

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (name in errors) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitState.type) {
      setSubmitState({ type: '', message: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    let hasError = false;
    const newErrors = { nama: '', email: '', pesan: '' };

    if (!formData.nama.trim()) {
      newErrors.nama = 'Nama wajib diisi.';
      hasError = true;
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email wajib diisi.';
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Format email belum benar.';
      hasError = true;
    }

    if (formData.pesan.trim().length < 10) {
      newErrors.pesan = 'Pesan minimal 10 karakter.';
      hasError = true;
    }

    setErrors(newErrors);

    if (hasError) {
      setSubmitState({ type: '', message: '' });
      return;
    }

    setSubmitting(true);
    setSubmitState({ type: '', message: '' });

    try {
      await sendContactMessage(formData);
      setFormData({ nama: '', email: '', pesan: '', botcheck: false });
      setSubmitState({
        type: 'success',
        message: 'Terima kasih! Pesanmu sudah berhasil terkirim ke email tim kami.'
      });
    } catch (err) {
      setSubmitState({
        type: 'error',
        message: err.message || 'Gagal mengirim pesan. Silakan coba lagi.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <p className="kick">Kontak</p>
      <h2 tabIndex="-1">
        Ayo <em>ngobrol</em>.
      </h2>
      <p>
        Email: <a href={`mailto:${team.email}`}>{team.email}</a>
      </p>

      <form id="cf" noValidate onSubmit={handleSubmit}>
        <input
          type="checkbox"
          name="botcheck"
          checked={formData.botcheck}
          onChange={handleChange}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ display: 'none' }}
        />

        <label htmlFor="c-nama">Nama</label>
        <input
          id="c-nama"
          name="nama"
          value={formData.nama}
          onChange={handleChange}
          aria-describedby="e-nama"
          aria-invalid={!!errors.nama}
          autoComplete="name"
          disabled={submitting}
        />
        <p className="er" id="e-nama" aria-live="polite">
          {errors.nama}
        </p>

        <label htmlFor="c-email">Email</label>
        <input
          id="c-email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          aria-describedby="e-email"
          aria-invalid={!!errors.email}
          autoComplete="email"
          disabled={submitting}
        />
        <p className="er" id="e-email" aria-live="polite">
          {errors.email}
        </p>

        <label htmlFor="c-pesan">Pesan</label>
        <textarea
          id="c-pesan"
          name="pesan"
          rows="3"
          value={formData.pesan}
          onChange={handleChange}
          aria-describedby="e-pesan"
          aria-invalid={!!errors.pesan}
          disabled={submitting}
        ></textarea>
        <p className="er" id="e-pesan" aria-live="polite">
          {errors.pesan}
        </p>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Mengirim...' : 'Kirim pesan'}
        </button>

        {submitState.type === 'success' && (
          <p
            id="st"
            className="st-ok"
            role="status"
            aria-live="polite"
            style={{ marginTop: '8px' }}
          >
            {submitState.message}
          </p>
        )}

        {submitState.type === 'error' && (
          <p
            id="st"
            className="er st-err"
            role="alert"
            aria-live="polite"
            style={{ marginTop: '8px' }}
          >
            {submitState.message}{' '}
            <a
              href={`mailto:${team.email}?subject=${encodeURIComponent(
                'Pesan dari ' + formData.nama
              )}&body=${encodeURIComponent(formData.pesan)}`}
            >
              Kirim lewat aplikasi email
            </a>
          </p>
        )}
      </form>

      <h3>Anggota</h3>
      {members.map((m) => (
        <p key={m.id}>
          {m.name}:{' '}
          {Object.entries(m.links).map(([k, v], idx, arr) => (
            <React.Fragment key={k}>
              <a href={v} target="_blank" rel="noopener noreferrer">
                {k} ↗
              </a>
              {idx < arr.length - 1 ? ' · ' : ''}
            </React.Fragment>
          ))}
        </p>
      ))}
    </>
  );
}
