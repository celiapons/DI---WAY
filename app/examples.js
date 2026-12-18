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

// WHAT MAKES YOU BEAUTIFUL — One Direction
// Adaptación simplificada de las partituras aportadas (La mayor).
// Cada patrón ocupa cuatro pulsos; los silencios se representan con null.
const wm = (text) => text.split(' ').map(token => {
  const [pitch, length] = token.split(':');
  return [pitch === '-' ? null : pitch, Number(length)];
});
const wA = wm('E4:1 -:0.5 E4:0.5 A4:1 -:0.5 A4:0.5');
const wB = wm('B4:1 -:0.5 B4:0.5 -:0.5 B4:0.5 B4:0.5 B4:0.5');
const wC = wm('B4:1 B4:1 B4:1 B4:1');
const wD = wm('E4:1 -:0.5 E4:0.5 A4:2');
const wE = wm('C#5:1 C#5:0.5 B4:0.5 -:2');
const wF = wm('E4:2 -:2');
const wG = wm('C#4:0.5 C#4:0.5 C#4:0.5 C#4:0.5 D4:0.5 D4:0.5 D4:0.5 -:0.5');
const wH = wm('B4:1 B4:1 B4:0.5 B4:0.5 B4:0.5 B4:0.5');
const wI = wm('G#4:0.5 G#4:0.5 G#4:0.5 G#4:0.5 G#4:0.75 F#4:0.75 -:0.5');
const wJ = wm('C#5:1 C#5:0.5 B4:1.5 -:1');
const wK = wm('C#5:1 -:0.5 C#5:0.5 C#5:0.5 B4:0.75 B4:0.75');
const wL = wm('C#4:2 -:2');
const wEnd = wm('E4:2 E4:2');
const wXyl = [
 wA,wB,wA,wm('B4:1 B4:1 B4:0.5 E4:0.5 E4:0.5 E4:0.5'),wA,wB,
 wA,wB,wA,wB,wA,wC,
 wA,wm('C#5:1 -:0.5 B4:0.5 -:0.5 B4:0.5 B4:0.5 B4:0.5'),wA,wC,wD,wC,wD,wH,
 wD,wE,wF,wG,wD,wH,wD,wH,
 wD,wE,wF,wG,wF,wI,wA,wC,
 wI,wA,wJ,wA,wJ,wA,wJ,
 wA,wC,wF,wL,wF,wL,wF,wL,wF,
 wm('G#4:0.5 G#4:0.5 G#4:0.5 G#4:0.5 G#4:0.5 -:1.5'),wA,wm('B4:1 B4:1 -:2'),wA,wH,wA,wJ,
 wD,wG,wD,wH,wD,wH,wD,wE,wD,
 wK,wD,wK,wD,wK,wEnd
];
// Guitarra: reducción melódica y armónica; no es una edición nota por nota.
const wPickup = wm('-:2 -:0.5 E4:0.5 E4:0.5 E4:0.5');
const wVerse1 = wm('E4:2 -:0.5 E4:0.5 E4:0.5 E4:0.5');
const wVerse2 = wm('B3:2 -:0.5 E4:0.5 E4:0.5 E4:0.5');
const wVerse3 = wm('E4:1 E4:0.5 E4:0.5 E4:1 E4:0.5 E4:0.5');
const wVerse4 = wm('F#4:0.5 G#4:0.5 F#4:1.5 E4:0.5 E4:0.5 E4:0.5');
const wRise = wm('E4:1 G#4:0.5 B4:0.5 C#5:1 C#5:0.5 B4:0.5');
const wHook = wm('E5:0.75 E5:0.75 E5:0.5 E5:0.75 E5:0.75 E5:0.5');
const wHook2 = wm('F#5:1 G#5:0.5 F#5:1 G#5:0.5 F#5:0.5 E5:0.5');
const wHook3 = wm('G#5:1 F#5:0.5 F#5:1 G#5:0.5 F#5:1');
const wHook4 = wm('E5:1.5 F#5:0.5 G#5:1 -:1');
const wGuitar = wXyl.map((_,i) => {
 if (i<3) return [wA,wB,wA][i];
 if (i===3) return wPickup;
 if (i<12) return [wVerse1,wVerse2,wVerse3,wVerse4][(i-4)%4];
 if (i<16 || (i>=37 && i<44)) return wRise;
 if (i===wXyl.length-1) return wm('E5:2 E5:2');
 return [wHook,wHook2,wHook,wHook3,wHook4,wHook2][(i-16+60)%6];
});
const wHarmony = wXyl.flatMap((_,i) => {
 const pitches = ['A2 E3','D3 A3','E3 B3','D3 A3'][i%4].split(' ');
 return [0,1.5,2,3.5].flatMap((b,j)=>pitches.map(p=>createNote(p,i*4+b,j%2===0?1:0.5)));
});
// Percusión original pop-rock: kick, snare, hi-hat y acentos de crash/tom.
const wDrums = wXyl.flatMap((_,i)=>{
 const hits = [];
 const hit = (key,b)=>hits.push({key,beat:i*4+b,duration:0,accidental:0,octaveOffset:0});
 for(let b=0;b<4;b+=0.5) hit('4',b);
 [0,2,2.5].forEach(b=>hit('3',b));
 [1,3].forEach(b=>hit('2',b));
 if(i%8===0) hit('5',0);
 if(i%8===7) hit('1',3.5);
 return hits;
});
examples.push({
 id:'what-makes-you-beautiful',
 name:'What Makes You Beautiful',
 author:'One Direction',
 description:'Simplified guitar and piano adaptation of the supplied sheet music, with an original pop-rock drum accompaniment.',
 tempo:120, beatsPerMeasure:4, measureCount:16,
 tracks:[
  {id:'track-01',name:'Track 01',instrument:'Guitar',color:'#5f8ea9',volume:85,duration:0,octaveOffset:0,loop:false,notes:createMelody(wGuitar.slice(0,16))},
  {id:'track-02',name:'Track 02',instrument:'Guitar',color:'#b9602c',volume:45,duration:0,octaveOffset:0,loop:false,notes:wHarmony.filter(n=>n.beat<64)},
  {id:'track-03',name:'Track 03',instrument:'Piano',color:'#d8c780',volume:60,duration:0,octaveOffset:0,loop:false,notes:createMelody(wXyl.slice(0,16))},
  {id:'track-04',name:'Track 04',instrument:'Drums',color:'#739785',volume:55,duration:0,octaveOffset:0,loop:false,notes:wDrums.filter(n=>n.beat<64)}
 ]
});



// PIRATES OF THE CARIBBEAN — HE'S A PIRATE
// Adaptación de la partitura de flauta aportada: 16 compases de 3/4
// agrupados en 12 compases de 4/4. Sin anacrusa ni repetición.
{
  const phrases = [
    'D4:1 D4:1 D4:0.5 E4:0.5',
    'F4:1 F4:1 F4:0.5 G4:0.5',
    'E4:1 E4:1 D4:0.5 C4:0.5',
    'D4:1 -:1 A3:0.5 A3:0.5',
    'D4:1 D4:1 D4:0.5 E4:0.5',
    'F4:1 F4:1 F4:0.5 G4:0.5',
    'E4:1 E4:1 D4:0.5 C4:0.5',
    'D4:1 -:1 A3:0.5 A3:0.5',
    'D4:1 D4:1 D4:0.5 F4:0.5',
    'G4:1 G4:1 G4:0.5 A4:0.5',
    'Bb4:1 Bb4:1 A4:0.5 G4:0.5',
    'A4:0.5 D4:0.5 -:1 D4:0.5 E4:0.5',
    'F4:1 F4:1 G4:1',
    'A4:0.5 D4:0.5 -:1 D4:0.5 F4:0.5',
    'E4:1 E4:1 F4:0.5 D4:0.5',
    'E4:1 -:1 A3:0.5 C4:0.5'
  ];
  const chords = [
    'D3 F3 A3','F3 A3 C4','C3 E3 G3','D3 F3 A3',
    'D3 F3 A3','F3 A3 C4','C3 E3 G3','D3 F3 A3',
    'D3 F3 A3','G3 Bb3 D4','Bb2 D3 F3','D3 F3 A3',
    'F3 A3 C4','D3 F3 A3','A2 C#3 E3','A2 C#3 E3'
  ];
  const lead = phrases.flatMap((phrase,i)=>{
    let beat=i*3;
    return wm(phrase).flatMap(([pitch,length])=>{
      const at=beat; beat+=length;
      return pitch ? [createNote(pitch,at,length)] : [];
    });
  });
  const piano = chords.flatMap((chord,i)=>{
    const [root,third,fifth]=chord.split(' ');
    return [root,fifth,third,fifth,root,fifth].map((p,j)=>createNote(p,i*3+j*0.5,0.5));
  });
  const bass = chords.flatMap((chord,i)=>{
    const [root,,fifth]=chord.split(' ');
    return [createNote(root,i*3,1),createNote(fifth,i*3+1,1),createNote(root,i*3+2,1)];
  });
  const rhythm = chords.flatMap((chord,i)=>[0,1.5,2.5].flatMap(b=>
    chord.split(' ').map(p=>createNote(p,i*3+b,0.5))));
  const track=(i,instrument,color,volume,notes)=>({id:`track-0${i}`,name:`Track 0${i}`,instrument,color,volume,duration:0,octaveOffset:0,loop:false,notes});
  examples.push({
    id:'pirates-of-the-caribbean',
    name:"Pirates of the Caribbean — He's a Pirate",
    author:'Klaus Badelt, Hans Zimmer & Geoff Zanelli',
    description:'A short adaptation of the supplied flute score with an original guitar, piano and bass accompaniment.',
    tempo:120, beatsPerMeasure:4, measureCount:12,
    tracks:[track(1,'Guitar','#b96c49',85,lead),track(2,'Piano','#7899b2',55,piano),track(3,'Bass','#849b77',65,bass),track(4,'Guitar','#d5be73',40,rhythm)]
  });
}

// BAILE INoLVIDABLE — supplied piano score, intro excerpt
{
  const melody = [
    [[null,3.25],["D5",.25],["C5",.25],["B4",.25]],
    [["A4",1],[null,.25],["D5",.25],["C5",.25],["B4",.25],["A4",1],["A4",.25],["A4",.25],["A4",.5]],
    [["D5",.5],["C5",.5],["B4",.5],["A4",.5],["D5",.5],["C5",.5],["B4",.5],["A4",.5]],
    [["C5",.5],["A4",1.5],[null,1],["A4",.25],["A4",.25],["A4",.5]],
    [["C5",.5],["B4",.5],["A4",.5],["G4",.5],["C5",.5],["B4",.5],["A4",.5],["G4",.5]],
    [["A4",.75],["B4",1.25],[null,1],["D5",.25],["C5",.5],["D5",.25]],
    [["D5",.5],["C5",.5],["D5",.5],["C5",.5],["D5",.5],["C5",.5],["E5",1]],
    [["C5",.25],["B4",1.25],[null,.75],["G4",.25],["G4",.5],["G4",.25],["B4",.75]]
  ];
  const harmony = [null,['F2 A2 C3','F2 A2 C3'],['D3 F3 A3','D3 F3 A3'],['A2 C3 E3','A2 C3 E3'],['A2 C3 E3','G2 C3 E3'],['F2 A2 C3','F2 A2 C3'],['D3 F3 A3','D3 F3 A3'],['A2 C3 E3','A2 C3 E3']];
  const accompaniment = harmony.flatMap((pair,i)=>pair ? pair.flatMap((chord,j)=>chord.split(' ').map(p=>createNote(p,i*4+j*2,2))) : []);
  examples.push({id:'baile-inolvidable',name:'BAILE INoLVIDABLE',author:'Bad Bunny',description:'Piano intro excerpt adapted from the supplied score.',tempo:90,beatsPerMeasure:4,measureCount:8,tracks:[
    {id:'track-01',name:'Track 01',instrument:'Piano',color:'#d5b65c',volume:85,duration:0,octaveOffset:0,loop:false,notes:createMelody(melody)},
    {id:'track-02',name:'Track 02',instrument:'Piano',color:'#638c79',volume:55,duration:0,octaveOffset:0,loop:false,notes:accompaniment}
  ]});
}


// MODULAR FREQUENCIES — original techno
examples.push({
  "id": "modular-frequencies",
  "name": "MODULAR FREQUENCIES",
  "author": "DI-WAY",
  "description": "Original techno-inspired composition with four-on-the-floor drums, offbeat bass and repeating arpeggios.",
  "tempo": 130,
  "beatsPerMeasure": 4,
  "measureCount": 8,
  "tracks": [
    {
      "id": "track-01",
      "name": "Track 01",
      "instrument": "Drums",
      "color": "#d46b45",
      "volume": 75,
      "duration": 0,
      "octaveOffset": 0,
      "loop": false,
      "notes": [
        {
          "key": "3",
          "beat": 0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 0.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 1,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 1,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 1.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 2,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 2.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 3,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 3,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 3.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 4,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 4.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 5.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 6,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 6.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 7,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 7,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 7.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 8,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 8.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 9,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 9,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 9.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 10,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 10.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 11,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 11,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 11.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 12,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 12.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 13,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 13,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 13.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 14,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 14.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 15,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 15,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 15.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 16,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 16.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 16.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 17,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 17,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 17.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 17.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 18,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 18.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 18.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 19,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 19,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 19.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 19.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 20,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 20.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 20.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 21,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 21,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 21.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 21.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 22,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 22.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 22.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 23,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 23,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 23.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 23.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 24,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 24.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 24.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 25.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 25.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 26,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 26.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 26.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 27,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 27,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 27.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 27.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 28,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 28.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 28.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 29,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 29,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 29.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 29.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 30,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 30.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 30.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 31,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 31,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 31.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 31.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        }
      ]
    },
    {
      "id": "track-02",
      "name": "Track 02",
      "instrument": "Bass",
      "color": "#557d69",
      "volume": 75,
      "duration": 0,
      "octaveOffset": 0,
      "loop": false,
      "notes": [
        {
          "key": "D",
          "beat": 0.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 1.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 2.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 3.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 4.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 5.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 6.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 7.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 8.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 9.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 10.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 11.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 12.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 13.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 14.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 15.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 16.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 17.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 18.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 19.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 20.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 21.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 22.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 23.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 24.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 25.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 26.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 27.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 28.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 29.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 30.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 31.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 0
        }
      ]
    },
    {
      "id": "track-03",
      "name": "Track 03",
      "instrument": "Piano",
      "color": "#719ab8",
      "volume": 55,
      "duration": 0,
      "octaveOffset": 0,
      "loop": false,
      "notes": [
        {
          "key": "D",
          "beat": 0.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 0.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 1.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 1.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 2.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 2.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 3.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 3.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 4.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 4.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 5.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 5.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 6.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 6.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 7.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 7.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 8.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 8.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "c",
          "beat": 9.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 9.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 10.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "c",
          "beat": 10.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 11.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 11.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 12.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 12.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 13.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 13.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 14.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 14.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 15.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 15.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 16.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 16.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 17.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 17.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 18.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 18.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 19.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 19.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 20.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 20.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 21.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 21.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 22.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 22.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 23.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 23.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 24.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 24.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "c",
          "beat": 25.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 25.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 26.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "c",
          "beat": 26.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 27.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 27.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 28.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 28.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 29.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 29.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 30.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 30.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 31.0,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 31.5,
          "duration": 0.0,
          "accidental": 0,
          "octaveOffset": 1
        }
      ]
    },
    {
      "id": "track-04",
      "name": "Track 04",
      "instrument": "Guitar",
      "color": "#b879a2",
      "volume": 35,
      "duration": 0,
      "octaveOffset": 0,
      "loop": false,
      "notes": [
        {
          "key": "F",
          "beat": 9.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 9.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "c",
          "beat": 9.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 11.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 11.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "c",
          "beat": 11.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 13.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 13.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 13.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 15.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 15.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 15.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 17.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 17.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 17.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 19.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 19.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 19.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 21.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 21.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 21.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 23.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 23.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 23.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 25.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 25.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "c",
          "beat": 25.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 27.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 27.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "c",
          "beat": 27.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 29.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 29.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 29.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 31.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 31.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 31.5,
          "duration": 10.0,
          "accidental": 0,
          "octaveOffset": 1
        }
      ]
    }
  ]
});


// AFTER HOURS — original hypnotic techno
examples.push({
  "id": "after-hours",
  "name": "AFTER HOURS",
  "author": "DI-WAY",
  "description": "Original hypnotic techno composition with evolving arpeggios, syncopated bass and a progressive breakdown.",
  "tempo": 120,
  "beatsPerMeasure": 4,
  "measureCount": 32,
  "tracks": [
    {
      "id": "track-01",
      "name": "Track 01",
      "instrument": "Drums",
      "color": "#d35d49",
      "volume": 76,
      "duration": 0,
      "octaveOffset": 0,
      "loop": false,
      "notes": [
        {
          "key": "3",
          "beat": 0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 1,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 2,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 3,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 4,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 6,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 7,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 8,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 8.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 9,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 9.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 10,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 10.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 11,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 11.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 12,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 12.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 13,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 13.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 14,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 14.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 15,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 15.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 16,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 16.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 17,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 17,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 17.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 18,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 18.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 19,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 19,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 19.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 20,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 20.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 21,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 21,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 21.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 22,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 22.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 23,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 23,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 23.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 24,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 24.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 25.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 26,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 26.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 27,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 27,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 27.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 28,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 28.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 29,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 29,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 29.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 30,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 30.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 31,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 31,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 31,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 31.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 31.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 31.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 32,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "5",
          "beat": 32,
          "duration": 20,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 32.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 32.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 33,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 33,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 33.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 33.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 34,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 34.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 34.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 35,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 35,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 35.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 35.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 36,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 36.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 36.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 37,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 37,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 37.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 37.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 38,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 38.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 38.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 39,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 39,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 39.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 39.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 40,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 40.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 40.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 41,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 41,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 41.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 41.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 42,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 42.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 42.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 43,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 43,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 43.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 43.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 44,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 44.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 44.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 45,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 45,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 45.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 45.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 46,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 46.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 46.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 47,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 47,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 47.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 47.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 48,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 48.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 48.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 49,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 49,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 49.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 49.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 50,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 50.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 50.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 51,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 51,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 51.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 51.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 52,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 52.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 52.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 53,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 53,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 53.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 53.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 54,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 54.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 54.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 55,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 55,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 55.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 55.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 56,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 56.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 56.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 57,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 57,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 57.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 57.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 58,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 58.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 58.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 59,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 59,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 59.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 59.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 60,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 60.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 60.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 61,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 61,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 61.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 61.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 62,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 62.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 62.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 63,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 63,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 63,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 63.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 63.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 63.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 63.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 64.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 66.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 68.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 70.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 72.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 74.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 76.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 77,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 78,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 78.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 79,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 79,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 80,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "5",
          "beat": 80,
          "duration": 20,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 80.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 81,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 81,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 81.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 82,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 82.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 83,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 83,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 83.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 84,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 84.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 85,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 85,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 85.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 86,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 86.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 87,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 87,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 87.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 88,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 88.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 89,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 89,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 89.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 90,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 90.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 91,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 91,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 91.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 92,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 92.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 93,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 93,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 93.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 94,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 94.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 95,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 95,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 95,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 95.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 95.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 95.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 96,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "5",
          "beat": 96,
          "duration": 20,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 96.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 96.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 97,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 97,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 97.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 97.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 98,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 98.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 98.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 99,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 99,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 99.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 99.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 100,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 100.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 100.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 101,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 101,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 101.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 101.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 102,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 102.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 102.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 103,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 103,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 103.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 103.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 104,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 104.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 104.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 105,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 105,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 105.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 105.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 106,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 106.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 106.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 107,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 107,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 107.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 107.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 108,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 108.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 108.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 109,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 109,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 109.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 109.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 110,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 110.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 110.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 111,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 111,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 111.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 111.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 112,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 112.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 112.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 113,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 113,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 113.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 113.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 114,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 114.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 114.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 115,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 115,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 115.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 115.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 116,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 116.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 116.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 117,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 117,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 117.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 117.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 118,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 118.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 118.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 119,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 119,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 119.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 119.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 120,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 120.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 120.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 121,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 121,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 121.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 121.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 122,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 122.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 122.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 123,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 123,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 123.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 123.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 124,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 124.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 124.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 125,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 125,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 125.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 125.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 126,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 126.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 126.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "3",
          "beat": 127,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "2",
          "beat": 127,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 127,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 127.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 127.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "4",
          "beat": 127.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "1",
          "beat": 127.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        }
      ]
    },
    {
      "id": "track-02",
      "name": "Track 02",
      "instrument": "Bass",
      "color": "#67569b",
      "volume": 76,
      "duration": 0,
      "octaveOffset": 0,
      "loop": false,
      "notes": [
        {
          "key": "F",
          "beat": 8.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 8.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 9.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 10.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 10.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 11.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 12.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 12.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 13.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 14.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 14.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 15.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 16.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 16.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 17.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 18.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 18.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 19.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 20.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 20.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 21.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 22.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 22.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 23.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 24.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 24.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "B",
          "beat": 25.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 26.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 26.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 27.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 28.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 28.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "B",
          "beat": 29.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 30.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 30.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "G",
          "beat": 31.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 32.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 32.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 33.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 34.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 34.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 35.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 36.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 36.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 37.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 38.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 38.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 39.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 40.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 40.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 41.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 42.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 42.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 43.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 44.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 44.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 45.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 46.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 46.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 47.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 48.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 48.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 49.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 50.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 50.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 51.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 52.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 52.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 53.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 54.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 54.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 55.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 56.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 56.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "B",
          "beat": 57.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 58.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 58.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 59.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 60.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 60.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "B",
          "beat": 61.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 62.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 62.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "G",
          "beat": 63.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 80.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 80.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 81.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 82.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 82.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 83.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 84.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 84.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 85.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 86.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 86.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 87.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 88.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 88.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "B",
          "beat": 89.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 90.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 90.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 91.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 92.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 92.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "B",
          "beat": 93.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 94.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 94.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "G",
          "beat": 95.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 96.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 96.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 97.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 98.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 98.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 99.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 100.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 100.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 101.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 102.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 102.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 103.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 104.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 104.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 105.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 106.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 106.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 107.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 108.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 108.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "C",
          "beat": 109.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 110.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 110.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 111.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 112.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 112.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 113.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 114.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 114.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 115.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 116.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 116.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "A",
          "beat": 117.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 118.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "D",
          "beat": 118.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "F",
          "beat": 119.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 120.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 120.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "B",
          "beat": 121.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 122.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 122.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 123.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 124.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 124.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "B",
          "beat": 125.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 126.25,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "E",
          "beat": 126.75,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 0
        },
        {
          "key": "G",
          "beat": 127.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 0
        }
      ]
    },
    {
      "id": "track-03",
      "name": "Track 03",
      "instrument": "Piano",
      "color": "#b8bd65",
      "volume": 56,
      "duration": 0,
      "octaveOffset": 0,
      "loop": false,
      "notes": [
        {
          "key": "D",
          "beat": 16.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 16.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 17.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 17.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 18.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 18.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 19.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 19.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 20.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 20.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 21.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 21.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 22.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 22.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 23.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 23.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 24.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 24.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 25.0,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 25.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 26.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 26.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 27.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 27.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 28.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 28.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 29.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 29.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 30.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 30.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 31.0,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 31.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 32.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 32.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 33.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 33.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 34.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 34.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 35.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 35.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 36.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 36.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 37.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 37.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 38.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 38.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 39.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 39.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 40.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 40.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 41.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 41.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 42.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 42.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 43.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 43.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 44.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 44.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 45.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 45.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 46.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 46.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 47.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 47.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 48.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 48.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 49.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 49.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 50.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 50.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 51.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 51.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 52.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 52.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 53.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 53.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 54.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 54.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 55.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 55.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 56.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 56.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 57.0,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 57.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 58.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 58.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 59.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 59.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 60.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 60.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 61.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 61.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 62.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 62.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 63.0,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 63.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 64.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 65.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 66.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 67.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 68.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 69.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 70.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 71.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 72.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 73.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 74.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 75.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 76.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 77.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 78.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 79.0,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 80.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 80.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 81.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 81.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "D",
          "beat": 82.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 82.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 83.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 83.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "D",
          "beat": 84.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 84.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 85.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 85.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "A",
          "beat": 86.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 86.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 87.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 87.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "E",
          "beat": 88.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 88.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 89.0,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 89.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "E",
          "beat": 90.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 90.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 91.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 91.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 2
        },
        {
          "key": "E",
          "beat": 92.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 92.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 93.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 93.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 2
        },
        {
          "key": "B",
          "beat": 94.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 94.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 95.0,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 95.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "A",
          "beat": 96.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 96.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 97.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 97.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "A",
          "beat": 98.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 98.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 99.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 99.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "A",
          "beat": 100.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 100.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 101.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 101.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "E",
          "beat": 102.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 102.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 103.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 103.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "F",
          "beat": 104.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 104.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 105.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 105.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "F",
          "beat": 106.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 106.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 107.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 107.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "F",
          "beat": 108.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 108.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 109.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 109.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "C",
          "beat": 110.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 110.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 111.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 111.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "D",
          "beat": 112.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 112.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 113.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 113.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "D",
          "beat": 114.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 114.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 115.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 115.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "D",
          "beat": 116.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 116.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 117.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 117.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "A",
          "beat": 118.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 118.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 119.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 119.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "E",
          "beat": 120.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 120.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 121.0,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 121.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        },
        {
          "key": "E",
          "beat": 122.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 122.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 123.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 123.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 2
        },
        {
          "key": "E",
          "beat": 124.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 124.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 125.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 125.5,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 2
        },
        {
          "key": "B",
          "beat": 126.0,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 126.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 127.0,
          "duration": 0,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 127.5,
          "duration": 0,
          "accidental": 0,
          "octaveOffset": 2
        }
      ]
    },
    {
      "id": "track-04",
      "name": "Track 04",
      "instrument": "Guitar",
      "color": "#508b9c",
      "volume": 44,
      "duration": 0,
      "octaveOffset": 0,
      "loop": false,
      "notes": [
        {
          "key": "A",
          "beat": 32.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 32.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 32.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 34.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 34.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 34.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 37.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 37.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 37.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 39.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 39.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 39.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 40.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 40.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 40.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 42.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 42.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 42.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 45.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 45.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 45.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 47.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 47.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 47.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 48.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 48.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 48.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 50.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 50.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 50.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 53.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 53.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 53.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 55.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 55.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 55.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 56.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 56.5,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 56.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 58.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 58.5,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 58.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 61.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 61.5,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 61.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 63.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 63.25,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 63.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 80.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 80.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 80.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 82.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 82.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 82.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 85.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 85.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 85.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 87.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 87.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 87.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 88.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 88.5,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 88.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 90.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 90.5,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 90.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 93.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 93.5,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 93.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 95.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 95.25,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 95.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 96.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 96.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 96.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 98.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 98.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 98.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 101.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 101.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 101.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 103.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 103.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 103.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 104.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 104.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 104.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 106.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 106.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 106.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 109.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 109.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 109.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 111.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 111.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "C",
          "beat": 111.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 112.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 112.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 112.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 114.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 114.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 114.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 117.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 117.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 117.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "D",
          "beat": 119.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "F",
          "beat": 119.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "A",
          "beat": 119.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 120.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 120.5,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 120.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 122.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 122.5,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 122.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 125.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 125.5,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 125.5,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "E",
          "beat": 127.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        },
        {
          "key": "G",
          "beat": 127.25,
          "duration": 10,
          "accidental": 1,
          "octaveOffset": 1
        },
        {
          "key": "B",
          "beat": 127.25,
          "duration": 10,
          "accidental": 0,
          "octaveOffset": 1
        }
      ]
    }
  ]
});