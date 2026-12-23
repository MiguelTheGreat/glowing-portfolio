import { PROFILE, EDUCATION } from '../data/portfolio';
import { scrollToSection } from '../lib/scrollEngine';

interface HeroHookProps {
  onOpenResume: () => void;
}

export function HeroHook({ onOpenResume }: HeroHookProps) {
  return (
    <section id="beat-hook" className="story-hero" data-chapter="beat-hook" data-theme="light">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="tabular-num">380nm</span>
            <span aria-hidden="true">·</span>
            <span>{PROFILE.fullName}</span>
            <span aria-hidden="true">·</span>
            <span>DLSU Manila</span>
          </p>

          <h1 className="hero-title">
            What turns cold electricity into something you can <em>actually feel?</em>
          </h1>

          <p className="hero-lead">
            I am a Computer Engineering undergraduate ({EDUCATION.honors}) building across the full optical
            spectrum—from 4-layer PCBs and wearable computer vision to offline-first clinic systems and Liquid Glass
            software.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => scrollToSection('lens-silicon')}
            >
              Begin the Story
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => scrollToSection('open-studio')}
            >
              Skip to 9-Project Archive
            </button>
            <button type="button" className="btn-ghost" onClick={onOpenResume}>
              ATS Resume
            </button>
          </div>

          <dl className="hero-facts">
            <div>
              <dt>Focus</dt>
              <dd>Embedded AI · Local-First · Design Engineering</dd>
            </div>
            <div>
              <dt>Leadership</dt>
              <dd>AVP for Academics, ACCESS DLSU</dd>
            </div>
            <div>
              <dt>Scroll Unit</dt>
              <dd className="tabular-num">380nm → 700nm (5 Lenses)</dd>
            </div>
          </dl>
        </div>

        <div className="hero-prism-col" aria-hidden="true">
          <svg viewBox="0 0 360 400" className="hero-prism-svg">
            <defs>
              <linearGradient id="hero-beam-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#161618" stopOpacity="0.15" />
                <stop offset="50%" stopColor="#161618" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#E8A85A" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="hero-dispersion" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#58D5C9" stopOpacity="0.28" />
                <stop offset="50%" stopColor="#9A8CFF" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#E8A85A" stopOpacity="0.34" />
              </linearGradient>
            </defs>

            {/* Incoming raw 380nm signal line */}
            <line x1="180" y1="12" x2="180" y2="132" stroke="url(#hero-beam-grad)" strokeWidth="2" />
            <circle cx="180" cy="132" r="4" fill="#161618" />

            {/* Optical prism silhouette */}
            <polygon
              points="180,96 296,292 64,292"
              fill="url(#hero-dispersion)"
              stroke="#161618"
              strokeWidth="1.6"
            />
            <polygon
              points="180,124 268,274 92,274"
              fill="none"
              stroke="#161618"
              strokeWidth="0.75"
              strokeDasharray="3 5"
              opacity="0.45"
            />

            {/* Five subtle refracted rays exiting downward */}
            <line x1="180" y1="210" x2="112" y2="378" stroke="#536895" strokeWidth="1.2" opacity="0.65" />
            <line x1="180" y1="210" x2="146" y2="384" stroke="#58D5C9" strokeWidth="1.4" opacity="0.7" />
            <line x1="180" y1="210" x2="180" y2="388" stroke="#7E6EE6" strokeWidth="1.5" opacity="0.75" />
            <line x1="180" y1="210" x2="214" y2="384" stroke="#D98A4E" strokeWidth="1.5" opacity="0.8" />
            <line x1="180" y1="210" x2="248" y2="378" stroke="#E8A85A" strokeWidth="1.4" opacity="0.85" />

            <text x="180" y="346" textAnchor="middle" fill="#161618" fontSize="10" letterSpacing="2.4" opacity="0.65">
              SCROLL TO REFRACT
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
