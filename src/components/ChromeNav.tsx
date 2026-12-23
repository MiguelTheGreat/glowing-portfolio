import { useEffect, useRef } from 'react';
import { CHAPTERS } from '../data/storyBeats';
import { PROFILE } from '../data/portfolio';
import { scrollToSection } from '../lib/scrollEngine';

interface ChromeNavProps {
  activeChapterId: string;
  activeWavelength: string;
  activeLabel: string;
  isDarkTheme: boolean;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onOpenResume: () => void;
}

export function ChromeNav({
  activeChapterId,
  activeWavelength,
  activeLabel,
  isDarkTheme,
  audioEnabled,
  onToggleAudio,
  onOpenResume,
}: ChromeNavProps) {
  const progressRef = useRef<HTMLDivElement | null>(null);

  // Progressive fallback for browsers lacking CSS animation-timeline: scroll()
  useEffect(() => {
    if (typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'scroll()')) {
      return;
    }
    const bar = progressRef.current;
    if (!bar) return;

    const update = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      bar.style.transform = `scaleX(${ratio})`;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <>
      <div ref={progressRef} className="scroll-progress-hairline" aria-hidden="true" />

      <header className={`chrome-header ${isDarkTheme ? 'is-dark' : 'is-light'}`}>
        <div className="chrome-inner">
          <a
            href="#beat-hook"
            className="chrome-wordmark"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('beat-hook');
            }}
          >
            {PROFILE.wordmark}
          </a>

          <div className="chrome-telemetry" aria-live="polite">
            <span className="telemetry-dot" aria-hidden="true" />
            <span className="tabular-num telemetry-wave">{activeWavelength}</span>
            <span className="telemetry-title">{activeLabel}</span>
          </div>

          <nav className="chrome-actions" aria-label="Quick navigation">
            <a
              href="#open-studio"
              className="chrome-link"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('open-studio');
              }}
            >
              Archive
            </a>
            <button type="button" className="chrome-link" onClick={onOpenResume}>
              Resume
            </button>
            <button
              type="button"
              className={`chrome-audio-btn ${audioEnabled ? 'is-on' : ''}`}
              onClick={onToggleAudio}
              aria-pressed={audioEnabled}
              title={audioEnabled ? 'Mute Glass Resonance audio' : 'Enable optional Glass Resonance audio'}
            >
              <span className="audio-dot" aria-hidden="true" />
              <span className="audio-label">{audioEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>
          </nav>
        </div>
      </header>

      <nav
        className={`chapter-dots ${isDarkTheme ? 'is-dark' : 'is-light'}`}
        aria-label="Story chapters"
      >
        {CHAPTERS.map((chapter) => {
          const isCurrent = chapter.id === activeChapterId;
          return (
            <button
              key={chapter.id}
              type="button"
              className={`chapter-dot-btn ${isCurrent ? 'is-active' : ''}`}
              onClick={() => scrollToSection(chapter.id)}
              aria-label={`Jump to ${chapter.wavelength} ${chapter.title}`}
              aria-current={isCurrent ? 'location' : undefined}
              title={`${chapter.wavelength} — ${chapter.title}`}
            >
              <span className="chapter-dot" aria-hidden="true" />
            </button>
          );
        })}
      </nav>
    </>
  );
}
