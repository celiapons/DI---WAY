// DURACIONES MUSICALES

const q = 1;
const e = 1 / 2;
const s = 1 / 4;
const t = 1 / 3;
const h = 2;
const dq = 1.5;
const dh = 3;


// CONVERSIÓN DE NOTAS AL SISTEMA DI-WAY

function durationToSlider(beats) {
  return beats <= 1.5
    ? (beats / 0.25 - 1) * 10
    : 50 + (beats / 1.5 - 1) * 50;
}

function createNote(pitch, beat, beats) {
  const [, letter, modifier, octave] =
    pitch.match(/^([A-G])([#b]?)(\d)$/);

  const highC = letter === "C" && Number(octave) >= 5;

  return {
    key: highC ? "c" : letter,
    beat,
    duration: durationToSlider(beats),
    accidental:
      modifier === "#" ? 1 :
      modifier === "b" ? -1 : 0,

    octaveOffset: Number(octave) - 3 - Number(highC)
  };
}

function createMelody(measures) {
  return measures.flatMap((measure, index) => {
    let beat = index * 4;
    const notes = [];

    measure.forEach(([pitch, duration]) => {
      if (pitch !== null) {
        notes.push(createNote(pitch, beat, duration));
      }

      beat += duration;
    });

    return notes;
  });
}

function createChords(measures) {
  return measures.flatMap((chord, index) => {
    const pitches = chord.split(" ");

    return Array.from({ length: 4 }, (_, beat) =>
      pitches.map(pitch =>
        createNote(pitch, index * 4 + beat, q)
      )
    ).flat();
  });
}


// ========================================
// THE LEGEND OF ZELDA — MAIN THEME
// Koji Kondo
// ========================================

const intro = [
  ["A4", 2 * t],
  ["G4", t],
  ["A4", q],
  [null, 2 * t],
  ["A4", t],
  ["A4", t],
  ["A4", t],
  ["A4", t]
];

function ostinato(firstNote) {
  return [
    [firstNote, e],
    ["E4", s],
    ["E4", s],
    ["E4", e],
    ["E4", s],
    ["E4", s],
    ["E4", e],
    ["E4", s],
    ["E4", s],
    ["E4", e],
    ["E4", e]
  ];
}

const phraseA = [
  ["A4", q],
  ["E4", dq],
  ["A4", e],
  ["A4", s],
  ["B4", s],
  ["C#5", s],
  ["D5", s]
];

const phraseB = [
  ["E5", h],
  [null, e],
  ["E5", e],
  ["E5", t],
  ["F5", t],
  ["G5", t]
];

const phraseC = [
  ["B4", e],
  ["B4", s],
  ["C#5", s],
  ["D#5", h],
  ["F#5", q]
];


// PIANO PRINCIPAL — MANO DERECHA

const zeldaMelody = createMelody([

  // Compás 01
  [
    ["A4", h],
    [null, 2 * t],
    ["A4", t],
    ["A4", t],
    ["A4", t],
    ["A4", t]
  ],

  // Compases 02–06
  intro,
  intro,
  ostinato("A4"),
  phraseA,
  phraseB,

  // Compás 07
  [
    ["A5", h],
    [null, e],
    ["A5", e],
    ["A5", t],
    ["G5", t],
    ["F5", t]
  ],

  // Compás 08
  [
    ["G5", 0.75],
    ["F5", s],
    ["E5", h],
    ["E5", q]
  ],

  // Compás 09
  [
    ["D5", e],
    ["D5", s],
    ["E5", s],
    ["F5", h],
    ["E5", e],
    ["D5", e]
  ],

  // Compás 10
  [
    ["C5", e],
    ["C5", s],
    ["D5", s],
    ["E5", h],
    ["D5", e],
    ["C5", e]
  ],

  // Compases 11–14
  phraseC,
  ostinato("E5"),
  phraseA,
  phraseB,

  // Compás 15
  [
    ["A5", h],
    [null, q],
    ["C6", q]
  ],

  // Compás 16
  [
    ["B5", q],
    ["G#5", h],
    ["E5", q]
  ],

  // Compás 17
  [
    ["F5", dh],
    ["A5", q]
  ],

  // Compás 18
  [
    ["G#5", q],
    ["E5", h],
    ["E5", q]
  ],

  // Compás 19
  [
    ["F5", dh],
    ["A5", q]
  ],

  // Compás 20
  [
    ["G#5", q],
    ["E5", h],
    ["C#5", q]
  ],

  // Compás 21
  [
    ["D5", dh],
    ["F5", q]
  ],

  // Compás 22
  [
    ["E5", q],
    ["C5", h],
    ["A4", q]
  ],

  // Compases 23–24
  phraseC,
  ostinato("E5")
]);


// PIANO SECUNDARIO — MANO IZQUIERDA

const zeldaChords = createChords([
  "A3 E3",
  "G3 D3",
  "F3 C3",
  "E3 B2",

  "A3 E3",
  "G3 D3",
  "F3 C3",
  "E3 C3",

  "F3 D3",
  "E3 C3",
  "D#3 B2",
  "E3 B2",

  "A3 E3",
  "G3 D3",
  "F3 C3",
  "E3 B2",

  "F3 C3",
  "E3 B2",
  "F3 C3",
  "E3 B2",

  "F3 D3",
  "E3 C3",
  "D#3 B2",
  "E3 B2"
]);


// COLECCIÓN DE EJEMPLOS

export const examples = [
  {
    id: "zelda",
    name: "The Legend of Zelda — Main Theme",
    author: "Koji Kondo",

    description:
      "Piano arrangement adapted to the DI-WAY generative musical typeface.",

    tempo: 130,
    beatsPerMeasure: 4,
    measureCount: 24,
    repeatFromBeat: 16,

    tracks: [
      {
        id: "track-01",
        name: "Track 01",
        instrument: "Piano",
        color: "#d8c780",
        volume: 85,
        duration: 0,
        octaveOffset: 1,
        loop: false,
        notes: zeldaMelody
      },
      {
        id: "track-02",
        name: "Track 02",
        instrument: "Piano",
        color: "#5f8ea9",
        volume: 55,
        duration: 0,
        octaveOffset: 0,
        loop: false,
        notes: zeldaChords
      }
    ]
  }
];