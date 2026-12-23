import { PROJECTS } from '../data/portfolio';
import { LENS_FOUR_SPREADS } from '../data/storyBeats';
import { OpticalStageSVG } from './OpticalStageSVG';
import { glassAudio } from '../lib/glassAudio';

interface WarmthSpreadSectionProps {
  onInspectProject: (projectId: string) => void;
}

export function WarmthSpreadSection({ onInspectProject }: WarmthSpreadSectionProps) {
  return (
    <section
      id="lens-warmth"
      className="warmth-section"
      data-chapter="lens-warmth"
      data-theme="dark"
    >
      <div className="lens-header">
        <p className="eyebrow">
          <span className="tabular-num">610nm – 630nm</span>
          <span aria-hidden="true">·</span>
          <span>Lens IV</span>
        </p>
        <h2 className="lens-title">Resonance &amp; Warmth</h2>
        <p className="lens-intro">
          When rigor meets empathy, interfaces stop feeling like forms and start feeling like places—where poetry
          rustles like paper and rescued harvests find a table.
        </p>
      </div>

      <div className="warmth-spreads">
        {LENS_FOUR_SPREADS.map((spread, idx) => {
          const project = PROJECTS.find((p) => p.id === spread.projectId);
          return (
            <article
              key={spread.id}
              className={`warmth-spread ${idx % 2 === 1 ? 'is-reversed' : ''}`}
            >
              <div className="warmth-visual">
                <OpticalStageSVG
                  stage={spread.stage}
                  wavelength={spread.wavelength}
                  caption={spread.diagramCaption}
                />
              </div>

              <div className="warmth-copy">
                <div className="step-meta">
                  <span className="tabular-num step-wave">{spread.wavelength}</span>
                  <span className="step-label">{spread.label}</span>
                </div>
                <h3 className="step-heading">{spread.heading}</h3>
                <p className="step-prose">{spread.prose}</p>
                <p className="step-evidence">{spread.evidence}</p>

                <div className="warmth-links">
                  {project?.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-warm"
                      onClick={() => glassAudio.playTick()}
                    >
                      Open Live Experience ↗
                    </a>
                  )}
                  {spread.projectId && (
                    <button
                      type="button"
                      className="btn-link"
                      onClick={() => {
                        glassAudio.playTick();
                        onInspectProject(spread.projectId!);
                      }}
                    >
                      Engineering Notes →
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
