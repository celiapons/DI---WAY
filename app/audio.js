import {
  getNoteDurationBeats,
  getTrackPlaybackEvents
} from "./editor.js";


// CONFIGURACIÓN DE AUDIO

const chromaticNotes = [
  "C", "C#", "D", "Eb", "E", "F", "F#",
  "G", "Ab", "A", "Bb", "B", "C2"
];

const naturalPitches = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
  c: 12
};

const sampleCache = new Map();

const lookAhead = 0.15;
const schedulerInterval = 25;

let audioContext = null;
let master = null;


// CONTEXTO DE AUDIO COMPARTIDO

function getAudioContext() {

  if (!audioContext) {

    const AudioContext =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) {
      throw new Error("Web Audio API is not supported.");
    }

    audioContext = new AudioContext();

    master = audioContext.createDynamicsCompressor();

    master.threshold.value = -12;
    master.knee.value = 18;
    master.ratio.value = 4;
    master.attack.value = 0.003;
    master.release.value = 0.15;

    master.connect(audioContext.destination);
  }

  return audioContext;
}


// ACTIVAR AUDIO

async function unlockAudio() {

  const context = getAudioContext();

  if (context.state !== "running") {
    await context.resume();
  }

  return context;
}


// CARGAR WAV ORIGINALES

function loadSample(filename) {

  if (!sampleCache.has(filename)) {

    const context = getAudioContext();

    const url = new URL(
      `../assets/audio/${encodeURIComponent(filename)}`,
      import.meta.url
    );

    const request = fetch(url)

      .then(response => {

        if (!response.ok) {
          throw new Error(`Could not load audio: ${filename}`);
        }

        return response.arrayBuffer();
      })

      .then(data => context.decodeAudioData(data))

      .catch(error => {

        sampleCache.delete(filename);

        throw error;
      });

    sampleCache.set(filename, request);
  }

  return sampleCache.get(filename);
}


// CORRESPONDENCIA DE NOTAS MELÓDICAS

function getMelodicSample(track, note, duration) {

  const instrument =
    track.instrument.toLowerCase();

  const accidental = [-1, 0, 1].includes(note.accidental)
    ? note.accidental
    : 0;

  const octaveOffset = Number.isInteger(note.octaveOffset)
    ? note.octaveOffset
    : 0;

  const pitch =
    naturalPitches[note.key] +
    accidental +
    octaveOffset * 12;


  // SELECCIONAR LA GRABACIÓN MÁS PRÓXIMA

  const samplePitch = Math.max(
    0,
    Math.min(12, pitch)
  );

  const sampleName =
    chromaticNotes[samplePitch];


  // TRANSPOSICIÓN SOLO CUANDO ES NECESARIA

  const semitones = pitch - samplePitch;

  const rate = 2 ** (semitones / 12);


  // SELECCIONAR AUDIO CORTO O LARGO

  const length = duration * rate > 0.5
    ? "largo"
    : "corto";

  return {

    filename: `${sampleName} ${instrument} ${length}.wav`,

    rate
  };
}


// CORRESPONDENCIA DE PERCUSIÓN

function getDrumSample(note, duration) {

  const samples = {

    "1": "tom.wav",

    "2": "snare.wav",

    "3": "kick.wav",

    "4": duration > 0.5
      ? "hi-hat open.wav"
      : "hi-hat.wav",

    "5": duration > 0.5
      ? "crash.wav"
      : "crash corto.wav"
  };

  return {

    filename: samples[note.key],

    rate: 1
  };
}


// PREPARAR EVENTOS MUSICALES

async function prepareEvents(tracks, secondsPerBeat, endBeat) {

  const events = tracks.flatMap(track =>

    getTrackPlaybackEvents(track, endBeat).map(event => {

      const duration =
        getNoteDurationBeats(event.note) *
        secondsPerBeat;

      const sample = track.instrument === "Drums"

        ? getDrumSample(event.note, duration)

        : getMelodicSample(track, event.note, duration);

      return {

        track,

        beat: event.beat,

        durationSeconds:
          event.durationBeats * secondsPerBeat,

        ...sample
      };
    })
  );

  const filenames = [
    ...new Set(events.map(event => event.filename))
  ];

  const buffers = new Map(

    await Promise.all(

      filenames.map(async filename => [

        filename,

        await loadSample(filename)
      ])
    )
  );

  return events

    .map(event => ({

      ...event,

      buffer: buffers.get(event.filename)
    }))

    .sort((a, b) => a.beat - b.beat);
}


// REPRODUCTOR DE AUDIO

export function createAudioPlayer() {

  let session = null;


  // PREPARAR SONIDOS

  function prepare(tracks, secondsPerBeat, endBeat) {

    return prepareEvents(
      tracks,
      secondsPerBeat,
      endBeat
    );
  }


  // POSICIÓN DEL RELOJ MUSICAL

  function getBeat() {

    if (!session) return 0;

    const elapsed = Math.max(

      0,

      session.context.currentTime -
        session.startTime
    );

    const beat =

      session.startBeat +

      elapsed / session.secondsPerBeat;

    const repeat = session.repeatFromBeat;

    if (
      repeat !== null &&
      beat >= session.endBeat
    ) {

      return repeat +

        (beat - session.endBeat) %

        (session.endBeat - repeat);
    }

    return beat;
  }


  // VOLUMEN Y ANÁLISIS SONORO PARA ARTWORK

  function getTrackGain(current, track) {

    if (!current.trackGains.has(track.id)) {

      const gain =
        current.context.createGain();

      const analyser =
        current.context.createAnalyser();

      const volume = track.volume / 100;

      gain.gain.value = volume;

      analyser.fftSize = 512;

      gain.connect(analyser);

      analyser.connect(current.bus);

      current.trackGains.set(track.id, {

        gain,

        track,

        volume,

        analyser,

        samples: new Float32Array(
          analyser.fftSize
        )
      });
    }

    return current.trackGains.get(track.id).gain;
  }


  // INTENSIDAD SONORA DE CADA TRACK

  function getTrackLevel(trackId) {

    const channel =
      session?.trackGains.get(trackId);

    if (!channel) return 0;

    const { analyser, samples } = channel;

    analyser.getFloatTimeDomainData(samples);

    let sum = 0;

    for (const sample of samples) {

      sum += sample * sample;
    }

    return Math.sqrt(
      sum / samples.length
    );
  }


  // ACTUALIZAR VOLUMEN EN TIEMPO REAL

  function syncVolumes() {

    if (!session) return;

    const now = session.context.currentTime;

    session.trackGains.forEach(channel => {

      const volume =
        channel.track.volume / 100;

      if (volume === channel.volume) return;

      channel.volume = volume;

      channel.gain.gain.setTargetAtTime(

        volume,

        now,

        0.015
      );
    });
  }


  // CALCULAR EL INSTANTE DE UNA NOTA

  function getEventTime(current, event) {

    return current.startTime +

      (

        event.beat +

        current.cycleOffset -

        current.startBeat

      ) * current.secondsPerBeat;
  }


  // REPRODUCIR EL WAV ORIGINAL SIN BUCLES

  function scheduleNote(current, event) {

    const context = current.context;

    const eventTime =
      getEventTime(current, event);

    const when = Math.max(

      eventTime,

      current.startTime,

      context.currentTime + 0.003
    );

    const elapsed = when - eventTime;

    const remaining =
      event.durationSeconds - elapsed;

    if (remaining <= 0.001) return;


    // POSICIÓN DENTRO DEL WAV ORIGINAL

    const offset = elapsed * event.rate;

    const available =
      (event.buffer.duration - offset) /
      event.rate;

    const duration = Math.min(
      remaining,
      available
    );

    if (duration <= 0.001) return;


    // CREAR REPRODUCTOR DE LA NOTA

    const source =
      context.createBufferSource();

    const envelope =
      context.createGain();

    source.buffer = event.buffer;

    source.playbackRate.value = event.rate;

    source.loop = false;


    // FUNDIDOS BREVES PARA EVITAR CLICS

    const attack = Math.min(
      0.003,
      duration / 3
    );

    const release = Math.min(
      0.012,
      duration / 3
    );

    const endTime = when + duration;

    envelope.gain.setValueAtTime(
      0,
      when
    );

    envelope.gain.linearRampToValueAtTime(

      1,

      when + attack
    );

    envelope.gain.setValueAtTime(

      1,

      endTime - release
    );

    envelope.gain.linearRampToValueAtTime(

      0,

      endTime
    );


    // CONECTAR AL INSTRUMENTO

    source.connect(envelope);

    envelope.connect(
      getTrackGain(current, event.track)
    );

    current.sources.add(source);

    source.onended = () => {

      current.sources.delete(source);

      source.disconnect();

      envelope.disconnect();
    };


    // REPRODUCIR UNA ÚNICA VEZ

    source.start(when, offset);

    source.stop(endTime);
  }


  // PROGRAMAR NOTAS Y REPETICIONES MUSICALES

  function schedule(current) {

    if (session !== current) return;

    const horizon =

      current.context.currentTime +

      lookAhead;

    while (true) {

      if (current.index >= current.events.length) {

        if (

          current.repeatFromBeat === null ||

          !current.repeatEvents.length
        ) {

          break;
        }

        current.cycleOffset +=

          current.endBeat -

          current.repeatFromBeat;

        current.events = current.repeatEvents;

        current.index = 0;
      }

      const event =
        current.events[current.index];

      if (getEventTime(current, event) > horizon) {

        break;
      }

      scheduleNote(current, event);

      current.index++;
    }

    syncVolumes();
  }


  // INICIAR REPRODUCCIÓN

  function start(
    events,
    startBeat,
    secondsPerBeat,
    options = {}
  ) {

    stop();

    const context = getAudioContext();

    const bus = context.createGain();

    bus.gain.value = 0.8;

    bus.connect(master);

    const endBeat =
      options.endBeat ?? 64;

    const repeatFromBeat =

      Number.isFinite(options.repeatFromBeat) &&

      options.repeatFromBeat >= 0 &&

      options.repeatFromBeat < endBeat

        ? options.repeatFromBeat

        : null;

    const repeatEvents = repeatFromBeat === null

      ? []

      : events.filter(event =>

          event.beat >= repeatFromBeat &&

          event.beat < endBeat
        );

    const current = {

      context,

      bus,

      startBeat,

      secondsPerBeat,

      startTime: context.currentTime + 0.06,

      events: events.filter(event =>

        event.beat +

        event.durationSeconds / secondsPerBeat >

        startBeat
      ),

      repeatFromBeat,

      repeatEvents,

      endBeat,

      cycleOffset: 0,

      index: 0,

      sources: new Set(),

      trackGains: new Map(),

      timer: null
    };

    session = current;

    schedule(current);

    current.timer = window.setInterval(

      () => schedule(current),

      schedulerInterval
    );
  }


  // DETENER TODOS LOS SONIDOS

  function stop() {

    if (!session) return;

    const current = session;

    session = null;

    window.clearInterval(current.timer);

    const now =
      current.context.currentTime;

    const endTime = now + 0.008;

    current.bus.gain.cancelScheduledValues(now);

    current.bus.gain.setValueAtTime(

      current.bus.gain.value,

      now
    );

    current.bus.gain.linearRampToValueAtTime(

      0,

      endTime
    );

    current.sources.forEach(source => {

      try {

        source.stop(endTime);

      } catch {

        // La nota ya ha terminado.
      }
    });

    window.setTimeout(() => {

      current.trackGains.forEach(channel => {

        channel.gain.disconnect();

        channel.analyser.disconnect();
      });

      current.bus.disconnect();

    }, 20);
  }


  // SALIDA DE GRABACIÓN: COPIA DEL AUDIO SIN MODIFICAR LA REPRODUCCIÓN
  function createRecordingOutput() {
    const context = getAudioContext();
    const destination = context.createMediaStreamDestination();
    master.connect(destination);
    let closed = false;
    return {
      stream: destination.stream,
      close() {
        if (closed) return;
        closed = true;
        master.disconnect(destination);
        destination.stream.getTracks().forEach(track => track.stop());
      }
    };
  }

  // FUNCIONES DISPONIBLES

  return {

    unlock: unlockAudio,

    prepare,

    start,

    stop,

    getBeat,

    syncVolumes,

    getTrackLevel,
    createRecordingOutput
  };
}