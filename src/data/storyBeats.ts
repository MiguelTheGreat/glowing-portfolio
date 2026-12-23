export interface FilmAct {
  id: string;
  actNumber: string;
  sceneTitle: string;
  timeOfNight: string;
  align: 'left' | 'right' | 'center';
  theme: 'dark' | 'light';
  /** Normalized scroll range [start, end] within the short film (0..1) */
  range: [number, number];
  frequencyHz: number;
  stanzas: {
    id: string;
    lead: string;
    italic?: string;
    body: string;
    whisper?: string;
  }[];
}

export interface ChapterNavItem {
  id: string;
  label: string;
  time: string;
}

export const CHAPTERS: ChapterNavItem[] = [
  { id: 'act-dusk', label: 'I · Copper Dusk', time: '6:12 PM' },
  { id: 'act-river', label: 'II · The Silent Crossing', time: '9:40 PM' },
  { id: 'act-rain', label: 'III · The Rainy Glass City', time: '12:18 AM' },
  { id: 'act-room', label: 'IV · The Amber Room', time: '2:45 AM' },
  { id: 'act-dawn', label: 'V · Sunrise Desk', time: '5:52 AM' },
  { id: 'open-studio', label: 'Epilogue · The Work', time: 'Morning' },
];

export const FILM_ACTS: FilmAct[] = [
  {
    id: 'act-dusk',
    actNumber: 'Act I',
    sceneTitle: 'Copper Dusk',
    timeOfNight: '6:12 PM',
    align: 'left',
    theme: 'dark',
    range: [0, 0.2],
    frequencyHz: 293.66, // D4
    stanzas: [
      {
        id: 'dusk-1',
        lead: 'Before a machine ever thinks,',
        italic: 'a small light has to wake up.',
        body: 'I grew up taking quiet things apart just to see what made them warm. Not to break them—only to find the exact seam where cold metal starts to feel alive.',
        whisper: 'Scroll gently. A small paper lantern is waking up.',
      },
      {
        id: 'dusk-2',
        lead: 'Down at the copper floor,',
        italic: 'there is nowhere to hide.',
        body: 'Every board I solder, every clock cycle I trace in the quiet hours, teaches the same humility: if the foundation is noisy, nothing built above it will ever feel peaceful.',
      },
    ],
  },
  {
    id: 'act-river',
    actNumber: 'Act II',
    sceneTitle: 'The Silent Crossing',
    timeOfNight: '9:40 PM',
    align: 'right',
    theme: 'dark',
    range: [0.2, 0.4],
    frequencyHz: 329.63, // E4
    stanzas: [
      {
        id: 'river-1',
        lead: 'Not every voice arrives as sound.',
        italic: 'Some speak only in motion.',
        body: 'Out over the dark water, the lantern drifts past fireflies tracing arcs in the air—the shape of a hand turning a quiet gesture into meaning. Good engineering begins when you stop talking and start paying attention.',
      },
      {
        id: 'river-2',
        lead: 'A bridge is only honest',
        italic: 'when both sides can cross it.',
        body: 'Whether it is a sensor listening to a wrist or a camera reading a movement in real time, the point was never the cleverness of the model. The point was someone finally being understood.',
      },
    ],
  },
  {
    id: 'act-rain',
    actNumber: 'Act III',
    sceneTitle: 'The Rainy Glass City',
    timeOfNight: '12:18 AM',
    align: 'left',
    theme: 'dark',
    range: [0.4, 0.62],
    frequencyHz: 392.0, // G4
    stanzas: [
      {
        id: 'rain-1',
        lead: 'Midnight rain hits the glass.',
        italic: 'Half the city blinks dark.',
        body: 'Too much modern software is fragile—one broken signal, one distant server sleeping, and the room goes cold. I don’t want to build things that abandon people the moment the storm rolls in.',
      },
      {
        id: 'rain-2',
        lead: 'Keep the flame inside the room.',
        italic: 'Let it belong to the hands that hold it.',
        body: 'A clinic desk still running when the line drops. A music log that remembers every late-night track without asking a cloud for permission. Quiet resilience is a form of kindness.',
      },
    ],
  },
  {
    id: 'act-room',
    actNumber: 'Act IV',
    sceneTitle: 'The Amber Room',
    timeOfNight: '2:45 AM',
    align: 'right',
    theme: 'dark',
    range: [0.62, 0.82],
    frequencyHz: 440.0, // A4
    stanzas: [
      {
        id: 'room-1',
        lead: 'Through an open window,',
        italic: 'the rain softens to a whisper.',
        body: 'Inside, the lantern settles near drifting sheets of paper and frosted glass. This is where precision turns into craft—where a spring curve breathes, ink blooms slowly, and a screen stops shouting.',
      },
      {
        id: 'room-2',
        lead: 'Software should feel like a favorite book',
        italic: 'left open under a warm lamp.',
        body: 'You should be able to feel the weight of a page turning, the clarity of a hairline, the calm of a tool that respects your attention instead of stealing it.',
      },
    ],
  },
  {
    id: 'act-dawn',
    actNumber: 'Act V',
    sceneTitle: 'Sunrise Desk',
    timeOfNight: '5:52 AM',
    align: 'center',
    theme: 'light',
    range: [0.82, 1.0],
    frequencyHz: 523.25, // C5
    stanzas: [
      {
        id: 'dawn-1',
        lead: 'Light only matters',
        italic: 'when it reaches someone else’s desk.',
        body: 'Every late night spent learning—tracing circuits, writing reviewers, building shared archives for the next batch of engineers—was always about leaving the porch light on for whoever walks in after me.',
        whisper: 'Morning has arrived. The studio is open below.',
      },
    ],
  },
];
