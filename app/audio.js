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
const sustainCache = new WeakMap();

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


// CARGAR WAV EN MEMORIA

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

          throw new Error(
            `Could not load audio: ${filename}`
          );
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

  const pitch =
    naturalPitches[note.key] + accidental;

  const samplePitch = Math.max(
    0,
    Math.min(12, pitch)
  );

  const sampleName =
    chromaticNotes[samplePitch];

  const octaveOffset =
    Number(note.octaveOffset) || 0;

  const semitones =
    pitch - samplePitch + octaveOffset * 12;

  const rate = Math.pow(
    2,
    semitones / 12
  );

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

function getSample(track, note, duration) {

  return track.instrument === "Drums"

    ? getDrumSample(note, duration)

    : getMelodicSample(track, note, duration);
}


// PREPARAR EVENTOS MUSICALES

async function prepareEvents(tracks, secondsPerBeat) {

  const events = tracks.flatMap(track =>

    getTrackPlaybackEvents(track).map(event => {

      const fullDuration =
        getNoteDurationBeats(event.note) *
        secondsPerBeat;

      const sample = getSample(
        track,
        event.note,
        fullDuration
      );

      return {

        track,

        beat: event.beat,

        durationSeconds:
          event.durationBeats * secondsPerBeat,

        filename: sample.filename,

        rate: sample.rate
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


// PROLONGAR EL SAMPLE SIN ALTERAR SU AFINACIÓN

function getSustainBuffer(original) {

  if (sustainCache.has(original)) {

    return sustainCache.get(original);
  }

  const context = getAudioContext();

  const sampleRate = original.sampleRate;

  const start = Math.floor(
    original.length * 0.2
  );

  const end = Math.floor(
    original.length * 0.7
  );

  const fade = Math.max(

    1,

    Math.min(

      Math.floor(sampleRate * 0.025),

      Math.floor((end - start) / 3)
    )
  );

  const buffer = context.createBuffer(

    original.numberOfChannels,

    original.length,

    sampleRate
  );

  for (
    let channel = 0;
    channel < original.numberOfChannels;
    channel++
  ) {

    const source =
      original.getChannelData(channel);

    const target =
      buffer.getChannelData(channel);

    target.set(source);

    for (let i = 0; i < fade; i++) {

      const mix = (i + 1) / fade;

      target[end - fade + i] =

        source[end - fade + i] * (1 - mix) +

        source[start + i] * mix;
    }
  }

  const sustain = {

    buffer,

    loopStart: (start + fade) / sampleRate,

    loopEnd: end / sampleRate
  };

  sustainCache.set(original, sustain);

  return sustain;
}


// REPRODUCTOR DE AUDIO

export function createAudioPlayer() {

  let session = null;


  // PREPARAR SONIDOS

  function prepare(tracks, secondsPerBeat) {

    return prepareEvents(
      tracks,
      secondsPerBeat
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

    const repeat =
      session.repeatFromBeat;

    if (
      repeat !== null &&
      beat >= session.endBeat
    ) {

      const loopLength =
        session.endBeat - repeat;

      return repeat +
        (beat - session.endBeat) % loopLength;
    }

    return beat;
  }


  // CANALES DE VOLUMEN Y ANÁLISIS SONORO

  function getTrackGain(current, track) {

    if (!current.trackGains.has(track.id)) {

      const gain =
        current.context.createGain();

      const analyser =
        current.context.createAnalyser();

      const volume = track.volume / 100;

      gain.gain.value = volume;

      analyser.fftSize = 512;


      // El analizador recibe la señal después
      // de aplicar el volumen de la pista.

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

    const now =
      session.context.currentTime;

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


  // PROGRAMAR UNA NOTA

  function scheduleNote(current, event) {

    const context = current.context;

    const eventTime =
      getEventTime(current, event);

    const when = Math.max(

      eventTime,

      current.startTime,

      context.currentTime + 0.003
    );

    const elapsed =
      when - eventTime;

    const remaining =
      event.durationSeconds - elapsed;

    if (remaining <= 0.001) return;

    const source =
      context.createBufferSource();

    const envelope =
      context.createGain();

    source.buffer = event.buffer;

    source.playbackRate.value = event.rate;

    let offset =
      elapsed * event.rate;


    // PROLONGACIÓN DE NOTAS

    if (

      event.durationSeconds * event.rate >

      event.buffer.duration
    ) {

      const sustain =
        getSustainBuffer(event.buffer);

      source.buffer = sustain.buffer;

      source.loop = true;

      source.loopStart = sustain.loopStart;

      source.loopEnd = sustain.loopEnd;

      if (offset >= source.loopEnd) {

        offset = source.loopStart +

          (offset - source.loopStart) %

          (source.loopEnd - source.loopStart);
      }
    }

    if (offset >= source.buffer.duration) return;


    // ENVOLVENTE DE VOLUMEN

    const attack = Math.min(
      0.003,
      remaining / 3
    );

    const release = Math.min(
      0.012,
      remaining / 3
    );

    const endTime =
      when + remaining;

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

    source.start(when, offset);

    source.stop(endTime);
  }


  // PROGRAMAR NOTAS Y REPETICIONES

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

        // El sonido puede haber finalizado previamente.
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


  // FUNCIONES DISPONIBLES PARA LOS EDITORES

  return {

    unlock: unlockAudio,

    prepare,

    start,

    stop,

    getBeat,

    syncVolumes,

    getTrackLevel
  };
}