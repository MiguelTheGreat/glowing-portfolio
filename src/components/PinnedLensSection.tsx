import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { StoryStep } from '../data/storyBeats';
import { OpticalStageSVG } from './OpticalStageSVG';
import { glassAudio } from '../lib/glassAudio';

interface PinnedLensSectionProps {
  id: string;
  lensNumber: string;
  lensTitle: string;
  wavelengthRange: string;
  intro: string;
  theme: 'dusk' | 'dark' | 'glass';
  accentClass: string;
  steps: StoryStep[];
  onStepActivate?: (step: StoryStep) => void;
  onInspectProject: (projectId: string) => void;
}

export function PinnedLensSection({
  id,
  lensNumber,
  lensTitle,
  wavelengthRange,
  intro,
  theme,
  accentClass,
  steps,
  onStepActivate,
  onInspectProject,
}: PinnedLensSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 800px) and (prefers-reduced-motion: no-preference)', () => {
      const stepNodes = Array.from(el.querySelectorAll<HTMLElement>('[data-story-step]'));

      stepNodes.forEach((node, idx) => {
        ScrollTrigger.create({
          trigger: node,
          start: 'top 56%',
          end: 'bottom 44%',
          onEnter: () => {
            setActiveIndex(idx);
            const step = steps[idx];
            if (step) {
              glassAudio.playLensChime(step.frequencyHz);
              onStepActivate?.(step);
            }
          },
          onEnterBack: () => {
            setActiveIndex(idx);
            const step = steps[idx];
            if (step) {
              glassAudio.playLensChime(step.frequencyHz);
              onStepActivate?.(step);
            }
          },
        });
      });
    });

    return () => {
      mm.revert();
    };
  }, [steps, onStepActivate]);

  const activeStep = steps[activeIndex] ?? steps[0];

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`lens-section theme-${theme} ${accentClass}`}
      data-chapter={id}
      data-theme="dark"
    >
      <div className="lens-header">
        <p className="eyebrow">
          <span className="tabular-num">{wavelengthRange}</span>
          <span aria-hidden="true">·</span>
          <span>{lensNumber}</span>
        </p>
        <h2 className="lens-title">{lensTitle}</h2>
        <p className="lens-intro">{intro}</p>
      </div>

      <div className="lens-split">
        {/* Desktop Sticky Stage (hidden on mobile & reduced-motion via CSS) */}
        <div className="lens-stage-sticky-col" aria-live="polite">
          <div className="lens-stage-sticky-inner">
            <OpticalStageSVG
              stage={activeStep.stage}
              wavelength={activeStep.wavelength}
              caption={activeStep.diagramCaption}
            />
            <div className="stage-step-indicator" aria-hidden="true">
              {steps.map((step, idx) => (
                <span
                  key={step.id}
                  className={`stage-pip ${idx === activeIndex ? 'is-active' : ''}`}
                />
              ))}
              <span className="stage-step-label tabular-num">
                {activeStep.wavelength} · {activeStep.label}
              </span>
            </div>
          </div>
        </div>

        {/* Semantic Stepped Narrative Column */}
        <div className="lens-steps-col">
          {steps.map((step, idx) => {
            const isActive = idx === activeIndex;
            return (
              <article
                key={step.id}
                data-story-step={step.id}
                className={`story-step-card ${isActive ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveIndex(idx);
                  glassAudio.playTick();
                  onStepActivate?.(step);
                }}
              >
                {/* Inline static figure shown on mobile (<800px) & reduced-motion */}
                <div className="step-inline-figure">
                  <OpticalStageSVG
                    stage={step.stage}
                    wavelength={step.wavelength}
                    caption={step.diagramCaption}
                    compact
                  />
                </div>

                <div className="step-meta">
                  <span className="tabular-num step-wave">{step.wavelength}</span>
                  <span className="step-label">{step.label}</span>
                </div>

                <h3 className="step-heading">{step.heading}</h3>
                <p className="step-prose">{step.prose}</p>
                <p className="step-evidence">{step.evidence}</p>

                {step.projectId && (
                  <div className="step-actions">
                    <button
                      type="button"
                      className="btn-link"
                      onClick={(e) => {
                        e.stopPropagation();
                        glassAudio.playTick();
                        onInspectProject(step.projectId!);
                      }}
                    >
                      Inspect Engineering Notes →
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
