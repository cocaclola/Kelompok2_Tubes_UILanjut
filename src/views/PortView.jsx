import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { PORTFOLIO_DATA, getMember, placeholderImg } from '../data/portfolioData';

gsap.registerPlugin(Flip);

const isValidExternalUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed);
};

export default function PortView({
  selectedProjectId,
  onSelectProject,
  filters,
  onFilterChange,
  onOpenLightbox
}) {
  const { projects, members } = PORTFOLIO_DATA;
  const gridRef = useRef(null);
  const flipStateRef = useRef(null);

  const isReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleFilterSelect = (key, value) => {
    if (!isReducedMotion() && gridRef.current) {
      const cards = gridRef.current.querySelectorAll('.card');
      if (cards.length > 0) {
        flipStateRef.current = Flip.getState(cards);
      }
    }
    onFilterChange(key, value);
  };

  useLayoutEffect(() => {
    if (!flipStateRef.current || selectedProjectId || !gridRef.current) {
      flipStateRef.current = null;
      return;
    }
    const state = flipStateRef.current;
    flipStateRef.current = null;

    if (isReducedMotion()) return;

    const cards = gridRef.current.querySelectorAll('.card');
    Flip.from(state, {
      targets: cards,
      duration: 0.4,
      ease: 'power1.inOut',
      stagger: 0.03,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { opacity: 0, scale: 0.92 },
          { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' }
        ),
      onLeave: (els) =>
        gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.25, ease: 'power2.in' })
    });
  }, [filters.pc, filters.pt, filters.pm, selectedProjectId, projects]);

  if (selectedProjectId) {
    const p = projects.find((x) => x.id === selectedProjectId);
    if (!p) return null;

    const hasDemo = isValidExternalUrl(p.demoUrl);
    const hasRepo = isValidExternalUrl(p.repoUrl);
    const galleryItems =
      Array.isArray(p.gallery) && p.gallery.length > 0
        ? p.gallery
        : [{ src: '', alt: p.title }];

    return (
      <>
        <button
          className="btn"
          type="button"
          onClick={() => onSelectProject(null)}
        >
          ← Kembali ke daftar
        </button>
        <h2 tabIndex="-1" style={{ marginTop: '10px' }}>
          {p.title}
        </h2>
        <p>{p.description}</p>
        <p>
          {(p.members || []).map((x, idx) => (
            <React.Fragment key={`${x.id}-${idx}`}>
              <b>{getMember(x.id)?.name || x.id}</b>: {x.role}
              {idx < p.members.length - 1 ? <br /> : ''}
            </React.Fragment>
          ))}
        </p>
        <p>
          {(p.techStack || []).map((t) => (
            <span className="bdg" key={t}>
              {t}
            </span>
          ))}
        </p>

        <div className="gal">
          {galleryItems.map((g, idx) => {
            const imgSrc = g.src || placeholderImg(g.alt || p.title);
            const imgAlt = g.alt || p.title;
            return (
              <img
                key={idx}
                src={imgSrc}
                alt={imgAlt}
                loading="lazy"
                width="128"
                height="80"
                tabIndex="0"
                onClick={() => onOpenLightbox(imgSrc, imgAlt)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenLightbox(imgSrc, imgAlt);
                  }
                }}
              />
            );
          })}
        </div>

        <div className="row">
          {hasDemo ? (
            <a
              className="btn"
              href={p.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Demo Langsung ↗
            </a>
          ) : (
            <button
              className="btn"
              type="button"
              disabled
              style={{ opacity: 0.55, cursor: 'not-allowed' }}
              title="Demo tidak tersedia"
            >
              Demo Langsung ↗
            </button>
          )}
          {hasRepo ? (
            <a
              className="btn"
              href={p.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Repositori ↗
            </a>
          ) : (
            <button
              className="btn"
              type="button"
              disabled
              style={{ opacity: 0.55, cursor: 'not-allowed' }}
              title="Repositori tidak tersedia"
            >
              Repositori ↗
            </button>
          )}
        </div>
      </>
    );
  }

  // Pilihan filter dibangkitkan otomatis dari data projects.json
  const uniqueCategories = [...new Set(projects.map((p) => p.category).filter(Boolean))];
  const uniqueTech = [...new Set(projects.flatMap((p) => p.techStack || []).filter(Boolean))];
  const memberIdsInProjects = new Set(
    projects.flatMap((p) => (p.members || []).map((x) => x.id))
  );
  const availableMembers = members.filter(
    (m) => memberIdsInProjects.size === 0 || memberIdsInProjects.has(m.id)
  );

  const categoryOptions = [
    ['all', 'Semua'],
    ...uniqueCategories.map((c) => [c, c])
  ];
  const techOptions = [
    ['all', 'Semua'],
    ...uniqueTech.map((t) => [t, t])
  ];
  const memberOptions = [
    ['all', 'Semua'],
    ...availableMembers.map((m) => [m.id, m.name])
  ];

  const filteredList = projects.filter(
    (p) =>
      (filters.pc === 'all' || p.category === filters.pc) &&
      (filters.pt === 'all' || (p.techStack || []).includes(filters.pt)) &&
      (filters.pm === 'all' || (p.members || []).some((x) => x.id === filters.pm))
  );

  return (
    <>
      <p className="kick">Proyek</p>
      <h2 tabIndex="-1">
        Karya <em>kami</em>.
      </h2>

      <div className="row" style={{ alignItems: 'end' }}>
        <label>
          Kategori
          <select
            value={filters.pc}
            onChange={(e) => handleFilterSelect('pc', e.target.value)}
            data-lenis-prevent
          >
            {categoryOptions.map(([v, t]) => (
              <option value={v} key={v}>
                {t}
              </option>
            ))}
          </select>
        </label>

        <label>
          Teknologi
          <select
            value={filters.pt}
            onChange={(e) => handleFilterSelect('pt', e.target.value)}
            data-lenis-prevent
          >
            {techOptions.map(([v, t]) => (
              <option value={v} key={v}>
                {t}
              </option>
            ))}
          </select>
        </label>

        <label>
          Anggota
          <select
            value={filters.pm}
            onChange={(e) => handleFilterSelect('pm', e.target.value)}
            data-lenis-prevent
          >
            {memberOptions.map(([v, t]) => (
              <option value={v} key={v}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid" ref={gridRef} aria-live="polite">
        {filteredList.length > 0 ? (
          filteredList.map((p) => (
            <button
              key={p.id}
              data-flip-id={p.id}
              className="card"
              type="button"
              onClick={() => onSelectProject(p.id)}
            >
              <b>{p.title}</b>
              <small>{p.category}</small>
              <br />
              {(p.techStack || []).map((t) => (
                <span className="bdg" key={t}>
                  {t}
                </span>
              ))}
            </button>
          ))
        ) : (
          <p>Tidak ada proyek yang cocok.</p>
        )}
      </div>
    </>
  );
}
