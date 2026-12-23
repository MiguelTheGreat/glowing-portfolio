import { PROFILE } from '../data/portfolio';

interface MobileDesktopGateProps {
  onOpenResume: () => void;
}

export function MobileDesktopGate({ onOpenResume }: MobileDesktopGateProps) {
  return (
    <div className="mobile-pc-gate" role="region" aria-label="Desktop experience notice">
      <div className="mobile-gate-inner">
        <p className="mobile-gate-kicker">
          <span>{PROFILE.fullName}</span>
          <span aria-hidden="true">·</span>
          <span>2.5D Interactive Portfolio</span>
        </p>

        <h1 className="mobile-gate-title">
          Open on <em>PC</em> to run the blackout.
        </h1>

        <p className="mobile-gate-copy">
          This 2.5D Three.js anime experience—with shifting camera angles, real-time hip-lantern lighting, and
          clickable 3D city signage—is crafted specifically for desktop screens.
        </p>

        <div className="mobile-gate-actions">
          <button type="button" className="btn-lantern" onClick={onOpenResume}>
            View ATS Resume
          </button>
          <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="btn-whisper">
            GitHub ↗
          </a>
          <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="btn-whisper">
            LinkedIn ↗
          </a>
          <a href={`mailto:${PROFILE.email}`} className="btn-whisper">
            Email
          </a>
        </div>
      </div>
    </div>
  );
}
