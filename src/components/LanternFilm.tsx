import { useEffect } from 'react';
import { FILM_ACTS } from '../data/storyBeats';
import { PROFILE } from '../data/portfolio';
import { scrollToSection } from '../lib/scrollEngine';

interface LanternFilmProps {
  filmContainerRef: React.RefObject<HTMLDivElement | null>;
  onOpenResume: () => void;
}

export function LanternFilm({ filmContainerRef, onOpenResume }: LanternFilmProps) {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stanzas = Array.from(document.querySelectorAll<HTMLElement>('[data-stanza]'));

    if (prefersReduced) {
      stanzas.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
          }
        }
      },
      { rootMargin: '-12% 0px -16% 0px', threshold: 0.15 }
    );

    stanzas.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={filmContainerRef} className="lantern-film">
      {FILM_ACTS.map((act, actIdx) => (
        <section
          key={act.id}
          id={act.id}
          data-chapter={act.id}
          data-theme={act.theme}
          data-freq={act.frequencyHz}
          className={`film-act align-${act.align} tone-${act.theme}`}
        >
          {actIdx === 0 && (
            <header className="film-opening">
              <p className="film-kicker">
                <span>{PROFILE.fullName}</span>
                <span aria-hidden="true">·</span>
                <span>Computer &amp; Design Engineering</span>
              </p>
              <h1 className="film-title">
                The Paper <em>Lantern</em>
              </h1>
              <p className="film-subtitle">
                A short nocturnal journey from copper dusk to morning light—about why I build software that refuses to
                go dark.
              </p>
              <div className="film-opening-actions">
                <button
                  type="button"
                  className="btn-lantern"
                  onClick={() => scrollToSection('act-river')}
                >
                  Follow the Lantern ↓
                </button>
                <button
                  type="button"
                  className="btn-whisper"
                  onClick={() => scrollToSection('open-studio')}
                >
                  Skip to Epilogue &amp; Work
                </button>
                <button type="button" className="btn-whisper" onClick={onOpenResume}>
                  ATS Resume
                </button>
              </div>
            </header>
          )}

          <div className="act-stanzas">
            {act.stanzas.map((stanza, idx) => (
              <article
                key={stanza.id}
                data-stanza={stanza.id}
                className={`story-stanza ${actIdx === 0 && idx === 0 ? 'is-revealed' : ''}`}
              >
                {idx === 0 && (
                  <p className="act-stamp">
                    <span>{act.actNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span>{act.sceneTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-num">{act.timeOfNight}</span>
                  </p>
                )}

                <h2 className="stanza-heading">
                  {stanza.lead}{' '}
                  {stanza.italic && <em>{stanza.italic}</em>}
                </h2>

                <p className="stanza-body">{stanza.body}</p>

                {stanza.whisper && <p className="stanza-whisper">{stanza.whisper}</p>}
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
