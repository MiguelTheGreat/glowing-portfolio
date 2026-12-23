import { useCallback, useEffect, useRef, useState } from 'react';
import { BlackoutStage3D } from './components/BlackoutStage3D';
import { ChromeNav } from './components/ChromeNav';
import { MobileDesktopGate } from './components/MobileDesktopGate';
import { MartiniExplorer } from './components/MartiniExplorer';
import { ProjectDialog } from './components/ProjectDialog';
import { ResumeDialog } from './components/ResumeDialog';
import { PROFILE, PROJECTS, type Project } from './data/portfolio';
import { CHAPTERS, ROUTE_MILESTONES, type RouteMilestone } from './data/storyBeats';
import { initSmoothScrollEngine, scrollToSection } from './lib/scrollEngine';
import { glassAudio } from './lib/glassAudio';

export function App() {
  const runContainerRef = useRef<HTMLDivElement | null>(null);
  const [activeMilestone, setActiveMilestone] = useState<RouteMilestone>(ROUTE_MILESTONES[0]);
  const [runProgress, setRunProgress] = useState<number>(0);
  const [inArchive, setInArchive] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);

  useEffect(() => {
    const cleanupScroll = initSmoothScrollEngine();

    const archiveEl = document.getElementById('open-studio');
    if (!archiveEl) return cleanupScroll;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInArchive(entry.isIntersecting && entry.intersectionRatio > 0.08);
        }
      },
      { threshold: [0.05, 0.12] }
    );
    observer.observe(archiveEl);

    return () => {
      observer.disconnect();
      cleanupScroll();
    };
  }, []);

  const handleMilestoneChange = useCallback((milestone: RouteMilestone, progress: number) => {
    setActiveMilestone((prev) => (prev.id === milestone.id ? prev : milestone));
    setRunProgress(progress);
  }, []);

  const handleInspectProject = useCallback((projectId: string) => {
    const found = PROJECTS.find((p) => p.id === projectId) ?? null;
    setSelectedProject(found);
  }, []);

  const handleSelectMilestone = useCallback((milestone: RouteMilestone) => {
    if (milestone.projectIds.length > 0) {
      const found = PROJECTS.find((p) => p.id === milestone.projectIds[0]) ?? null;
      setSelectedProject(found);
    } else {
      scrollToSection('open-studio');
    }
  }, []);

  const handleToggleAudio = useCallback(() => {
    const next = glassAudio.toggle();
    setAudioEnabled(next);
  }, []);

  const isDarkTheme = !inArchive && runProgress < 0.88;
  const activeZoneId = inArchive ? 'open-studio' : activeMilestone.zoneId;
  const activeZoneLabel = inArchive ? 'Full Archive & Resume' : activeMilestone.zoneLabel;
  const introOpacity = Math.max(0, 1 - runProgress * 12);

  return (
    <div className="app-shell">
      {/* Dedicated Mobile Notice (< 800px) */}
      <MobileDesktopGate onOpenResume={() => setResumeOpen(true)} />

      {/* Full Desktop 2.5D Three.js Experience (>= 800px) */}
      <div className="desktop-experience">
        <BlackoutStage3D
          runContainerRef={runContainerRef}
          onActiveMilestoneChange={handleMilestoneChange}
          onSelectMilestone={handleSelectMilestone}
        />

        <ChromeNav
          activeZoneId={activeZoneId}
          activeZoneLabel={activeZoneLabel}
          isDarkTheme={isDarkTheme}
          audioEnabled={audioEnabled}
          onToggleAudio={handleToggleAudio}
          onOpenResume={() => setResumeOpen(true)}
        />

        <main id="main-story" className="story-main">
          {/* Tall Semantic Scroll Track Driving the 2.5D Blackout Run */}
          <div ref={runContainerRef} id="blackout-run" className="blackout-run-track">
            {CHAPTERS.map((ch) => (
              <section
                key={ch.id}
                id={ch.id}
                className="route-zone-anchor"
                aria-label={`${ch.label}: ${ch.zone}`}
              />
            ))}

            {/* Opening Dusk Title Overlay (fades gently as you start running) */}
            {introOpacity > 0.02 && (
              <div
                className="cinema-opening-overlay"
                style={{ opacity: introOpacity, pointerEvents: introOpacity > 0.3 ? 'auto' : 'none' }}
              >
                <p className="cinema-kicker">
                  <span>{PROFILE.fullName}</span>
                  <span aria-hidden="true">·</span>
                  <span>BS Computer Engineering, DLSU–Manila</span>
                </p>
                <h1 className="cinema-title">
                  The Blackout <em>Runner</em>
                </h1>
                <p className="cinema-lead">
                  Scroll to run through the dead city. Every sign along the route wakes up as the hip lamp passes—each
                  stop is a real chapter of my engineering work.
                </p>
                <div className="cinema-opening-actions">
                  <button
                    type="button"
                    className="btn-lantern"
                    onClick={() => scrollToSection('zone-alley')}
                  >
                    Start Running ↓
                  </button>
                  <button
                    type="button"
                    className="btn-whisper"
                    onClick={() => scrollToSection('open-studio')}
                  >
                    Jump to Work Index
                  </button>
                  <button type="button" className="btn-whisper" onClick={() => setResumeOpen(true)}>
                    ATS Resume
                  </button>
                </div>
              </div>
            )}

            {/* Whisper-Quiet Bottom Cinema Caption & Clickable Inspect Bar */}
            {!inArchive && runProgress < 0.96 && (
              <aside
                className={`cinema-caption-bar ${isDarkTheme ? 'is-dark' : 'is-light'}`}
                aria-live="polite"
              >
                <div className="caption-copy">
                  <p className="caption-zone">
                    <span>{activeMilestone.zoneLabel}</span>
                    {activeMilestone.isClimax && (
                      <span className="climax-tag">· CLIMAX: LAMP FLICKER</span>
                    )}
                  </p>
                  <h2 className="caption-title">{activeMilestone.title}</h2>
                  <p className="caption-detail">{activeMilestone.detailLine}</p>
                </div>

                <div className="caption-actions">
                  {activeMilestone.projectIds.length > 0 ? (
                    activeMilestone.projectIds.slice(0, 2).map((pid) => {
                      const proj = PROJECTS.find((p) => p.id === pid);
                      if (!proj) return null;
                      return (
                        <button
                          key={pid}
                          type="button"
                          className="btn-caption-inspect"
                          onClick={() => {
                            glassAudio.playTick();
                            handleInspectProject(pid);
                          }}
                        >
                          {proj.shortTitle} ↗
                        </button>
                      );
                    })
                  ) : (
                    <button
                      type="button"
                      className="btn-caption-inspect"
                      onClick={() => scrollToSection('open-studio')}
                    >
                      Open Full Archive ↓
                    </button>
                  )}
                </div>
              </aside>
            )}
          </div>

          {/* Sunrise Hilltop -> Self-Paced Archive, Education, Skills & Contact */}
          <MartiniExplorer
            onInspectProject={handleInspectProject}
            onOpenResume={() => setResumeOpen(true)}
          />
        </main>
      </div>

      <ProjectDialog
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <ResumeDialog
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
      />
    </div>
  );
}

export default App;
