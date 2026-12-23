import type { OpticalStageId } from '../data/storyBeats';

interface OpticalStageSVGProps {
  stage: OpticalStageId;
  wavelength: string;
  caption: string;
  compact?: boolean;
}

export function OpticalStageSVG({ stage, wavelength, caption, compact = false }: OpticalStageSVGProps) {
  return (
    <figure className={`optical-stage-frame ${compact ? 'is-compact' : ''} stage-${stage}`}>
      <div className="optical-stage-meta" aria-hidden="true">
        <span className="optical-meta-dot" />
        <span className="tabular-num">{wavelength}</span>
        <span className="optical-meta-sep">/</span>
        <span>OPTICAL BENCH</span>
      </div>

      <svg
        viewBox="0 0 420 340"
        className="optical-stage-svg"
        role="img"
        aria-label={caption}
      >
        <defs>
          <radialGradient id={`glow-${stage}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="65%" stopColor="currentColor" stopOpacity="0.06" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="glass-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#a7d7ff" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        {/* Subtle calibrated drafting crosshair */}
        <g className="svg-reticle" opacity="0.22" stroke="currentColor" strokeWidth="0.75" fill="none">
          <line x1="210" y1="16" x2="210" y2="324" strokeDasharray="3 5" />
          <line x1="28" y1="170" x2="392" y2="170" strokeDasharray="3 5" />
          <circle cx="210" cy="170" r="128" strokeDasharray="2 6" />
        </g>

        <circle cx="210" cy="170" r="142" fill={`url(#glow-${stage})`} />

        {stage === 'pcb' && (
          <g className="svg-layer-enter" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* 4-Layer PCB stack outline */}
            <rect x="92" y="72" width="236" height="196" rx="14" strokeWidth="1.5" opacity="0.85" />
            <rect x="102" y="82" width="216" height="176" rx="9" strokeWidth="0.8" strokeDasharray="4 4" opacity="0.4" />
            {/* PIC16F877A IC body */}
            <rect x="164" y="122" width="92" height="96" rx="6" strokeWidth="1.8" fill="currentColor" fillOpacity="0.09" />
            <circle cx="178" cy="136" r="3.5" fill="currentColor" />
            {/* Copper traces radiating cleanly to pads */}
            <path d="M164 140 H126 L114 128 H92" strokeWidth="1.6" />
            <path d="M164 160 H120" strokeWidth="1.6" />
            <path d="M164 180 H126 L114 192 H92" strokeWidth="1.6" />
            <path d="M164 200 H134 L120 218" strokeWidth="1.6" />
            <path d="M256 140 H294 L306 128 H328" strokeWidth="1.6" />
            <path d="M256 160 H300" strokeWidth="1.6" />
            <path d="M256 180 H294 L306 192 H328" strokeWidth="1.6" />
            <path d="M256 200 H286 L300 218" strokeWidth="1.6" />
            {/* 20MHz Crystal oscillator */}
            <rect x="182" y="242" width="56" height="14" rx="7" strokeWidth="1.4" />
            <line x1="196" y1="218" x2="196" y2="242" strokeWidth="1.3" />
            <line x1="224" y1="218" x2="224" y2="242" strokeWidth="1.3" />
            {/* Pads */}
            <circle cx="120" cy="160" r="3.5" fill="currentColor" />
            <circle cx="300" cy="160" r="3.5" fill="currentColor" />
            <circle cx="120" cy="218" r="3.5" fill="currentColor" />
            <circle cx="300" cy="218" r="3.5" fill="currentColor" />
            <text x="210" y="174" textAnchor="middle" fill="currentColor" stroke="none" fontSize="11" letterSpacing="1.8" fontWeight="600">
              PIC16F877A
            </text>
            <text x="210" y="190" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9" opacity="0.7" letterSpacing="1.2">
              4-LAYER · 20MHZ
            </text>
          </g>
        )}

        {stage === 'sap1' && (
          <g className="svg-layer-enter" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Central 8-bit W-Bus spine */}
            <rect x="196" y="48" width="28" height="244" rx="6" strokeWidth="1.8" fill="currentColor" fillOpacity="0.1" />
            <text x="210" y="174" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9.5" letterSpacing="2" transform="rotate(-90 210 174)">
              8-BIT W-BUS
            </text>
            {/* Left registers: PC, MAR, RAM */}
            <rect x="64" y="64" width="96" height="44" rx="7" strokeWidth="1.4" />
            <text x="112" y="90" textAnchor="middle" fill="currentColor" stroke="none" fontSize="10.5" letterSpacing="1">PC · T1</text>
            <line x1="160" y1="86" x2="196" y2="86" strokeWidth="1.8" />

            <rect x="64" y="148" width="96" height="44" rx="7" strokeWidth="1.4" />
            <text x="112" y="174" textAnchor="middle" fill="currentColor" stroke="none" fontSize="10.5" letterSpacing="1">MAR / RAM</text>
            <line x1="160" y1="170" x2="196" y2="170" strokeWidth="1.8" />

            <rect x="64" y="232" width="96" height="44" rx="7" strokeWidth="1.4" />
            <text x="112" y="258" textAnchor="middle" fill="currentColor" stroke="none" fontSize="10.5" letterSpacing="1">CON 12-BIT</text>
            <line x1="160" y1="254" x2="196" y2="254" strokeWidth="1.4" strokeDasharray="4 3" />

            {/* Right registers: ACC, ALU, OUT */}
            <rect x="260" y="64" width="96" height="44" rx="7" strokeWidth="1.4" fill="currentColor" fillOpacity="0.08" />
            <text x="308" y="90" textAnchor="middle" fill="currentColor" stroke="none" fontSize="10.5" letterSpacing="1">ACCUMULATOR</text>
            <line x1="224" y1="86" x2="260" y2="86" strokeWidth="1.8" />

            <rect x="260" y="148" width="96" height="44" rx="7" strokeWidth="1.8" fill="currentColor" fillOpacity="0.14" />
            <text x="308" y="174" textAnchor="middle" fill="currentColor" stroke="none" fontSize="10.5" letterSpacing="1">ALU ADD/SUB</text>
            <line x1="224" y1="170" x2="260" y2="170" strokeWidth="1.8" />

            <rect x="260" y="232" width="96" height="44" rx="7" strokeWidth="1.4" />
            <text x="308" y="258" textAnchor="middle" fill="currentColor" stroke="none" fontSize="10.5" letterSpacing="1">T1 → T6 SYNC</text>
            <line x1="224" y1="254" x2="260" y2="254" strokeWidth="1.8" />
          </g>
        )}

        {stage === 'fsl' && (
          <g className="svg-layer-enter" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Vision landmark skeleton + IMU waveform fusion */}
            <path d="M52 246 Q94 202 126 238 T194 218" strokeWidth="1.6" opacity="0.78" />
            <path d="M52 260 Q98 228 132 256 T194 242" strokeWidth="1.1" strokeDasharray="3 3" opacity="0.5" />
            <text x="54" y="284" fill="currentColor" stroke="none" fontSize="9.5" letterSpacing="1.3" opacity="0.8">
              ESP32 6-DOF IMU
            </text>

            {/* Stylized hand landmark constellation */}
            <circle cx="242" cy="212" r="24" strokeWidth="1.4" opacity="0.45" />
            <path d="M242 212 L214 148 L206 112" strokeWidth="1.7" />
            <path d="M242 212 L236 134 L234 94" strokeWidth="1.7" />
            <path d="M242 212 L262 138 L266 100" strokeWidth="1.7" />
            <path d="M242 212 L286 156 L298 124" strokeWidth="1.7" />
            <path d="M242 212 L198 186 L180 166" strokeWidth="1.7" />
            {[
              [242, 212],
              [214, 148],
              [206, 112],
              [236, 134],
              [234, 94],
              [262, 138],
              [266, 100],
              [286, 156],
              [298, 124],
              [198, 186],
              [180, 166],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r={idx === 0 ? 5.5 : 3.6} fill="currentColor" />
            ))}
            <text x="242" y="284" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9.5" letterSpacing="1.4">
              CNN-LSTM · GLOSS → TEXT
            </text>
          </g>
        )}

        {stage === 'irby' && (
          <g className="svg-layer-enter" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Crossed-out cloud (offline freedom) */}
            <path d="M180 74 a16 16 0 0 1 30 -6 a14 14 0 0 1 26 8 a10 10 0 0 1 -2 20 h-52 a11 11 0 0 1 -2 -22 z" strokeWidth="1.2" opacity="0.35" />
            <line x1="176" y1="62" x2="244" y2="98" strokeWidth="1.4" opacity="0.55" />

            {/* 52-tooth inspired odontogram arch + peer LAN mesh */}
            <path d="M126 218 C126 132, 294 132, 294 218" strokeWidth="1.8" />
            <path d="M148 218 C148 156, 272 156, 272 218" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.65" />
            {Array.from({ length: 11 }).map((_, idx) => {
              const angle = Math.PI + (idx / 10) * Math.PI;
              const x = 210 + Math.cos(angle) * 84;
              const y = 214 + Math.sin(angle) * 70;
              return <rect key={idx} x={x - 5} y={y - 5} width="10" height="10" rx="2.5" strokeWidth="1.3" fill="currentColor" fillOpacity={idx % 3 === 0 ? '0.28' : '0.08'} />;
            })}

            {/* Direct LAN link bar */}
            <rect x="86" y="242" width="76" height="32" rx="6" strokeWidth="1.5" />
            <text x="124" y="262" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9.5" letterSpacing="1">WINDOWS</text>
            <rect x="258" y="242" width="76" height="32" rx="6" strokeWidth="1.5" />
            <text x="296" y="262" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9.5" letterSpacing="1">ANDROID</text>
            <line x1="162" y1="258" x2="258" y2="258" strokeWidth="1.8" strokeDasharray="5 4" />
            <circle cx="210" cy="258" r="4.5" fill="currentColor" />
            <text x="210" y="298" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9.5" letterSpacing="1.6" opacity="0.8">
              LOCAL-FIRST LAN SYNC
            </text>
          </g>
        )}

        {stage === 'edge' && (
          <g className="svg-layer-enter" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Isometric edge grid + concentric low-latency perimeter */}
            <polygon points="210,74 344,148 210,222 76,148" strokeWidth="1.5" fill="currentColor" fillOpacity="0.06" />
            <polygon points="210,104 298,148 210,192 122,148" strokeWidth="1.3" strokeDasharray="4 4" />
            <polygon points="210,126 254,148 210,170 166,148" strokeWidth="1.8" fill="currentColor" fillOpacity="0.18" />
            {/* Edge tower nodes */}
            <line x1="210" y1="148" x2="210" y2="96" strokeWidth="2.2" />
            <circle cx="210" cy="92" r="6" fill="currentColor" />
            <circle cx="142" cy="148" r="4" fill="currentColor" />
            <circle cx="278" cy="148" r="4" fill="currentColor" />
            <circle cx="210" cy="192" r="4" fill="currentColor" />
            <line x1="210" y1="92" x2="142" y2="148" strokeWidth="1.1" opacity="0.6" />
            <line x1="210" y1="92" x2="278" y2="148" strokeWidth="1.1" opacity="0.6" />
            <text x="210" y="268" textAnchor="middle" fill="currentColor" stroke="none" fontSize="10" letterSpacing="1.8">
              EDGE AI · LOW-LATENCY PERIMETER
            </text>
          </g>
        )}

        {stage === 'collecto' && (
          <g className="svg-layer-enter" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Liquid Glass prism lens frame */}
            <rect x="86" y="76" width="248" height="184" rx="28" strokeWidth="1.6" fill="url(#glass-sheen)" />
            <rect x="96" y="86" width="228" height="164" rx="22" strokeWidth="0.7" opacity="0.45" />
            {/* Audio state-machine bars inside glass */}
            {[28, 54, 84, 62, 98, 72, 46, 88, 60, 38, 68, 44].map((h, i) => (
              <rect
                key={i}
                x={124 + i * 15}
                y={168 - h / 2}
                width="7"
                height={h}
                rx="3.5"
                fill="currentColor"
                fillOpacity={0.35 + (i % 3) * 0.22}
                stroke="none"
              />
            ))}
            <text x="210" y="236" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9.5" letterSpacing="1.6">
              AES-256-GCM · LIQUID GLASS AGSL
            </text>
          </g>
        )}

        {stage === 'lumina' && (
          <g className="svg-layer-enter" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Museum typographic ratio & spring curve */}
            <rect x="88" y="68" width="244" height="196" rx="14" strokeWidth="1.4" fill="url(#glass-sheen)" />
            <line x1="88" y1="126" x2="332" y2="126" strokeWidth="0.8" opacity="0.45" />
            <line x1="186" y1="68" x2="186" y2="264" strokeWidth="0.8" opacity="0.45" />
            <text x="110" y="108" fill="currentColor" stroke="none" fontSize="28" fontFamily="Instrument Serif, Georgia, serif">
              Aa
            </text>
            {/* Damped spring trajectory */}
            <path
              d="M112 224 C146 132, 168 232, 206 170 C236 122, 258 194, 308 172"
              strokeWidth="2"
            />
            <circle cx="308" cy="172" r="4.5" fill="currentColor" />
            <text x="256" y="104" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9.5" letterSpacing="1.4">
              SPRING · HAIRLINE
            </text>
          </g>
        )}

        {stage === 'stanza' && (
          <g className="svg-layer-enter" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Folio pages + warm ink aperture */}
            <rect x="108" y="64" width="102" height="192" rx="6" strokeWidth="1.4" fill="currentColor" fillOpacity="0.06" />
            <rect x="210" y="64" width="102" height="192" rx="6" strokeWidth="1.4" fill="currentColor" fillOpacity="0.11" />
            <line x1="128" y1="108" x2="190" y2="108" strokeWidth="1.5" opacity="0.7" />
            <line x1="128" y1="128" x2="182" y2="128" strokeWidth="1.5" opacity="0.55" />
            <line x1="128" y1="148" x2="174" y2="148" strokeWidth="1.5" opacity="0.4" />
            <circle cx="261" cy="156" r="32" strokeWidth="1.6" />
            <path d="M242 156 Q261 132 280 156 T242 156" strokeWidth="1.3" opacity="0.7" />
            <text x="210" y="286" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9.5" letterSpacing="1.8">
              FOLIO · BRUSH INK REVEAL
            </text>
          </g>
        )}

        {stage === 'uglyfood' && (
          <g className="svg-layer-enter" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Golden harvest arc from farm node to kitchen node */}
            <path d="M98 220 C140 94, 280 94, 322 220" strokeWidth="2" />
            <path d="M126 220 C162 128, 258 128, 294 220" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.6" />
            <circle cx="98" cy="220" r="14" strokeWidth="1.6" fill="currentColor" fillOpacity="0.14" />
            <circle cx="210" cy="126" r="22" strokeWidth="1.8" fill="url(#glass-sheen)" />
            <circle cx="322" cy="220" r="14" strokeWidth="1.6" fill="currentColor" fillOpacity="0.14" />
            <text x="210" y="130" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9.5" letterSpacing="1">AI</text>
            <text x="98" y="256" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9" letterSpacing="1.2">FARM</text>
            <text x="322" y="256" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9" letterSpacing="1.2">TABLE</text>
          </g>
        )}

        {stage === 'access' && (
          <g className="svg-layer-enter" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Radiant prism halo opening outward */}
            <polygon points="210,74 306,238 114,238" strokeWidth="1.8" fill="currentColor" fillOpacity="0.08" />
            <circle cx="210" cy="182" r="28" strokeWidth="1.4" />
            <circle cx="210" cy="182" r="64" strokeWidth="0.9" strokeDasharray="3 6" opacity="0.55" />
            <line x1="210" y1="74" x2="210" y2="34" strokeWidth="1.3" opacity="0.65" />
            <line x1="306" y1="238" x2="346" y2="262" strokeWidth="1.3" opacity="0.65" />
            <line x1="114" y1="238" x2="74" y2="262" strokeWidth="1.3" opacity="0.65" />
          </g>
        )}
      </svg>

      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
