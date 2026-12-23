import { useEffect, useRef } from 'react';
import { EDUCATION, EXPERIENCES, PROFILE, PROJECTS, SKILL_GROUPS } from '../data/portfolio';

interface ResumeDialogProps {
  open: boolean;
  onClose: () => void;
}

const RESUME_PROJECTS = [
  'fsl-sign-recognition',
  'collecto',
  'pic16f877a-dev-board',
];

export function ResumeDialog({ open, onClose }: ResumeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);

    const handleBackdropClick = (event: MouseEvent) => {
      if ('closedBy' in HTMLDialogElement.prototype) return;
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('click', handleBackdropClick);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [onClose]);

  const featuredProjects = RESUME_PROJECTS.map((id) => PROJECTS.find((p) => p.id === id)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );

  return (
    <dialog
      ref={dialogRef}
      className="editorial-dialog resume-dialog"
      aria-labelledby="resume-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-surface resume-sheet">
        <div className="dialog-top no-print">
          <p className="eyebrow">ATS-Ready Resume Preview</p>
          <div className="resume-top-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => window.print()}
            >
              Print / Save PDF
            </button>
            <button
              type="button"
              className="dialog-close-btn"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close resume"
            >
              Close ✕
            </button>
          </div>
        </div>

        <article className="ats-document">
          <header className="ats-header">
            <h2 id="resume-dialog-title">{PROFILE.fullName.toUpperCase()}</h2>
            <p>
              {PROFILE.location} • {PROFILE.email} • {PROFILE.githubHandle}
            </p>
          </header>

          <section className="ats-section">
            <h3>PROFESSIONAL SUMMARY</h3>
            <p>{PROFILE.resumeSummary}</p>
          </section>

          <section className="ats-section">
            <h3>TECHNICAL SKILLS</h3>
            <ul>
              {SKILL_GROUPS.map((g) => (
                <li key={g.category}>
                  <strong>{g.category}:</strong> {g.items.join(', ')}
                </li>
              ))}
            </ul>
          </section>

          <section className="ats-section">
            <h3>EDUCATION</h3>
            <div className="ats-row">
              <strong>{EDUCATION.institution}</strong>
              <span>{EDUCATION.period}</span>
            </div>
            <p>{EDUCATION.degree}</p>
            <ul>
              <li>
                <strong>Honors:</strong> {EDUCATION.honors}
              </li>
              <li>
                <strong>Relevant Coursework:</strong> {EDUCATION.coursework.join(', ')}
              </li>
            </ul>
          </section>

          <section className="ats-section">
            <h3>TECHNICAL PROJECTS</h3>
            {featuredProjects.map((proj) => (
              <div key={proj.id} className="ats-project">
                <div className="ats-row">
                  <strong>{proj.title}</strong>
                  <span>{proj.status}</span>
                </div>
                <p className="ats-tech">
                  <em>Technologies: {proj.stack.join(', ')}</em>
                </p>
                <ul>
                  {proj.highlights.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="ats-section">
            <h3>LEADERSHIP &amp; ACADEMIC EXPERIENCE</h3>
            {EXPERIENCES.map((exp) => (
              <div key={exp.role} className="ats-project">
                <div className="ats-row">
                  <strong>
                    {exp.role} — {exp.organization}
                  </strong>
                  <span>{exp.period}</span>
                </div>
                <ul>
                  {exp.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </article>
      </div>
    </dialog>
  );
}
