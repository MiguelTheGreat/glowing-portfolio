export type ProjectCategory = 'hardware-ai' | 'local-first' | 'design-web';

export interface Project {
  id: string;
  title: string;
  shortTitle: string;
  status: string;
  category: ProjectCategory;
  categoryLabel: string;
  wavelength: string;
  lens: string;
  oneLiner: string;
  overview: string;
  highlights: string[];
  stack: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export interface ExperienceItem {
  organization: string;
  role: string;
  period: string;
  bullets: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const PROFILE = {
  wordmark: 'Andrei Abad',
  fullName: 'Miguel Andrei B. Abad',
  roleLine: 'Computer Engineering & Design Engineering',
  location: 'Cavite, Philippines',
  email: 'abadandrei22@gmail.com',
  githubUrl: 'https://github.com/MiguelTheGreat',
  githubHandle: 'github.com/MiguelTheGreat',
  linkedinUrl: 'https://www.linkedin.com/in/miguel-andrei-abad-a8845532a/',
  summary:
    'Computer Engineering undergraduate at De La Salle University – Manila specializing in embedded systems, computer vision, local-first cross-platform software, and tactile design engineering. Experienced in microcontroller hardware integration, sensor telemetry fusion, and building fast, intentional applications that work without cloud lock-in.',
  resumeSummary:
    'Computer Engineering undergraduate at De La Salle University specializing in embedded systems, computer vision, and software development. Experienced in microcontroller hardware integration, sensor telemetry fusion, and building full-stack applications with relational database management. Proven track record of leading academic support initiatives and delivering technical project implementations.',
} as const;

export const EDUCATION = {
  institution: 'De La Salle University — Manila, Philippines',
  degree: 'Bachelor of Science in Computer Engineering',
  period: '2023 – Present',
  honors: "Consistent Dean's Lister",
  coursework: [
    'Embedded Systems',
    'Microprocessor Systems & Architecture',
    'Digital Logic Design',
    'Signal Processing',
    'Operating Systems',
    'Feedback and Control Systems',
    'Machine Learning',
  ],
} as const;

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Programming Languages',
    items: ['C / C++', 'Python', 'Java', 'Kotlin', 'TypeScript', 'JavaScript', 'Rust', 'SQL', 'Verilog', 'MATLAB', 'HTML5 / CSS3'],
  },
  {
    category: 'Frameworks & Libraries',
    items: ['PyTorch', 'OpenCV', 'MediaPipe', 'Keras', 'Android SDK', 'Jetpack Compose', 'Room', 'Tauri v2', 'React', 'Three.js'],
  },
  {
    category: 'Hardware & EDA',
    items: ['KiCad (Schematic & PCB Layout)', 'AutoCAD', 'PIC Microcontrollers', 'Arduino', 'ESP32', '6-DOF IMU Sensors', 'Embedded Integration'],
  },
  {
    category: 'Tools & Platforms',
    items: ['Git & GitHub', 'Android Studio', 'VS Code', 'RESTful APIs', 'RDBMS / SQLite', 'Docker'],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    organization: 'ACCESS DLSU (Association of Computer Engineering Students)',
    role: 'Associate Vice President for Academics',
    period: 'Sept 2026 – Present',
    bullets: [
      'Spearhead academic assistance programs, peer-led technical tutorials, and comprehensive reviewer distribution drives serving undergraduate engineering students.',
      'Conduct secondary quantitative and qualitative research to identify student performance trends and drive strategic academic development initiatives.',
      'Curate and maintain centralized digital learning repositories, optimizing resource discovery for engineering coursework.',
    ],
  },
  {
    organization: 'ACCESS DLSU (Association of Computer Engineering Students)',
    role: 'Junior Officer for Academics',
    period: 'Nov 2025 – Sept 2026',
    bullets: [
      'Authored high-yield academic study guides and technical reference reviewers across foundational computer engineering courses to enhance peer learning outcomes.',
    ],
  },
];

export const ACCESS_INITIATIVES = [
  {
    code: '01',
    title: 'Centralized Learning Repository',
    detail: 'Structured digital archive indexing lecture notes, lab primers, and problem sets by course code.',
  },
  {
    code: '02',
    title: 'Peer-Led Technical Tutorials',
    detail: 'Hands-on review clinics for microprocessor systems, digital logic design, and C/Python fundamentals.',
  },
  {
    code: '03',
    title: 'Academic Performance Research',
    detail: 'Quantitative and qualitative feedback analysis identifying bottleneck courses for targeted interventions.',
  },
  {
    code: '04',
    title: 'Technical Reviewer Publications',
    detail: 'High-yield departmental exam reviewers authored and quality-checked across the undergraduate CpE batch.',
  },
] as const;

export const PROJECTS: Project[] = [
  {
    id: 'pic16f877a-dev-board',
    title: 'PIC16F877A Microcontroller Development Board',
    shortTitle: 'PIC16F877A 4-Layer PCB',
    status: 'Hardware / EDA',
    category: 'hardware-ai',
    categoryLabel: 'Hardware & AI',
    wavelength: '420nm',
    lens: 'Lens I · Silicon',
    oneLiner: 'Custom 4-layer microcontroller breakout board with dedicated power/ground planes and DRC-verified routing.',
    overview:
      'A custom-engineered microcontroller breakout and prototyping board built from schematic capture through multi-layer PCB routing to support embedded systems laboratory applications.',
    highlights: [
      'Designed a custom PIC16F877A breakout board featuring integrated 5V voltage regulation, an external crystal oscillator circuit, and an ICSP programming interface.',
      'Routed a 4-layer printed circuit board (PCB) in KiCad with dedicated power and ground planes, ensuring structural integrity via complete Design Rule Checks (DRC).',
    ],
    stack: ['KiCad', 'Schematic Capture', '4-Layer PCB Layout', 'PIC16F877A', 'Hardware Prototyping', 'DRC'],
  },
  {
    id: 'sap1-computer-simulator',
    title: 'Bit by Bit — Interactive SAP-1 Computer Simulator',
    shortTitle: 'SAP-1 Bus Simulator',
    status: 'Computer Architecture',
    category: 'hardware-ai',
    categoryLabel: 'Hardware & AI',
    wavelength: '445nm',
    lens: 'Lens I · Silicon',
    oneLiner: 'Cycle-accurate 8-bit microprocessor simulator visualizing all six T-states and 12-bit control words.',
    overview:
      'An interactive educational simulator built to demystify low-level microprocessor execution, control signals, and bus-organized computer architecture for undergraduate engineering students.',
    highlights: [
      'Implemented cycle-accurate simulation of the Simple-As-Possible (SAP-1) 8-bit architecture across all six T-states of the fetch-decode-execute cycle.',
      'Visualized real-time data transfers across the 8-bit W-bus between the Program Counter, MAR, 16x8 RAM, Instruction Register, Accumulator, and ALU.',
      'Displayed live 12-bit Controller-Sequencer control words (CON) and binary/hexadecimal register states to reinforce Digital Logic and Microprocessor coursework.',
    ],
    stack: ['JavaScript', 'HTML5', 'CSS3', 'Computer Architecture', 'SAP-1', 'Digital Logic'],
  },
  {
    id: 'fsl-sign-recognition',
    title: 'Real-Time FSL Sign Recognition via Wearable-Vision Fusion',
    shortTitle: 'FSL Wearable-Vision Thesis',
    status: 'Ongoing Thesis',
    category: 'hardware-ai',
    categoryLabel: 'Hardware & AI',
    wavelength: '470nm',
    lens: 'Lens I · Silicon',
    oneLiner: 'Multi-modal Android + ESP32 6-DOF IMU + PyTorch CNN-LSTM pipeline translating Filipino Sign Language in real time.',
    overview:
      'An ongoing Computer Engineering thesis designed to bridge communication gaps for the Filipino Deaf community by fusing wearable inertial sensing with mobile computer vision.',
    highlights: [
      'Architected a native Android application fusing wearable 6-DOF IMU sensor telemetry with real-time camera feeds for multi-modal spatial motion tracking.',
      'Developed and trained a hybrid CNN-LSTM neural network in PyTorch to classify dynamic gestures using synchronized spatio-temporal datasets.',
      'Engineered an end-to-end gloss-to-text post-processing pipeline to translate model predictions into structured, natural language output.',
    ],
    stack: ['Python', 'PyTorch', 'Android SDK', 'OpenCV', 'MediaPipe', 'ESP32', '6-DOF IMU', 'CNN-LSTM'],
    githubUrl: 'https://github.com/MiguelTheGreat/thesis-personal-use',
  },
  {
    id: 'irby-dental-ledger',
    title: 'IRBY Dental Ledger',
    shortTitle: 'IRBY Dental Ledger',
    status: 'Local-First System',
    category: 'local-first',
    categoryLabel: 'Local-First Systems',
    wavelength: '510nm',
    lens: 'Lens II · Sovereignty',
    oneLiner: 'Multi-device offline clinic charting & financial ledger with a 52-tooth PDA Odontogram, OCR, and LAN sync.',
    overview:
      'A local-first, multi-device dental clinic charting and financial ledger built for Windows and Android so clinical operations stay fast and resilient without cloud dependency.',
    highlights: [
      'Engineered an interactive 52-tooth PDA Odontogram and photo dental chart synced across clinic workstations and Android devices over LAN.',
      'Integrated OCR scanning and financial ledger workflows designed for zero-downtime offline clinic environments.',
    ],
    stack: ['JavaScript', 'Python', 'C#', 'Java', 'Docker', 'LAN Sync'],
    githubUrl: 'https://github.com/MiguelTheGreat/IRBY-Dental-Ledger',
  },
  {
    id: 'edge-of-survival',
    title: 'Edge of Survival',
    shortTitle: 'Edge of Survival',
    status: 'Interactive 2.5D Game',
    category: 'local-first',
    categoryLabel: 'Local-First Systems',
    wavelength: '535nm',
    lens: 'Lens II · Sovereignty',
    oneLiner: '2.5D angled-camera browser game demonstrating Edge Computing & Edge AI with procedural Web Audio.',
    overview:
      'An interactive 2.5D browser game exploring Edge Computing and Edge AI latency trade-offs, paired with procedural Web Audio synthesis and an optional real-time classroom leaderboard.',
    highlights: [
      'Built an angled-camera Three.js 2.5D simulation turning abstract edge-node latency and local inference into tactile play.',
      'Synthesized procedural Web Audio sound effects in-browser alongside optional Socket.io classroom telemetry.',
    ],
    stack: ['TypeScript', 'React 19', 'Three.js', 'Vite', 'Socket.io', 'Prisma'],
    githubUrl: 'https://github.com/MiguelTheGreat/edge-of-survival',
  },
  {
    id: 'collecto',
    title: 'Collecto — Local-First Music Tracker',
    shortTitle: 'Collecto',
    status: 'Android + Windows PC',
    category: 'local-first',
    categoryLabel: 'Local-First Systems',
    wavelength: '560nm',
    lens: 'Lens III · Materiality',
    oneLiner: 'Rootless Android & Rust/Tauri PC music tracker with AES-256-GCM LAN sync, state-machine accuracy, and Liquid Glass UI.',
    overview:
      'A local-first cross-platform music tracker spanning Android (Kotlin / Jetpack Compose + AGSL) and Windows PC (Rust / Tauri v2) built for private, millisecond-accurate listening history.',
    highlights: [
      'Architected a local-first Android app using NotificationListenerService and MediaSessionManager to track real-time playback without root.',
      'Engineered a wall-clock Play-Session State Machine with debouncing, loop detection, ad filtering, and self-healing OEM background recovery.',
      'Built a Room SQLite database with schema migrations, Last.fm/Spotify history importers, Jetpack Glance widgets, Jetpack Compose analytics, and encrypted AES-256-GCM LAN sync.',
    ],
    stack: ['Kotlin', 'Jetpack Compose', 'AGSL', 'Room (SQLite)', 'Coroutines/Flow', 'Glance', 'WorkManager', 'Rust', 'Tauri v2'],
    githubUrl: 'https://github.com/MiguelTheGreat/accurate-music-tracker-android',
  },
  {
    id: 'lumina-design-system',
    title: 'Lumina Design System',
    shortTitle: 'Lumina Design System',
    status: 'Design Engineering',
    category: 'design-web',
    categoryLabel: 'Design & Web',
    wavelength: '580nm',
    lens: 'Lens III · Materiality',
    oneLiner: 'Museum-editorial design language, interactive animation lab, and zero-dependency component library.',
    overview:
      'The Lumina / Stanza Museum Design Language — an interactive design system, spring-motion lab, and AI-agent-ready blueprint for calm, tactile editorial interfaces.',
    highlights: [
      'Codified editorial typography scales, hairline geometry, card surfaces, and motion curves into a zero-dependency CSS/JS library.',
      'Structured as an interactive lab and machine-readable blueprint so both humans and coding agents can apply the system consistently.',
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Design Systems', 'Motion Lab'],
    githubUrl: 'https://github.com/MiguelTheGreat/lumina-design-system',
  },
  {
    id: 'stanza',
    title: 'Stanza. — Digital Poetry House',
    shortTitle: 'Stanza.',
    status: 'Live Exhibition',
    category: 'design-web',
    categoryLabel: 'Design & Web',
    wavelength: '610nm',
    lens: 'Lens IV · Warmth',
    oneLiner: 'Interactive poetry exhibition gallery with a 3D folio shelf, brush-based ink reveal, and Web Audio paper rustles.',
    overview:
      'An interactive digital poetry house and exhibition gallery for "Cut on the Life of a Weeping Man", treating literary reading as a tactile physical space rather than a sterile feed.',
    highlights: [
      'Crafted a scroll-driven reader, brush-based ink reveal interaction, 3D vinyl/folio shelf, and shareable verse cards.',
      'Layered subtle procedural Web Audio paper rustles to give digital reading a physical acoustic signature.',
    ],
    stack: ['JavaScript', 'Node.js', 'Express', 'SQLite', 'Web Audio API'],
    githubUrl: 'https://github.com/MiguelTheGreat/stanza-poetry-gallery',
    liveUrl: 'https://miguelthegreat.github.io/stanza-poetry-gallery/',
  },
  {
    id: 'uglyfood-ai',
    title: 'UglyFood AI',
    shortTitle: 'UglyFood AI',
    status: 'Live Prototype',
    category: 'design-web',
    categoryLabel: 'Design & Web',
    wavelength: '630nm',
    lens: 'Lens IV · Warmth',
    oneLiner: 'Rescued harvest B2C/B2B marketplace & AI produce grader connecting smallholder farmers with households and kitchens.',
    overview:
      'A rescued-harvest marketplace and AI produce grading experience designed with Liquid Glass surfaces and responsive spring physics to reduce agricultural food waste.',
    highlights: [
      'Connected smallholder farmer surplus directly to households and commercial kitchens through an accessible grading workflow.',
      'Engineered tactile Liquid Glass UI surfaces and fluid micro-interactions across web and mobile viewports.',
    ],
    stack: ['JavaScript', 'HTML5', 'CSS3', 'Liquid Glass UI', 'Spring Physics'],
    githubUrl: 'https://github.com/MiguelTheGreat/uglyfood-web-mobile',
    liveUrl: 'https://miguelthegreat.github.io/uglyfood-web-mobile/',
  },
];
