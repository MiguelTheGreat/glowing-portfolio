export type OpticalStageId =
  | 'pcb'
  | 'sap1'
  | 'fsl'
  | 'irby'
  | 'edge'
  | 'collecto'
  | 'lumina'
  | 'stanza'
  | 'uglyfood'
  | 'access';

export interface StoryStep {
  id: string;
  stage: OpticalStageId;
  wavelength: string;
  frequencyHz: number;
  label: string;
  heading: string;
  prose: string;
  evidence: string;
  projectId?: string;
  diagramCaption: string;
}

export interface ChapterNavItem {
  id: string;
  wavelength: string;
  title: string;
  theme: 'light' | 'dusk' | 'dark' | 'warm' | 'dawn';
}

export const CHAPTERS: ChapterNavItem[] = [
  { id: 'beat-hook', wavelength: '380nm', title: 'Raw Signal', theme: 'light' },
  { id: 'lens-silicon', wavelength: '420nm', title: 'Lens I · Silicon', theme: 'dusk' },
  { id: 'lens-sovereignty', wavelength: '510nm', title: 'Lens II · Sovereignty', theme: 'dark' },
  { id: 'lens-materiality', wavelength: '560nm', title: 'Lens III · Materiality', theme: 'dark' },
  { id: 'lens-warmth', wavelength: '610nm', title: 'Lens IV · Warmth', theme: 'warm' },
  { id: 'lens-insight', wavelength: '660nm', title: 'Lens V · Passing the Light', theme: 'dawn' },
  { id: 'open-studio', wavelength: '700nm', title: 'Open Studio', theme: 'light' },
];

export const LENS_ONE_STEPS: StoryStep[] = [
  {
    id: 'step-pcb',
    stage: 'pcb',
    wavelength: '420nm',
    frequencyHz: 329.63, // E4
    label: '01 · Copper & Plane',
    heading: 'First, give the signal a quiet floor.',
    prose:
      'Before software can feel effortless, the hardware underneath has to be honest. In KiCad, I routed a 4-layer PIC16F877A development board with dedicated internal power and ground planes—taming noise around a 20MHz crystal oscillator so every pulse arrives intact.',
    evidence: '4-layer PCB · 5V regulation · ICSP · Complete DRC verification',
    projectId: 'pic16f877a-dev-board',
    diagramCaption: 'Schematic view of 4-layer copper traces converging on the PIC16F877A core.',
  },
  {
    id: 'step-sap1',
    stage: 'sap1',
    wavelength: '445nm',
    frequencyHz: 392.0, // G4
    label: '02 · Clock & Bus',
    heading: 'Watch a single byte earn its meaning.',
    prose:
      'Eight bits moving across a W-bus look abstract on paper until you watch all six T-states breathe. I built Bit by Bit, a cycle-accurate SAP-1 computer simulator exposing live 12-bit control words so fellow CpE students can see architecture think.',
    evidence: 'Cycle-accurate 8-bit W-bus · 6 T-states · Live 12-bit CON word',
    projectId: 'sap1-computer-simulator',
    diagramCaption: '8-bit W-bus diagram illuminating Program Counter, MAR, RAM, Accumulator, and ALU.',
  },
  {
    id: 'step-fsl',
    stage: 'fsl',
    wavelength: '470nm',
    frequencyHz: 440.0, // A4
    label: '03 · Motion & Meaning',
    heading: 'When silicon learns to read a human hand.',
    prose:
      'For my ongoing DLSU thesis, raw ESP32 6-DOF inertial telemetry meets live mobile camera vision. A hybrid PyTorch CNN-LSTM fuses both streams in real time, turning Filipino Sign Language gestures into structured natural language.',
    evidence: 'Android + ESP32 6-DOF IMU · MediaPipe + OpenCV · PyTorch CNN-LSTM',
    projectId: 'fsl-sign-recognition',
    diagramCaption: 'Dual inertial waveform and hand landmark vector converging into a unified gesture node.',
  },
];

export const LENS_TWO_STEPS: StoryStep[] = [
  {
    id: 'step-irby',
    stage: 'irby',
    wavelength: '510nm',
    frequencyHz: 493.88, // B4
    label: '04 · Local-First Resilience',
    heading: 'A clinic cannot wait for the cloud to come back.',
    prose:
      'Software breaks trust the moment an internet outage freezes a real room. IRBY Dental Ledger runs local-first across Windows and Android—pairing a 52-tooth PDA Odontogram, OCR scanning, and financial ledger with direct LAN clinic sync.',
    evidence: '52-tooth PDA Odontogram · Windows + Android · Offline LAN Sync',
    projectId: 'irby-dental-ledger',
    diagramCaption: 'Disconnected cloud icon fading while encrypted peer-to-peer LAN nodes lock onto a dental arch ring.',
  },
  {
    id: 'step-edge',
    stage: 'edge',
    wavelength: '535nm',
    frequencyHz: 523.25, // C5
    label: '05 · Edge Autonomy',
    heading: 'Keep intelligence close to where life happens.',
    prose:
      'Edge of Survival translates Edge Computing and Edge AI into a 2.5D angled-camera browser game—making latency, local inference, and real-time procedural audio something you experience with your hands rather than memorize from slides.',
    evidence: 'React 19 + Three.js 2.5D · Procedural Web Audio · Classroom Socket.io',
    projectId: 'edge-of-survival',
    diagramCaption: 'Isometric edge perimeter radar keeping compute rings tight around local nodes.',
  },
];

export const LENS_THREE_STEPS: StoryStep[] = [
  {
    id: 'step-collecto',
    stage: 'collecto',
    wavelength: '560nm',
    frequencyHz: 587.33, // D5
    label: '06 · Living Glass & State',
    heading: 'Strict state machines wrapped in calm glass.',
    prose:
      'Collecto tracks every song across Android and Windows PC without root or cloud surveillance. Beneath its Liquid Glass AGSL surfaces sits a wall-clock Play-Session State Machine with ad filtering, OEM self-healing recovery, Room SQLite migrations, and AES-256-GCM LAN sync.',
    evidence: 'Kotlin + Compose + AGSL · Rust + Tauri v2 · AES-256-GCM LAN Sync',
    projectId: 'collecto',
    diagramCaption: 'Frosted Liquid Glass optical prism refracting a live audio waveform and encrypted packet ring.',
  },
  {
    id: 'step-lumina',
    stage: 'lumina',
    wavelength: '580nm',
    frequencyHz: 659.25, // E5
    label: '07 · Calibrated Craft',
    heading: 'Design systems should age like museum prints.',
    prose:
      'With Lumina Design System, I distilled editorial typography, hairline spacing, and spring choreography into a zero-dependency CSS/JS library and AI-agent-ready blueprint—so polish becomes repeatable infrastructure, not a one-off accident.',
    evidence: 'Zero-dependency CSS/JS · Spring Animation Lab · Agent-ready Blueprint',
    projectId: 'lumina-design-system',
    diagramCaption: 'Golden-ratio hairline grid and calibrated spring velocity curves inside a luminous glass frame.',
  },
];

export const LENS_FOUR_SPREADS: StoryStep[] = [
  {
    id: 'step-stanza',
    stage: 'stanza',
    wavelength: '610nm',
    frequencyHz: 698.46, // F5
    label: '08 · Acoustic Literature',
    heading: 'Stanza. — Poetry you can brush awake.',
    prose:
      'Built as an interactive digital poetry house for "Cut on the Life of a Weeping Man", Stanza. replaces infinite feeds with a 3D folio shelf, brush-based ink reveals, shareable verse cards, and subtle Web Audio paper rustles.',
    evidence: 'Live Exhibition · Brush Ink Reveal · Web Audio Paper Acoustics',
    projectId: 'stanza',
    diagramCaption: 'Warm amber folio aperture unveiling layered verse lines.',
  },
  {
    id: 'step-uglyfood',
    stage: 'uglyfood',
    wavelength: '630nm',
    frequencyHz: 783.99, // G5
    label: '09 · Harvest & Access',
    heading: 'UglyFood AI — Dignity for rescued harvests.',
    prose:
      'Connecting smallholder farmers with households and commercial kitchens, UglyFood AI pairs an AI produce grader with tactile Liquid Glass and spring physics—turning agricultural surplus into a joyful, high-trust marketplace.',
    evidence: 'Live Prototype · B2C/B2B Rescued Harvest · AI Produce Grader',
    projectId: 'uglyfood-ai',
    diagramCaption: 'Golden optical arc bridging farm harvest nodes to kitchen tables.',
  },
];
