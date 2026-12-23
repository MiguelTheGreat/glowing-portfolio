import { useCallback, useEffect, useState } from 'react';
import { AmbientBeamCanvas } from './components/AmbientBeamCanvas';
import { ChromeNav } from './components/ChromeNav';
import { HeroHook } from './components/HeroHook';
import { PinnedLensSection } from './components/PinnedLensSection';
import { WarmthSpreadSection } from './components/WarmthSpreadSection';
import { InsightPauseSection } from './components/InsightPauseSection';
import { MartiniExplorer } from './components/MartiniExplorer';
import { ProjectDialog } from './components/ProjectDialog';
import { ResumeDialog } from './components/ResumeDialog';
import { PROJECTS, type Project } from './data/portfolio';
import {
  CHAPTERS,
  LENS_ONE_STEPS,
  LENS_THREE_STEPS,
  LENS_TWO_STEPS,
  type StoryStep,
} from './data/storyBeats';
import { initSmoothScrollEngine } from './lib/scrollEngine';
import { glassAudio } from './lib/glassAudio';

export function App() {
  const [activeChapterId, setActiveChapterId] = useState<string>('beat-hook');
  const [activeWavelength, setActiveWavelength] = useState<string>('380nm');
  const [activeLabel, setActiveLabel] = useState<string>('Raw Signal');
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);

  useEffect(() => {
    const cleanupScroll = initSmoothScrollEngine();

    // Observe chapter sections to keep header telemetry & contrast synced cleanly
    const sectionNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length === 0) return;
        const topEl = visible[0].target as HTMLElement;
        const chapterId = topEl.dataset.chapter;
        const theme = topEl.dataset.theme;
        if (!chapterId) return;

        setActiveChapterId(chapterId);
        setIsDarkTheme(theme === 'dark');

        const chapter = CHAPTERS.find((c) => c.id === chapterId);
        if (chapter) {
          setActiveWavelength(chapter.wavelength);
          setActiveLabel(chapter.title);
        }
      },
      {
        rootMargin: '-28% 0px -48% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    );

    sectionNodes.forEach((node) => observer.observe(node));

    return () => {
      observer.disconnect();
      cleanupScroll();
    };
  }, []);

  const handleStepActivate = useCallback((step: StoryStep) => {
    setActiveWavelength(step.wavelength);
    setActiveLabel(step.label);
  }, []);

  const handleInspectProject = useCallback((projectId: string) => {
    const found = PROJECTS.find((p) => p.id === projectId) ?? null;
    setSelectedProject(found);
  }, []);

  const handleToggleAudio = useCallback(() => {
    const next = glassAudio.toggle();
    setAudioEnabled(next);
  }, []);

  return (
    <div className="app-shell">
      <AmbientBeamCanvas />

      <ChromeNav
        activeChapterId={activeChapterId}
        activeWavelength={activeWavelength}
        activeLabel={activeLabel}
        isDarkTheme={isDarkTheme}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
        onOpenResume={() => setResumeOpen(true)}
      />

      <main id="main-story" className="story-main">
        <HeroHook onOpenResume={() => setResumeOpen(true)} />

        <PinnedLensSection
          id="lens-silicon"
          lensNumber="Lens I"
          lensTitle="Silicon & Signal"
          wavelengthRange="420nm – 470nm"
          intro="My foundation at De La Salle University – Manila begins at the physical layer: copper traces, clock cycles, and sensor fusion where milliseconds decide whether a machine understands a human gesture."
          theme="dusk"
          accentClass="accent-silicon"
          steps={LENS_ONE_STEPS}
          onStepActivate={handleStepActivate}
          onInspectProject={handleInspectProject}
        />

        <PinnedLensSection
          id="lens-sovereignty"
          lensNumber="Lens II"
          lensTitle="Structure & Sovereignty"
          wavelengthRange="510nm – 535nm"
          intro="As the signal leaves the circuit board and enters real rooms—a dental clinic, a classroom, a local network—it has to survive without permission from a distant server."
          theme="dark"
          accentClass="accent-sovereignty"
          steps={LENS_TWO_STEPS}
          onStepActivate={handleStepActivate}
          onInspectProject={handleInspectProject}
        />

        <PinnedLensSection
          id="lens-materiality"
          lensNumber="Lens III"
          lensTitle="Materiality & Touch"
          wavelengthRange="560nm – 580nm"
          intro="Reliable architecture earns the right to feel alive. Here, strict state machines and encrypted sync meet Liquid Glass shaders, optical depth, and calibrated motion."
          theme="glass"
          accentClass="accent-materiality"
          steps={LENS_THREE_STEPS}
          onStepActivate={handleStepActivate}
          onInspectProject={handleInspectProject}
        />

        <WarmthSpreadSection onInspectProject={handleInspectProject} />

        <InsightPauseSection />

        <MartiniExplorer
          onInspectProject={handleInspectProject}
          onOpenResume={() => setResumeOpen(true)}
        />
      </main>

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
