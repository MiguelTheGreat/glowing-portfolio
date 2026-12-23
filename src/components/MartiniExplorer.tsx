import { useState } from 'react';
import {
  EDUCATION,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  type ProjectCategory,
} from '../data/portfolio';
import { glassAudio } from '../lib/glassAudio';

interface MartiniExplorerProps {
  onInspectProject: (projectId: string) => void;
  onOpenResume: () => void;
}

type FilterOption = 'all' | ProjectCategory;

const FILTERS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: 'All Work (9)' },
  { id: 'hardware-ai', label: 'Hardware & AI' },
  { id: 'local-first', label: 'Local-First Systems' },
  { id: 'design-web', label: 'Design & Web' },
];

export function MartiniExplorer({ onInspectProject, onOpenResume }: MartiniExplorerProps) {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [copied, setCopied] = useState(false);

  const visibleProjects =
    filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      glassAudio.playTick();
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <section
      id="open-studio"
      className="explorer-section"
      data-chapter="open-studio"
      data-theme="light"
    >
      <div className="explorer-inner">
        <div className="explorer-header">
          <div>
            <p className="eyebrow">
              <span>Epilogue</span>
              <span aria-hidden="true">·</span>
              <span>The Morning Desk</span>
            </p>
            <h2 className="explorer-title">The Work Behind the Light</h2>
            <p className="explorer-lead">
              Every chapter in the lantern’s journey comes from real silicon, code, and late nights at DLSU–Manila.
              Filter all nine works below, read engineering notes, or open the printable ATS resume.
            </p>
          </div>

          <div className="filter-bar" role="tablist" aria-label="Filter projects by discipline">
            {FILTERS.map((item) => {
              const isSelected = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`filter-pill ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => {
                    setFilter(item.id);
                    glassAudio.playTick();
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unboxed editorial project archive */}
        <div className="archive-list">
          {visibleProjects.map((project) => (
            <article key={project.id} className="archive-row">
              <div className="archive-row-wave">
                <span>{project.categoryLabel}</span>
                <span className="archive-lens-tag">{project.status}</span>
              </div>

              <div className="archive-row-main">
                <h3>
                  <button
                    type="button"
                    className="archive-title-btn"
                    onClick={() => {
                      glassAudio.playTick();
                      onInspectProject(project.id);
                    }}
                  >
                    {project.title}
                  </button>
                </h3>
                <p className="archive-oneliner">{project.oneLiner}</p>
                <ul className="stack-chips" aria-label={`Technologies used in ${project.shortTitle}`}>
                  {project.stack.slice(0, 6).map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>

              <div className="archive-row-actions">
                <button
                  type="button"
                  className="btn-ghost-sm"
                  onClick={() => {
                    glassAudio.playTick();
                    onInspectProject(project.id);
                  }}
                >
                  Notes
                </button>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost-sm"
                  >
                    Live ↗
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost-sm"
                  >
                    GitHub ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Education & Capabilities Spread */}
        <div className="credentials-grid">
          <div className="credentials-block">
            <p className="eyebrow">Education</p>
            <h3 className="credentials-heading">{EDUCATION.institution}</h3>
            <p className="credentials-meta">
              {EDUCATION.degree} · <span className="tabular-num">{EDUCATION.period}</span>
            </p>
            <p className="credentials-honors">{EDUCATION.honors}</p>
            <p className="credentials-courses">
              <strong>Coursework:</strong> {EDUCATION.coursework.join(' · ')}
            </p>
          </div>

          <div className="credentials-block">
            <p className="eyebrow">Technical Capabilities</p>
            <div className="skills-columns">
              {SKILL_GROUPS.map((group) => (
                <div key={group.category} className="skill-group">
                  <h4>{group.category}</h4>
                  <p>{group.items.join(', ')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Resolution CTA Footer */}
        <footer className="studio-footer">
          <div className="footer-cta">
            <p className="eyebrow">Resolution · Let’s Build</p>
            <h2 className="footer-heading">
              Looking for an engineer who cares equally about the copper plane and the pixel?
            </h2>
            <p className="footer-sub">
              Based in {PROFILE.location}. Open to embedded systems, computer vision, local-first software, and
              design-engineering internships or collaborations.
            </p>
          </div>

          <div className="footer-actions">
            <a href={`mailto:${PROFILE.email}`} className="btn-primary">
              {PROFILE.email}
            </a>
            <button type="button" className="btn-ghost" onClick={handleCopyEmail}>
              {copied ? 'Email Copied ✓' : 'Copy Email'}
            </button>
            <button type="button" className="btn-ghost" onClick={onOpenResume}>
              Open Printable ATS Resume
            </button>
            <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="btn-ghost">
              GitHub ↗
            </a>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="btn-ghost">
              LinkedIn ↗
            </a>
          </div>

          <div className="footer-colophon">
            <span>© {new Date().getFullYear()} {PROFILE.fullName}</span>
            <span>The Blackout Runner · Dusk Overpass to Sunrise Hilltop</span>
          </div>
        </footer>
      </div>
    </section>
  );
}
