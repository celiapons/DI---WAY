import { createAudioPlayer } from "./audio.js";
import { getNoteDurationBeats } from "./editor.js";
import { availableExamples, setMeasureCount } from "./music.js";
import { listRecords } from "./artwork-storage.js";
import { archiveOnline, listPublicMusic, getPublicMusic } from "./archive-cloud.js";

function iniciarGaleriaHome() {
  const imagenHome = document.querySelector(".home__image");

  if (!imagenHome) return;

  // VARIABLES

  const velocidadNormal = 1800;
  const velocidadRapida = 200;

  const movimientoReducido = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const imagenes = Array.from({ length: 8 }, (_, i) => {
    const imagen = new Image();

    imagen.src = `assets/img/home/home_${String(i + 1).padStart(2, "0")}.jpg`;

    return imagen;
  });

  let indice = 6;
  let temporizador;
  let ultimoCambio = performance.now();

  // FUNCIONES

  function programarCambio() {
    clearTimeout(temporizador);

    if (!document.hidden && !movimientoReducido.matches) {
      temporizador = setTimeout(cambiarImagen, velocidadNormal);
    }
  }

  function cambiarImagen() {
    for (let i = 1; i < imagenes.length; i++) {
      const siguiente = (indice + i) % imagenes.length;
      const imagen = imagenes[siguiente];

      if (imagen.complete && imagen.naturalWidth > 0) {
        indice = siguiente;
        imagenHome.src = imagen.src;
        ultimoCambio = performance.now();
        break;
      }
    }

    programarCambio();
  }

  // EVENTOS

  imagenHome.addEventListener("pointermove", () => {
    const tiempo = performance.now() - ultimoCambio;

    if (!movimientoReducido.matches && tiempo >= velocidadRapida) {
      cambiarImagen();
    }
  });

  document.addEventListener("visibilitychange", programarCambio);

  movimientoReducido.addEventListener("change", programarCambio);

  // INICIALIZACIÓN

  programarCambio();
}

iniciarGaleriaHome();

// ESPÉCIMEN: DIBUJAR CON LA FUENTE VARIABLE ORIGINAL
const $ = selector => document.querySelector(selector);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const svgNS = "http://www.w3.org/2000/svg";
const scaleNotes = ["C", "D", "E", "F", "G", "A", "B", "c"];
const noteNames = { A:"La / A", B:"Si / B", C:"Do / C", D:"Re / D", E:"Mi / E", F:"Fa / F", G:"Sol / G", "1":"Tom / 1", "2":"Snare / 2", "3":"Kick / 3", "4":"Hi-Hat / 4", "5":"Crash / 5" };

function createGlyph(key, round = 0, stroke = 0, expansion = 0) {
  const svg = document.createElementNS(svgNS, "svg");
  const text = document.createElementNS(svgNS, "text");
  svg.setAttribute("viewBox", `0 0 ${600 + 3 * expansion} 600`);
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("home-glyph");
  text.setAttribute("x", "0");
  text.setAttribute("y", "600");
  text.setAttribute("font-size", "1000");
  text.textContent = key.toUpperCase();
  text.style.setProperty("--round", round);
  text.style.setProperty("--stroke", stroke);
  text.style.setProperty("--expansion", expansion);
  svg.append(text);
  return svg;
}

function initSpecimen() {
  const belt = $("#home-marquee-belt");
  for (let i = 0; i < 2; i++) {
    const group = document.createElement("div");
    group.className = "home-marquee__group";
    for (const key of "ABCDEFG") {
      const glyph = createGlyph(key, 1000);
      glyph.firstElementChild.style.removeProperty("--round");
      glyph.firstElementChild.style.removeProperty("--stroke");
      group.append(glyph);
    }
    belt.append(group);
  }

  const score = $("#home-score");
  scaleNotes.forEach((key, index) => {
    const note = createGlyph(key);
    note.classList.add("home-notation__note");
    note.style.setProperty("--index", index);
    score.append(note);
  });
  const glyphs = $("#home-glyphs");
  for (const key of "CDEFGAB12345") {
    const figure = document.createElement("figure");
    const caption = document.createElement("figcaption");
    caption.textContent = noteNames[key];
    figure.append(createGlyph(key, 1000), caption);
    glyphs.append(figure);
  }

  // Teclado físico representado con HTML; las teclas activas revelan su glifo.
  const rows = [
    [["esc",1.4], ...Array.from({length:12},(_,i)=>[`F${i+1}`,1]), ["⏏",1]],
    ["`",..."1234567890","-","=",["delete",1.6]],
    [["tab",1.5],..."QWERTYUIOP","[","]","\\"],
    [["caps lock",1.8],..."ASDFGHJKL",";","'",["return",1.8]],
    [["shift",2.3],..."ZXCVBNM",",",".","/",["shift",2.3]],
    ["fn","ctrl","option",["cmd",1.2],["",5.5],["cmd",1.2],"option","←","↑ ↓","→"]
  ];
  const board = $("#home-keyboard");
  rows.forEach((keys, rowIndex) => {
    const row = document.createElement("div");
    row.className = "home-keyboard__row";
    keys.forEach(item => {
      const [key, width] = Array.isArray(item) ? item : [item, 1];
      const active = Object.hasOwn(noteNames, key);
      const cap = document.createElement(active ? "button" : "span");
      cap.className = "home-keyboard__key";
      cap.style.setProperty("--key-width", width);
      cap.textContent = key;
      if (active) {
        cap.type = "button";
        cap.setAttribute("aria-label", `${key}: ${noteNames[key]}`);
        const pop = document.createElement("span");
        pop.className = "home-keyboard__pop";
        pop.append(createGlyph(key));
        cap.append(pop);
        cap.addEventListener("click", () => {
          const show = !cap.classList.contains("is-active");
          board.querySelectorAll(".is-active").forEach(other => other.classList.remove("is-active"));
          cap.classList.toggle("is-active", show);
          previewKeyboardNote(key);
        });
        cap.addEventListener("blur", () => cap.classList.remove("is-active"));
      }
      if (rowIndex === 0) cap.classList.add("home-keyboard__key--function");
      row.append(cap);
    });
    board.append(row);
  });
  document.addEventListener("click", event => {
    if (!board.contains(event.target)) board.querySelectorAll(".is-active").forEach(key => key.classList.remove("is-active"));
  });

  document.querySelectorAll("[data-axis]").forEach(card => {
    const axis = card.dataset.axis;
    const input = card.querySelector("input");
    const glyph = createGlyph("A");
    const text = glyph.firstElementChild;
    card.querySelector("[data-axis-preview]").append(glyph);
    function update() {
      const value = Number(input.value);
      text.style.setProperty({ROND:"--round",TRZO:"--stroke",EXPN:"--expansion"}[axis], value);
      // Mantener la altura mientras haya espacio; ajustar al borde de la tarjeta al máximo.
      if (axis === "EXPN") glyph.setAttribute("viewBox", `0 0 ${600 + 3 * value} 600`);
    }
    input.addEventListener("input", update);
    update();
  });
}

// Preescucha independiente: no interrumpe el reproductor ni la escala.
const keyboardVoices = new Set();
let keyboardGeneration = 0;
async function previewKeyboardNote(key) {
  const generation = keyboardGeneration;
  const voice = createAudioPlayer();
  keyboardVoices.add(voice);
  const note = {key, beat:0, duration:30, accidental:0, octaveOffset:0};
  const secondsPerBeat = .5;
  const endBeat = getNoteDurationBeats(note);
  try {
    await voice.unlock();
    const events = await voice.prepare([{id:"keyboard-preview", instrument:/^[1-5]$/.test(key) ? "Drums" : "Piano", volume:80, loop:false, notes:[note]}], secondsPerBeat, endBeat);
    if (generation !== keyboardGeneration) return;
    voice.start(events, 0, secondsPerBeat, {endBeat});
    window.setTimeout(() => { voice.stop(); keyboardVoices.delete(voice); }, endBeat * secondsPerBeat * 1000 + 350);
  } catch (error) {
    voice.stop();
    keyboardVoices.delete(voice);
    console.error("Keyboard preview:", error);
  }
}
window.addEventListener("pagehide", () => {
  keyboardGeneration++;
  keyboardVoices.forEach(voice => voice.stop());
  keyboardVoices.clear();
});

// REPRODUCTOR: COMPOSICIONES GUARDADAS EN MUSIC ARCHIVE
// Se utiliza el mismo motor y los mismos WAV que en Composition y Artwork.
const audio = createAudioPlayer();
const playButton = $("#home-play");
const previousButton = $("#home-previous");
const nextButton = $("#home-next");
const songLabel = $("#home-song");
const scoreButton = $("#home-score-play");
const marquee = $("#home-marquee");
let playlist = [];
let selected = 0;
let currentSong = null;
let position = 0;
let mode = null;
let loading = false;
let playing = false;
let revision = 0;
let animation = 0;
let level = 1;

function songName(record) {
  return `${record.title || record.project?.name || "Untitled composition"} — ${record.author || record.project?.author || "Unknown author"}`;
}

function syncPlayer() {
  const active = mode === "archive" && (playing || loading);
  playButton.classList.toggle("is-playing", active);
  playButton.setAttribute("aria-label", active ? "Pause" : "Play");
  playButton.disabled = !playlist.length;
  previousButton.disabled = nextButton.disabled = playlist.length < 2;
  scoreButton.textContent = mode === "scale" && (playing || loading) ? "Pause" : "Play";
}

function resetStrip() {
  level = 1;
  marquee.style.setProperty("--round", "1000");
  marquee.style.setProperty("--stroke", "0");
  $("#home-score").querySelectorAll(".is-playing").forEach(note => note.classList.remove("is-playing"));
}

function stopPlayback(preserve = false) {
  revision++;
  if (preserve && mode === "archive" && playing) position = audio.getBeat();
  if (!preserve) position = 0;
  audio.stop();
  cancelAnimationFrame(animation);
  loading = playing = false;
  mode = null;
  resetStrip();
  syncPlayer();
}

// Validar composiciones públicas antes de expandir sus bucles o cargar audio.
function prepareSong(record) {
  const source = record.project;
  if (!Array.isArray(source?.tracks) || source.tracks.length > 32 || !Number.isInteger(source.measureCount) || source.measureCount < 1 || source.measureCount > 512) throw new Error("Unsupported composition");
  const exampleId = new URLSearchParams(typeof record.query === "string" ? record.query : "").get("example");
  const example = availableExamples.find(item => item.id === exampleId);
  const secondsPerBeat = 60 / (example?.tempo ?? 120);
  // Reproducir el mismo número de compases y el mismo tempo que Artwork.
  const endBeat = Math.max(source.measureCount, example?.measureCount ?? 16) * (example?.beatsPerMeasure ?? 4);
  const number = (value, fallback, min, max) => Number.isFinite(value) ? clamp(value, min, max) : fallback;
  let noteCount = 0;
  let eventCount = 0;
  const tracks = source.tracks.map((track, i) => {
    if (!Array.isArray(track?.notes)) throw new Error("Invalid track");
    noteCount += track.notes.length;
    if (noteCount > 10000) throw new Error("Too many notes");
    const instrument = ["Piano", "Drums", "Guitar", "Bass"].includes(track.instrument) ? track.instrument : "Piano";
    const validKeys = instrument === "Drums" ? "12345" : "ABCDEFGc";
    const notes = track.notes.filter(note => typeof note?.key === "string" && note.key.length === 1 && validKeys.includes(note.key) && Number.isFinite(note.beat) && note.beat >= 0 && note.beat < endBeat).map(note => ({key:note.key, beat:note.beat, duration:number(note.duration,0,0,100), accidental:[-1,1].includes(note.accidental) ? note.accidental : 0, octaveOffset:Math.round(number(note.octaveOffset,0,-3,3))}));
    const length = notes.reduce((max,note) => Math.max(max,note.beat + getNoteDurationBeats(note)),0);
    eventCount += notes.length * (track.loop && length > 0 ? Math.ceil(endBeat / length) : 1);
    if (eventCount > 50000) throw new Error("Composition exceeds the playback limit");
    return {id:`track-${i+1}`, instrument, notes, volume:number(track.volume,80,0,100), loop:track.loop === true};
  }).filter(track => track.notes.length);
  if (!tracks.length) throw new Error("No notes in this composition");
  const repeatFromBeat = Number.isFinite(record.repeatFromBeat) && record.repeatFromBeat >= 0 && record.repeatFromBeat < endBeat ? record.repeatFromBeat : null;
  return {tracks, secondsPerBeat, endBeat, repeatFromBeat};
}

function animatePlayback(song) {
  if (!playing) return;
  const beat = audio.getBeat();
  if (beat >= song.endBeat) {
    const advance = mode === "archive" && playlist.length > 1;
    stopPlayback();
    if (advance) selectSong(1, true);
    return;
  }
  if (mode === "archive") {
    // RMS de los tracks reales, después de su volumen, como en Artwork.
    const target = Math.max(0, ...song.tracks.map(track => {
      const volume = track.volume / 100;
      if (!volume) return 0;
      const peak = track.instrument === "Guitar" ? .009 : .06;
      const normalized = audio.getTrackLevel(track.id) / volume * (.06 / peak);
      return volume * clamp((1 - Math.exp(-normalized * 22)) / (1 - Math.exp(-.06 * 22)), 0, 1);
    }));
    level += (target - level) * (target > level ? .65 : .30);
    const rounded = Math.round(level * 1000);
    marquee.style.setProperty("--round", rounded);
    marquee.style.setProperty("--stroke", 1000 - rounded);
  } else {
    $("#home-score").querySelectorAll(".home-notation__note").forEach((note,i) => note.classList.toggle("is-playing", i === Math.floor(beat)));
  }
  animation = requestAnimationFrame(() => animatePlayback(song));
}

async function startArchive() {
  if (!playlist.length) return;
  const record = playlist[selected];
  const resume = position;
  stopPlayback();
  position = resume;
  const request = ++revision;
  mode = "archive";
  loading = true;
  songLabel.textContent = `Loading ${songName(record)}…`;
  syncPlayer();
  try {
    await audio.unlock();
    if (request !== revision) return;
    if (currentSong?.id !== record.id) {
      const complete = record.online ? await getPublicMusic(record.id) : record;
      if (request !== revision) return;
      currentSong = {id:record.id, ...prepareSong(complete)};
    }
    const song = currentSong;
    setMeasureCount(Math.ceil(song.endBeat / 4));
    const events = await audio.prepare(song.tracks, song.secondsPerBeat, song.endBeat);
    if (request !== revision) return;
    audio.start(events, position >= song.endBeat ? 0 : position, song.secondsPerBeat, {endBeat:song.endBeat, repeatFromBeat:song.repeatFromBeat});
    loading = false;
    playing = true;
    songLabel.textContent = songName(record);
    syncPlayer();
    animatePlayback(song);
  } catch (error) {
    if (request !== revision) return;
    stopPlayback();
    songLabel.textContent = `Could not play composition: ${error.message}`;
  }
}

function selectSong(direction, autoplay = false) {
  stopPlayback();
  currentSong = null;
  selected = (selected + direction + playlist.length) % playlist.length;
  songLabel.textContent = songName(playlist[selected]);
  if (autoplay) startArchive();
}

async function initPlaylist() {
  try {
    const records = archiveOnline ? await listPublicMusic() : await listRecords("archive");
    playlist = records.filter(record => record.online || (["A","B"].includes(record.layout) && record.project?.tracks?.some(track => track.notes?.length))).sort((a,b) => b.created-a.created);
    songLabel.textContent = playlist.length ? songName(playlist[0]) : "No compositions in Music Archive yet.";
  } catch (error) {
    songLabel.textContent = `Could not load Music Archive: ${error.message}`;
  }
  syncPlayer();
}

playButton.addEventListener("click", () => {
  if (mode === "archive" && (playing || loading)) {
    stopPlayback(true);
    songLabel.textContent = songName(playlist[selected]);
  } else startArchive();
});
previousButton.addEventListener("click", () => selectSong(-1, mode === "archive" && (playing || loading)));
nextButton.addEventListener("click", () => selectSong(1, mode === "archive" && (playing || loading)));

// La demostración reproduce una escala de Do mayor con el motor existente.
scoreButton.addEventListener("click", async () => {
  if (mode === "scale") { stopPlayback(true); return; }
  stopPlayback(mode === "archive");
  if (playlist.length) songLabel.textContent = songName(playlist[selected]);
  const request = ++revision;
  mode = "scale";
  loading = true;
  syncPlayer();
  const song = {endBeat:8, secondsPerBeat:.5, tracks:[{id:"scale",instrument:"Piano",volume:80,loop:false,notes:scaleNotes.map((key,beat)=>({key,beat,duration:30,accidental:0,octaveOffset:0}))}]};
  try {
    await audio.unlock();
    if (request !== revision) return;
    const events = await audio.prepare(song.tracks, song.secondsPerBeat, song.endBeat);
    if (request !== revision) return;
    audio.start(events,0,song.secondsPerBeat,{endBeat:song.endBeat});
    loading = false;
    playing = true;
    syncPlayer();
    animatePlayback(song);
  } catch (error) {
    if (request !== revision) return;
    stopPlayback(true);
    scoreButton.textContent = "Try again";
    console.error(error);
  }
});
window.addEventListener("pagehide", () => stopPlayback());
window.addEventListener("pageshow", event => { if (event.persisted) initPlaylist(); });

initSpecimen();
initPlaylist();