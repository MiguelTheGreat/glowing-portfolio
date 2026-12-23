import { useEffect, useRef } from 'react';
import type { Project } from '../data/portfolio';

interface ProjectDialogProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project && !dialog.open) {
      dialog.showModal();
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);

    // Safari fallback for declarative closedby="any" light-dismiss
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

  return (
    <dialog
      ref={dialogRef}
      className="editorial-dialog"
      aria-labelledby="project-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {project && (
        <div className="dialog-surface">
          <div className="dialog-top">
            <p className="eyebrow">
              <span className="tabular-num">{project.wavelength}</span>
              <span aria-hidden="true">·</span>
              <span>{project.lens}</span>
              <span aria-hidden="true">·</span>
              <span>{project.status}</span>
            </p>
            <button
              type="button"
              className="dialog-close-btn"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close project notes"
            >
              Close ✕
            </button>
          </div>

          <h2 id="project-dialog-title" className="dialog-title">
            {project.title}
          </h2>
          <p className="dialog-overview">{project.overview}</p>

          <h3 className="dialog-subhead">Engineering Highlights</h3>
          <ul className="dialog-bullets">
            {project.highlights.map((bullet, idx) => (
              <li key={idx}>{bullet}</li>
            ))}
          </ul>

          <h3 className="dialog-subhead">Stack &amp; Instruments</h3>
          <ul className="stack-chips">
            {project.stack.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>

          <div className="dialog-footer">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn-primary">
                Open Live Project ↗
              </a>
            )}
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noreferrer" className="btn-ghost">
                View Repository on GitHub ↗
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
