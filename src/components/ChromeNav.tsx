import { useEffect, useRef } from 'react';
import { CHAPTERS } from '../data/storyBeats';
import { PROFILE } from '../data/portfolio';
import { scrollToSection } from '../lib/scrollEngine';

interface ChromeNavProps {
  activeZoneId: string;
  activeZoneLabel: string;
  isDarkTheme: boolean;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onOpenResume: () => void;
}

export function ChromeNav({
  activeZoneId,
  activeZoneLabel,
  isDarkTheme,
  audioEnabled,
  onToggleAudio,
  onOpenResume,
}: ChromeNavProps) {
  const progressRef = useRef<HTMLDivElement | null>(null);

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
            href="#zone-overpass"
            className="chrome-wordmark"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('zone-overpass');
            }}
          >
            {PROFILE.wordmark}
          </a>

          <div className="chrome-telemetry" aria-live="polite">
            <span className="telemetry-dot" aria-hidden="true" />
            <span className="telemetry-title">{activeZoneLabel}</span>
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
              Work
            </a>
            <button type="button" className="chrome-link" onClick={onOpenResume}>
              Resume
            </button>
            <button
              type="button"
              className={`chrome-audio-btn ${audioEnabled ? 'is-on' : ''}`}
              onClick={onToggleAudio}
              aria-pressed={audioEnabled}
              title={audioEnabled ? 'Mute rain & footstep soundscape' : 'Enable optional rain & footstep soundscape'}
            >
              <span className="audio-dot" aria-hidden="true" />
              <span>{audioEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>
          </nav>
        </div>
      </header>

      <nav
        className={`chapter-dots ${isDarkTheme ? 'is-dark' : 'is-light'}`}
        aria-label="Route zones"
      >
        {CHAPTERS.map((chapter) => {
          const isCurrent = chapter.id === activeZoneId;
          return (
            <button
              key={chapter.id}
              type="button"
              className={`chapter-dot-btn ${isCurrent ? 'is-active' : ''}`}
              onClick={() => scrollToSection(chapter.id)}
              aria-label={`Jump to ${chapter.label}`}
              aria-current={isCurrent ? 'location' : undefined}
              title={`${chapter.label} — ${chapter.zone}`}
            >
              <span className="chapter-dot" aria-hidden="true" />
            </button>
          );
        })}
        <button
          type="button"
          className={`chapter-dot-btn ${activeZoneId === 'open-studio' ? 'is-active' : ''}`}
          onClick={() => scrollToSection('open-studio')}
          aria-label="Jump to Full Archive & Resume"
          aria-current={activeZoneId === 'open-studio' ? 'location' : undefined}
          title="Full Archive & ATS Resume"
        >
          <span className="chapter-dot" aria-hidden="true" />
        </button>
      </nav>
    </>
  );
}
