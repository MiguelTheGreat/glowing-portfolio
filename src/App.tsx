import { useCallback, useEffect, useRef, useState } from 'react';
import { StorybookCanvas } from './components/StorybookCanvas';
import { ChromeNav } from './components/ChromeNav';
import { LanternFilm } from './components/LanternFilm';
import { MartiniExplorer } from './components/MartiniExplorer';
import { ProjectDialog } from './components/ProjectDialog';
import { ResumeDialog } from './components/ResumeDialog';
import { PROJECTS, type Project } from './data/portfolio';
import { CHAPTERS } from './data/storyBeats';
import { initSmoothScrollEngine } from './lib/scrollEngine';
import { glassAudio } from './lib/glassAudio';

export function App() {
  const filmContainerRef = useRef<HTMLDivElement | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<string>('act-dusk');
  const [activeTime, setActiveTime] = useState<string>('6:12 PM');
  const [activeLabel, setActiveLabel] = useState<string>('I · Copper Dusk');
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(true);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);

  useEffect(() => {
    const cleanupScroll = initSmoothScrollEngine();

    const sectionNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
    let lastChapter = 'act-dusk';

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length === 0) return;
        const topEl = visible[0].target as HTMLElement;
        const chapterId = topEl.dataset.chapter;
        const theme = topEl.dataset.theme;
        const freq = Number(topEl.dataset.freq || 0);
        if (!chapterId) return;

        setActiveChapterId(chapterId);
        setIsDarkTheme(theme === 'dark');

        const chapter = CHAPTERS.find((c) => c.id === chapterId);
        if (chapter) {
          setActiveTime(chapter.time);
          setActiveLabel(chapter.label);
        }

        if (chapterId !== lastChapter && freq > 0) {
          lastChapter = chapterId;
          glassAudio.playActChime(freq);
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
      <StorybookCanvas filmContainerRef={filmContainerRef} />

      <ChromeNav
        activeChapterId={activeChapterId}
        activeTime={activeTime}
        activeLabel={activeLabel}
        isDarkTheme={isDarkTheme}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
        onOpenResume={() => setResumeOpen(true)}
      />

      <main id="main-story" className="story-main">
        <LanternFilm
          filmContainerRef={filmContainerRef}
          onOpenResume={() => setResumeOpen(true)}
        />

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
