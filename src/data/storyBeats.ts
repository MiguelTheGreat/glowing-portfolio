export interface RouteMilestone {
  id: string;
  zoneId: string;
  zoneLabel: string;
  signKind: 'overpass' | 'alley' | 'platform' | 'bridge' | 'hilltop';
  worldX: number;
  title: string;
  subtitle: string;
  detailLine: string;
  projectIds: string[];
  isClimax?: boolean;
}

export interface ChapterNavItem {
  id: string;
  label: string;
  zone: string;
  progress: number;
}

export const ROUTE_LENGTH = 152;

export const CHAPTERS: ChapterNavItem[] = [
  { id: 'zone-overpass', label: '01 · Dusk Overpass', zone: 'DLSU CpE · PCB & SAP-1', progress: 0.02 },
  { id: 'zone-alley', label: '02 · Rainy Alley', zone: 'FSL Wearable-Vision Thesis', progress: 0.25 },
  { id: 'zone-platform', label: '03 · Flooded Platform', zone: 'Collecto & IRBY Local-First', progress: 0.48 },
  { id: 'zone-bridge', label: '04 · Bridge Downpour', zone: 'Stanza · Lumina · UglyFood', progress: 0.71 },
  { id: 'zone-hilltop', label: '05 · Sunrise Hilltop', zone: 'ACCESS DLSU & Resume', progress: 0.94 },
];

export const ROUTE_MILESTONES: RouteMilestone[] = [
  {
    id: 'milestone-overpass',
    zoneId: 'zone-overpass',
    zoneLabel: 'ZONE 01 · ELEVATED DUSK OVERPASS',
    signKind: 'overpass',
    worldX: 14,
    title: 'DLSU–MANILA · BS CpE',
    subtitle: 'PIC16F877A 4-LAYER PCB · SAP-1 BUS SIMULATOR',
    detailLine: "Consistent Dean's Lister — copper planes, 8-bit W-bus T-states, and embedded foundations.",
    projectIds: ['pic16f877a-dev-board', 'sap1-computer-simulator'],
  },
  {
    id: 'milestone-alley',
    zoneId: 'zone-alley',
    zoneLabel: 'ZONE 02 · WET NEON-DEAD ALLEYWAY',
    signKind: 'alley',
    worldX: 46,
    title: 'FSL SIGN RECOGNITION',
    subtitle: 'ESP32 6-DOF IMU · PYTORCH CNN-LSTM · ANDROID',
    detailLine: 'Ongoing thesis fusing wearable inertial telemetry with mobile vision to translate Filipino Sign Language.',
    projectIds: ['fsl-sign-recognition'],
  },
  {
    id: 'milestone-platform',
    zoneId: 'zone-platform',
    zoneLabel: 'ZONE 03 · FLOODED TRAIN PLATFORM',
    signKind: 'platform',
    worldX: 78,
    title: 'COLLECTO · IRBY LEDGER',
    subtitle: 'LOCAL-FIRST ANDROID / RUST TAURI · AES-256-GCM LAN',
    detailLine: 'Rootless playback state machine with Liquid Glass AGSL + offline multi-device clinic odontogram.',
    projectIds: ['collecto', 'irby-dental-ledger'],
  },
  {
    id: 'milestone-bridge',
    zoneId: 'zone-bridge',
    zoneLabel: 'ZONE 04 · STEEL BRIDGE DOWNPOUR',
    signKind: 'bridge',
    worldX: 112,
    title: 'STANZA · LUMINA · UGLYFOOD',
    subtitle: 'DESIGN ENGINEERING · EDGE OF SURVIVAL · MOTION CRAFT',
    detailLine: 'Refusing to let craft go dark — interactive poetry houses, museum design systems, and rescued-harvest AI.',
    projectIds: ['stanza', 'lumina-design-system', 'uglyfood-ai', 'edge-of-survival'],
    isClimax: true,
  },
  {
    id: 'milestone-hilltop',
    zoneId: 'zone-hilltop',
    zoneLabel: 'ZONE 05 · SUNRISE HILLTOP',
    signKind: 'hilltop',
    worldX: 142,
    title: 'ACCESS DLSU · AVP ACADEMICS',
    subtitle: 'CENTRALIZED REPOSITORIES · PEER TUTORIALS · RESEARCH',
    detailLine: 'Delivering light to the next batch of Computer Engineering students — full archive & ATS resume unlocked below.',
    projectIds: [],
  },
];
