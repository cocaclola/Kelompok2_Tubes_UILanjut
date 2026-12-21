import React, { useEffect, useState } from 'react';
import { PORTFOLIO_DATA, UNIQUE_TECH } from '../data/portfolioData';

const SHORT_ROLES = {
  m1: 'Web & Full-Stack Dev',
  m2: 'System & BPM Analyst',
  m3: 'Web Dev & Data Analyst'
};

export default function HomeView({ onSelectBox, onSelectMember }) {
  const { team, members, projects } = PORTFOLIO_DATA;
  const projectCount = projects.length;
  const memberCount = members.length;
  const techCount = UNIQUE_TECH.length;

  const [counts, setCounts] = useState([0, 0, 0]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setCounts([projectCount, memberCount, techCount]);
      return;
    }

    let start = null;
    let animId;

    const animate = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / 900, 1);
      setCounts([
        Math.round(projectCount * progress),
        Math.round(memberCount * progress),
        Math.round(techCount * progress)
      ]);
      if (progress < 1) {
        animId = requestAnimationFrame(animate);
      }
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [projectCount, memberCount, techCount]);

  return (
    <>
      <p className="kick">01 / Beranda</p>
      <div className="home-container">
        <div className="home-hero">
          <h2 className="home-title" tabIndex="-1">
            Halo, kami <em>{team.name}</em>.
          </h2>
          <p className="home-tagline">{team.tagline}</p>

          <div className="home-buttons-row">
            <button
              type="button"
              className="home-btn-primary"
              onClick={() => onSelectBox(4)}
            >
              Lihat Portofolio →
            </button>
            <button
              type="button"
              className="home-btn-secondary"
              onClick={() => onSelectBox(5)}
            >
              Hubungi Kami
            </button>
          </div>
        </div>

        <div className="home-members-grid">
          {members.map((m) => {
            const initials = m.name
              .split(' ')
              .filter(Boolean)
              .map((w) => w[0])
              .slice(0, 2)
              .join('');
            return (
              <button
                key={m.id}
                type="button"
                className="home-member-card"
                onClick={() => {
                  onSelectMember?.(m.id);
                  onSelectBox(1);
                }}
                title={`Lihat profil ${m.name}`}
              >
                <div className="home-member-circle">
                  {m.photo ? (
                    <img
                      src={m.photo}
                      alt={`Foto ${m.name}`}
                      width="56"
                      height="56"
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: m.photoFocus || '50% 20%' }}
                    />
                  ) : (
                    initials
                  )}
                </div>
                <div className="home-member-info">
                  <div className="home-member-name">{m.name}</div>
                  <div className="home-member-role">{SHORT_ROLES[m.id] || m.role}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="home-stats-ribbon">
          <div className="home-stat-item">
            <div className="home-stat-number">
              {String(counts[0]).padStart(2, '0')}
            </div>
            <div className="home-stat-name">Proyek</div>
          </div>
          <div className="home-stat-item">
            <div className="home-stat-number">
              {String(counts[1]).padStart(2, '0')}
            </div>
            <div className="home-stat-name">Anggota</div>
          </div>
          <div className="home-stat-item">
            <div className="home-stat-number">
              {String(counts[2]).padStart(2, '0')}
            </div>
            <div className="home-stat-name">Teknologi</div>
          </div>
        </div>
      </div>
    </>
  );
}
