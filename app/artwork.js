import { archiveOnline, publishRecord } from "./archive-cloud.js";
import { glyphPath } from "./artwork-glyphs.js";
import { readRecord, writeRecord, deleteRecord } from "./artwork-storage.js";
import { createAudioPlayer } from "./audio.js";
import { renderNotes, getTrackPlaybackEvents, getNoteDurationBeats } from "./editor.js";
import { tempo, beatsPerMeasure, totalBeats, measureCount, setMeasureCount } from "./music.js";

// DATOS COMPARTIDOS CON COMPOSITION TOOL
const storageKey = "di-way-artwork";
const returnKey = "di-way-artwork-return";
const $ = selector => document.querySelector(selector);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const svgNS = "http://www.w3.org/2000/svg";
const asset = path => new URL(`../assets/${path}`, import.meta.url).href;
const status = $("#artwork-status");
const poster = $("#artwork-poster");
const scene = $("#artwork-scene");
const dialog = $("#artwork-dialog");
const playButton = $("#artwork-play");
const stopButton = $("#artwork-stop");
const captureButton = $("#artwork-capture");
const exportButton = $("#artwork-export");
const progress = $("#artwork-progress");
const backgroundInput = $("#artwork-background");
const layoutButtons = [...document.querySelectorAll("[data-layout]")];
const logoURL = asset("icons/logo_di_way.svg");
// Trazado original del logotipo para recolorearlo sin filtros.
const screenLogoPath = 'M20.0997 3.37614C20.0997 5.24088 21.5883 6.75276 23.4244 6.75229H23.4755C25.3115 6.75229 26.8002 8.26322 26.8002 10.128V10.2241C26.8002 12.0889 28.2888 13.6003 30.1249 13.5998H36.8756C38.7116 13.5993 40.1998 15.1107 40.1998 16.9755V17.0236C40.1998 18.8883 41.688 20.3997 43.524 20.3997H43.5761C45.4122 20.3997 46.9003 18.8878 46.9003 17.0231V16.976C46.9003 15.1112 48.3885 13.5993 50.2246 13.5993H50.2761C52.1122 13.5993 53.6008 15.1112 53.6004 16.976V17.0226C53.6004 18.8878 55.089 20.3997 56.9255 20.3992H56.9771C58.8127 20.3988 60.3004 18.8874 60.3004 17.0231V3.37614C60.3004 1.51141 61.7886 0 63.6242 0H63.6758C65.5118 0 67 1.51141 67 3.37614V30.6234C67 32.4881 65.5118 33.9995 63.6758 33.9995H56.9241C55.0881 33.9995 53.5999 32.4881 53.5999 30.6234V30.5753C53.5999 28.7106 52.1117 27.1991 50.2757 27.1991H50.2236C48.3876 27.1991 46.8994 28.7106 46.8994 30.5753V30.6234C46.8994 32.4881 45.4108 33.9995 43.5747 33.9995L36.8235 33.9986C34.9879 33.9986 33.4998 32.4872 33.4998 30.6224V23.7754C33.4998 21.9111 32.0116 20.3997 30.176 20.3992H30.124C28.2879 20.3992 26.7992 21.9106 26.7992 23.7759V23.823C26.7992 25.6877 25.3106 27.1996 23.4745 27.1996H23.423C21.5874 27.1996 20.0992 25.6877 20.0992 23.8235V10.178C20.0992 8.31322 18.6106 6.80181 16.775 6.80181H13.2529C11.3432 6.80181 9.79501 8.37417 9.79501 10.3137V23.6878C9.79501 25.6273 11.3432 27.1991 13.2524 27.1996H16.7754C18.6115 27.1996 20.0997 28.7115 20.0992 30.5762V30.6239C20.0992 32.4886 18.6106 34 16.7745 34L3.3247 33.9986C1.48911 33.9986 0.000937725 32.4872 0.000937725 30.6229L0 3.37614C0 1.51188 1.48817 0 3.32424 0H16.7754C18.6115 0 20.0997 1.51141 20.0997 3.37614Z';
const fontFiles = [
  ["Inter", "Inter-VariableFont_opsz,wght.ttf", "100 900"],
  ["Bitcount Prop Single", "BitcountPropSingle-VariableFont_CRSV,ELSH,ELXP,slnt,wght.ttf", "100 900"]
];

// ÁREAS GRÁFICAS: EL MARCO EDITORIAL NO CAMBIA
const layouts = {
  A: { area: [39, 5, 166, 287] },
  B: { area: [5, 5, 200, 257] },
  Screen: { area: [0, 0, 320, 180] }
};
const maxGlyphsPerTrack = 35;
const compositionDefaults = { density: 24, scale: 100, variation: 100, lockSizes: false };
const defaults = {
  reactivity: 100, blur: 0, noise: 0, backgroundBlur: 0, backgroundNoise: 0,
  contrast: 100, mediaOpacity: 100, animate: true
};

// AJUSTES INDEPENDIENTES DE COMPOSICIÓN POR PISTA
function createTrackComposition(entries, activeEntries, savedDesign = {}, layout = "A") {
  const number = (value, fallback, min, max) =>
    clamp(Math.round(Number.isFinite(value) ? value : fallback), min, max);
  const total = number(savedDesign.density, compositionDefaults.density, 1, 96);
  const activeCount = Math.max(1, activeEntries.length);
  const offset = layout === "B" ? 1 : 0;
  return Object.fromEntries(entries.map(entry => {
    const index = activeEntries.indexOf(entry);
    const layer = (index - offset + activeCount) % activeCount;
    const density = index < 0
      ? Math.max(1, Math.round(total / activeCount))
      : Math.floor(total / activeCount) + Number(layer < total % activeCount);
    const saved = savedDesign.trackComposition?.[entry.track.id];
    return [entry.track.id, {
      density: number(saved?.density, density, 0, maxGlyphsPerTrack),
      scale: number(saved?.scale, number(savedDesign.scale, compositionDefaults.scale, 40, 180), 40, 180),
      variation: number(saved?.variation, number(savedDesign.variation, compositionDefaults.variation, 0, 100), 0, 100),
      lockSizes: Boolean(saved?.lockSizes ?? savedDesign.lockSizes ?? compositionDefaults.lockSizes),
      opacity: number(saved?.opacity, number(savedDesign.opacity, 100, 0, 100), 0, 100),
      visible: saved?.visible !== false
    }];
  }));
}

// DISTRIBUCIÓN ORGÁNICA: POSICIONES ALEATORIAS SIN RETÍCULA VISIBLE
function createSeededRandom(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6D2B79F5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function rectsOverlap(a, b, gap = 0) {
  return a[0] + a[2] + gap > b[0] &&
    b[0] + b[2] + gap > a[0] &&
    a[1] + a[3] + gap > b[1] &&
    b[1] + b[3] + gap > a[1];
}

function trackSlots(count, area, trackIndex, layout, design, measureSeed = 0) {
  count = clamp(Math.round(count), 0, maxGlyphsPerTrack);
  if (!count) return [];
  const [x, y, width, height] = area;
  const seed = Math.imul(trackIndex + 1, 92821) ^
    Math.imul(measureSeed + 1, 68917) ^
    (layout === "B" ? 1337 : layout === "Screen" ? 7331 : 404);
  const random = createSeededRandom(seed);
  const variation = design.lockSizes ? 0 : clamp(Number(design.variation) / 100 || 0, 0, 1);
  // Calcular la distribución al tamaño máximo y escalar dentro de ella.
  // Así Glyph size responde incluso cuando la pista está llena.
  const scale = 1.8;
  const sizeFactor = .35 + .65 * (clamp(Number(design.scale) || 100, 40, 180) - 40) / 140;
  function resizeSlots(slots) {
    return slots.map(([px, py, w, h]) => {
      const nw = w * sizeFactor;
      const nh = h * sizeFactor;
      // Mantener el porcentaje a sangre y no salir de la caja original.
      const ax = px < x ? (x - px) / w
        : px + w > x + width ? (x + width - px) / w : .5;
      const ay = py < y ? (y - py) / h
        : py + h > y + height ? (y + height - py) / h : .5;
      return [px + (w - nw) * ax, py + (h - nh) * ay, nw, nh];
    });
  }
  const base = Math.max(1, Math.sqrt(width * height / count)) * .84;
  // Mantener las proporciones aleatorias aunque se cambie el tamaño.
  const sizes = Array.from({ length: count }, (_, index) => {
    const side = base * scale * (1 + (random() * 2 - 1) * .49 * variation);
    const aspect = 1 + (random() * 2 - 1) * .28 * variation;
    return { index, w: side * Math.sqrt(aspect), h: side / Math.sqrt(aspect) };
  });
  // Colocar primero los grandes y después los pequeños en los huecos.
  const ordered = [...sizes].sort((a, b) => b.w * b.h - a.w * a.h);
  // Aproximadamente un tercio de los glifos se coloca a sangre.
  // El clipPath del cartel recorta lo que sobresale del área gráfica.
  const edgeCount = Math.max(1, Math.round(count * .35));
  const firstEdge = Math.floor(random() * 4);
  function pack(factor, attempt) {
    const rng = createSeededRandom(seed ^ Math.imul(attempt + 1, 17389));
    const placed = [];
    for (const [index, size] of ordered.entries()) {
      const w = Math.min(width * .98, size.w * factor);
      const h = Math.min(height * .98, size.h * factor);
      const edge = index < edgeCount ? (firstEdge + index) % 4 : -1;
      let chosen = null;
      for (let trial = 0; trial < 240; trial++) {
        let px = x + rng() * (width - w);
        let py = y + rng() * (height - h);
        if (edge !== -1) {
          const bleed = .18 + rng() * .16;
          if (edge === 0) px = x - w * bleed;
          if (edge === 1) px = x + width - w * (1 - bleed);
          if (edge === 2) py = y - h * bleed;
          if (edge === 3) py = y + height - h * (1 - bleed);
        } else if (placed.length && trial % 3 === 1) {
          const [ox, oy, ow, oh] = placed[Math.floor(rng() * placed.length)].rect;
          const direction = Math.floor(rng() * 4);
          // Separación cero: los glifos pueden tocarse sin superponerse.
          if (direction < 2) {
            px = direction === 0 ? ox - w : ox + ow;
            py = oy - h * .65 + rng() * (oh + h * .3);
          } else {
            py = direction === 2 ? oy - h : oy + oh;
            px = ox - w * .65 + rng() * (ow + w * .3);
          }
        }
        if (edge === -1 && (px < x || py < y || px + w > x + width || py + h > y + height)) continue;
        const rect = [px, py, w, h];
        if (placed.some(item => rectsOverlap(item.rect, rect))) continue;
        chosen = rect;
        break;
      }
      if (!chosen) return null;
      placed.push({ index: size.index, rect: chosen });
    }
    return placed.sort((a, b) => a.index - b.index).map(item => item.rect);
  }
  // Si no caben todos, recalcular TODA la pista con una escala menor.
  // Nunca añadir glifos sobrantes en filas ni sobre una posición ya ocupada.
  for (let attempt = 0; attempt < 12; attempt++) {
    const result = pack(Math.pow(.86, attempt), attempt);
    if (result) return resizeSlots(result);
  }
  // Reserva para densidades extremas: subdivisiones irregulares independientes.
  // No se mezcla esta distribución con posiciones de intentos anteriores.
  const cells = [];
  function split(box, n) {
    if (n === 1) { cells.push(box); return; }
    const [bx, by, bw, bh] = box;
    const alongX = bw / bh > 1.65 ? true : bw / bh < .61 ? false : random() < .5;
    const first = clamp(Math.round(n * (.36 + random() * .28)), 1, n - 1);
    const ratio = first / n;
    const cut = ratio + (random() - .5) * Math.min(ratio, 1 - ratio) * .45;
    if (alongX) {
      split([bx, by, bw * cut, bh], first);
      split([bx + bw * cut, by, bw * (1 - cut), bh], n - first);
    } else {
      split([bx, by, bw, bh * cut], first);
      split([bx, by + bh * cut, bw, bh * (1 - cut)], n - first);
    }
  }
  split(area, count);
  const smallest = Math.min(...cells.map(cell => Math.min(cell[2], cell[3])));
  const uniform = Math.min(smallest, base * scale) * .9;
  return resizeSlots(cells.map(([bx, by, bw, bh], index) => {
    const size = sizes[index];
    const w = variation ? Math.min(bw, size.w) * .9 : uniform;
    const h = variation ? Math.min(bh, size.h) * .9 : uniform;
    let px = bx + random() * (bw - w);
    let py = by + random() * (bh - h);
    // En el caso extremo, desplazar las celdas del borde hacia fuera.
    const edges = [];
    if (Math.abs(bx - x) < 1e-6) edges.push(0);
    if (Math.abs(bx + bw - x - width) < 1e-6) edges.push(1);
    if (Math.abs(by - y) < 1e-6) edges.push(2);
    if (Math.abs(by + bh - y - height) < 1e-6) edges.push(3);
    if (edges.length) {
      const edge = edges[Math.floor(random() * edges.length)];
      const bleed = .18 + random() * .16;
      if (edge === 0) px = x - w * bleed;
      if (edge === 1) px = x + width - w * (1 - bleed);
      if (edge === 2) py = y - h * bleed;
      if (edge === 3) py = y + height - h * (1 - bleed);
    }
    return [px, py, w, h];
  }));
}

// EFECTOS SVG INDEPENDIENTES, CON GRANO LIMITADO A LA SILUETA
function addEffects(defs, id, blur, noise, contrast = 100, glyph = false) {
  if (!blur && !noise && contrast === 100) return null;
  const filter = svg("filter", {id, x: "-30%", y: "-30%", width: "160%", height: "160%", "color-interpolation-filters": "sRGB"});
  let input = "SourceGraphic";
  if (contrast !== 100) {
    const transfer = svg("feComponentTransfer", {in: input, result: "contrast"});
    for (const channel of ["R", "G", "B"]) transfer.append(svg(`feFunc${channel}`, {type: "linear", slope: contrast / 100, intercept: (1 - contrast / 100) / 2}));
    filter.append(transfer); input = "contrast";
  }
  if (noise > 0) {
    filter.append(svg("feTurbulence", {type: "fractalNoise", baseFrequency: glyph ? .035 : .7, numOctaves: 3, seed: 8, result: "noise"}));
    filter.append(svg("feColorMatrix", {in: "noise", type: "matrix", values: ".333 .333 .334 0 0 .333 .333 .334 0 0 .333 .333 .334 0 0 0 0 0 0 1", result: "grayNoise"}));
    filter.append(svg("feComposite", {in: "grayNoise", in2: input, operator: "in", result: "maskedNoise"}));
    filter.append(svg("feComposite", {in: input, in2: "maskedNoise", operator: "arithmetic", k1: 0, k2: 1 - noise / 180, k3: noise / 180, k4: 0, result: "grain"}));
    input = "grain";
  }
  if (blur > 0) filter.append(svg("feGaussianBlur", {in: input, stdDeviation: glyph ? blur * 4 : blur / 3}));
  defs.append(filter);
  return `url(#${id})`;
}

function svg(tag, attributes = {}, text = null) {
  const node = document.createElementNS(svgNS, tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  if (text !== null) node.textContent = text;
  return node;
}

function readState() {
  try {
    const data = JSON.parse(sessionStorage.getItem(storageKey) || "null");
    if (!data || !Array.isArray(data.project?.tracks)) return null;
    if (data.query !== location.search) return null;
    return data;
  } catch { return null; }
}

const archiveMode = new URLSearchParams(location.search).get("archive-view") === "1";
const backURL = `composition.html${location.search}`;
$("#artwork-back").href = backURL;
$("#artwork-nav").href = backURL;

// Limitar los eventos expandidos por los bucles antes de abrir composiciones públicas.
function archiveWithinLimits(project) {
  if (!Array.isArray(project.tracks) || project.tracks.length > 32 || !Number.isInteger(project.measureCount) || project.measureCount < 1 || project.measureCount > 512) return false;
  let notes = 0, events = 0;
  const end = project.measureCount * beatsPerMeasure;
  for (const track of project.tracks) {
    notes += track.notes.length;
    if (notes > 10000) return false;
    if (!track.notes.length) continue;
    const duration = track.notes.reduce((max,note) => Math.max(max,note.beat + getNoteDurationBeats(note)),0);
    events += track.notes.length * (track.loop && duration > 0 ? Math.ceil(end / duration) : 1);
    if (!Number.isFinite(events) || events > 50000) return false;
  }
  return true;
}

// El visor recibe una copia independiente; nunca escribe en el proyecto abierto.
function archiveData(record) {
  if (!record || !["A", "B"].includes(record.layout) || !Array.isArray(record.project?.tracks)) throw new Error("Invalid artwork");
  const source = record.project;
  if (source.tracks.length > 32 || !Number.isInteger(source.measureCount) || source.measureCount < 1 || source.measureCount > 512) throw new Error("Unsupported composition size");
  const number = (value, fallback, min, max) => Number.isFinite(value) ? clamp(value, min, max) : fallback;
  const label = (value, fallback) => typeof value === "string" && value.trim() ? value.slice(0, 150) : fallback;
  const colour = value => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : "#d8c780";
  const ids = new Set();
  let noteCount = 0;
  const tracks = source.tracks.map((track, i) => {
    if (!track || !Array.isArray(track.notes) || !/^track-\d{1,8}$/.test(track.id) || ids.has(track.id)) throw new Error("Invalid track");
    ids.add(track.id);
    noteCount += track.notes.length;
    if (noteCount > 10000) throw new Error("Too many notes");
    const instrument = ["Piano", "Drums", "Guitar", "Bass"].includes(track.instrument) ? track.instrument : "Piano";
    const notes = track.notes.filter(note => note && (instrument === "Drums" ? /^[1-5]$/ : /^[A-Gc]$/).test(note.key) && typeof note.key === "string" && Number.isFinite(note.beat) && note.beat >= 0 && note.beat < source.measureCount * beatsPerMeasure).map(note => ({key:note.key, beat:note.beat, duration:number(note.duration,0,0,100), accidental:[-1,1].includes(note.accidental) ? note.accidental : 0, octaveOffset:Math.round(number(note.octaveOffset,0,-3,3))}));
    return {id:track.id, name:label(track.name, `Track ${i+1}`), instrument, color:colour(track.color), volume:number(track.volume,80,0,100), duration:number(track.duration,0,0,100), loop:track.loop === true, notes};
  });
  const original = record.design || {};
  const design = {layout:record.layout, background:colour(original.background), schemaVersion:3, animate:original.animate !== false};
  for (const [key, min, max] of [["reactivity",0,200],["blur",0,20],["noise",0,100],["backgroundBlur",0,20],["backgroundNoise",0,100],["contrast",50,180],["mediaOpacity",0,100]]) design[key] = number(original[key], defaults[key], min, max);
  design.trackComposition = Object.fromEntries(tracks.map(track => {
    const settings = original.trackComposition?.[track.id] || {};
    return [track.id, {density:number(settings.density,12,0,maxGlyphsPerTrack), scale:number(settings.scale,100,40,180), variation:number(settings.variation,100,0,100), lockSizes:settings.lockSizes === true, opacity:number(settings.opacity,100,0,100), visible:settings.visible !== false}];
  }));
  design.trackReactivity = Object.fromEntries(tracks.map(track => [track.id, number(original.trackReactivity?.[track.id],100,0,200)]));
  const project = {name:label(record.title || source.name,"Untitled composition"), author:label(record.author || source.author,"Unknown author"), measureCount:source.measureCount, tracks};
  if (!archiveWithinLimits(project)) throw new Error("This composition exceeds the playback limit.");
  const repeat = Number.isFinite(record.repeatFromBeat) && record.repeatFromBeat >= 0 && record.repeatFromBeat < source.measureCount * beatsPerMeasure ? record.repeatFromBeat : null;
  return {project, projectKey:`archive-${record.id}`, query:location.search, layout:record.layout, background:design.background, repeatFromBeat:repeat, archiveRecord:{design, media:record.media instanceof Blob ? record.media : null}};
}

if (archiveMode) {
  document.body.classList.add("archive-playback");
  status.textContent = "Loading artwork…";
  playButton.disabled = stopButton.disabled = progress.disabled = true;
  let loaded = false;
  window.addEventListener("message", event => {
    if (loaded || event.origin !== location.origin || event.source !== window.parent || event.data?.type !== "diway:archive-record") return;
    loaded = true;
    try { init(archiveData(event.data.record)); status.textContent = ""; }
    catch (error) { console.error(error); status.textContent = `Could not open artwork: ${error.message}`; }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") window.parent.postMessage({type:"diway:archive-close"}, location.origin);
  });
} else {
  const state = readState();
  if (state) init(state);
  else {
    status.textContent = "Open See the Artwork from the Composition Tool to generate a poster.";
    document.querySelectorAll(".artwork button, .artwork input").forEach(control => control.disabled = true);
    scene.append(svg("rect", { width:210, height:297, fill:"#faf8f3" }));
  }
}

function init(data) {
  const project = data.project;
  const tracks = project.tracks;
  const audio = createAudioPlayer();
  const secondsPerBeat = 60 / tempo;
  let layout = Object.hasOwn(layouts, data.layout) ? data.layout : "A";
  const designKey = `di-way-design-${data.projectKey}`;
  let savedDesign = data.archiveRecord?.design || {};
  if (!archiveMode) try { savedDesign = JSON.parse(localStorage.getItem(designKey) || sessionStorage.getItem(designKey) || "{}") || {}; } catch {}
  const design = { ...defaults, ...savedDesign };
  delete design.padding; // Eliminar el espaciado guardado de versiones anteriores.
  if (!savedDesign.schemaVersion && savedDesign.density === 12) savedDesign.density = 24;
  // Los valores globales antiguos solo se utilizan para migrar proyectos.
  for (const key of ["density", "scale", "variation", "lockSizes", "trackComposition", "opacity", "schemaVersion"]) {
    delete design[key];
  }
  const trackReactivity = { ...(savedDesign.trackReactivity || {}) };
  delete design.trackReactivity;
  if (Object.hasOwn(layouts, savedDesign.layout)) layout = savedDesign.layout;
  delete design.layout;
  delete design.background;
  let media = null;
  let mediaRequest = 0;
  let mediaFrame = 0;
  let mediaImage = null;
  const designDialog = $("#artwork-design");
  const designButton = $("#artwork-settings");
  const mediaStatus = $("#artwork-media-status");
  const videoCanvas = document.createElement("canvas");
  let background = /^#[0-9a-f]{6}$/i.test(savedDesign.background || data.background) ? (savedDesign.background || data.background) : "#121010";
  const mediaKey = `background:${data.projectKey}`;
  let mediaWrite = Promise.resolve();
  let mediaSaveError = false;
  let beat = 0;
  let isPlaying = false;
  let isLoading = false;
  let requestId = 0;
  let frame = 0;
  let renderedMeasure = -1;
  let exporting = false;
  let recording = null;
  let recordingStarting = false;
  let lastRecordingPreview = -Infinity;
  let pendingMedia = Promise.resolve();
  const shapeEntries = [];
  const levels = new Map(tracks.map(track => [track.id, track.volume / 100]));

  setMeasureCount(project.measureCount);
  const endBeat = totalBeats;
  const visibleBeats = Math.min(endBeat, beatsPerMeasure * 2);
  const entries = tracks.map(track => ({ track, events: getTrackPlaybackEvents(track) }));
  const activeEntries = entries.filter(entry => entry.events.length);
  const trackComposition = createTrackComposition(entries, activeEntries, savedDesign, layout);
  const scoreViews = [];
  const glyphLayers = new Map();
  const appearanceControls = new Map();

  // VISIBILIDAD Y OPACIDAD EXCLUSIVAS DE LOS GLIFOS DE CADA PISTA
  function layerOpacity(settings) {
    return settings.visible ? settings.opacity / 100 : 0;
  }

  function syncTrackAppearance(trackId) {
    const settings = trackComposition[trackId];
    const controls = appearanceControls.get(trackId);
    if (!settings || !controls) return;
    const { eye, opacity, output, name } = controls;
    eye.setAttribute("aria-pressed", String(settings.visible));
    eye.title = `${settings.visible ? "Hide" : "Show"} ${name} glyphs`;
    const [openEye, closedEye] = eye.querySelectorAll("svg");
    openEye.toggleAttribute("hidden", !settings.visible);
    closedEye.toggleAttribute("hidden", settings.visible);
    opacity.value = settings.opacity;
    output.textContent = `${settings.opacity}%`;
    glyphLayers.get(trackId)?.setAttribute("opacity", layerOpacity(settings));
  }
  const repeatFromBeat = data.repeatFromBeat ?? null;

  progress.max = endBeat;
  backgroundInput.value = background;
  playButton.disabled = !activeEntries.length;
  stopButton.disabled = !activeEntries.length;
  progress.disabled = !activeEntries.length;

  // TRANSFERENCIA DE LOS CAMBIOS A LA COMPOSICIÓN
  function saveState() {
    if (archiveMode) return;
    data.layout = layout;
    data.background = background;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(data));
      localStorage.setItem(designKey, JSON.stringify({ ...design, trackComposition, trackReactivity, layout, background, schemaVersion: 3 }));
    }
    catch (error) { console.error(error); status.textContent = "Could not save artwork changes in this tab."; }
  }

  async function backToComposition(event) {
    event.preventDefault();
    if (archiveMode) return;
    if (recording || recordingStarting) { status.textContent = "Stop recording before leaving."; return; }
    saveState();
    await Promise.all([mediaReady, pendingMedia]);
    await mediaWrite;
    if (mediaSaveError && !window.confirm("The background could not be saved. Leave anyway?")) return;
    try {
      sessionStorage.setItem(returnKey, JSON.stringify({ projectKey: data.projectKey, project }));
    } catch (error) {
      console.error(error);
      status.textContent = "Could not transfer the changes. Please check browser storage.";
      return;
    }
    pause();
    location.href = backURL;
  }

  $("#artwork-back").addEventListener("click", backToComposition);
  $("#artwork-nav").addEventListener("click", backToComposition);

  // PARTITURAS LATERALES: SE REUTILIZAN LOS GLIFOS DEL EDITOR
  entries.forEach(({ track }) => {
    const card = document.createElement("article");
    card.className = "artwork__track";
    card.innerHTML = `
      <div class="artwork__track-controls">
        <h2></h2>
        <input type="range" min="0" max="100" step="1">
      </div>
      <div class="artwork__score-window">
        <div class="artwork__staff"></div>
        <div class="artwork__playhead" aria-hidden="true"></div>
      </div>`;
    card.querySelector("h2").textContent = `${track.name} · ${track.instrument}`;
    const volume = card.querySelector('input[type="range"]');
    const name = `${track.name} · ${track.instrument}`;
    const colourRow = document.createElement("div");
    colourRow.className = "artwork__colour-row";
    const colourName = document.createElement("span");
    colourName.textContent = name;
    const colourActions = document.createElement("div");
    colourActions.className = "artwork__colour-actions";
    const eye = document.createElement("button");
    eye.type = "button";
    eye.className = "artwork__visibility";
    eye.setAttribute("aria-label", `Show ${name} glyphs`);
    eye.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" hidden>
        <path d="M3 3l18 18M10.6 5.1A11 11 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.8M6.2 6.2A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2"/>
      </svg>`;
    const color = document.createElement("input");
    color.type = "color";
    colourActions.append(eye, color);
    colourRow.append(colourName, colourActions);
    $("#artwork-colours").append(colourRow);

    const opacityRow = document.createElement("label");
    opacityRow.className = "artwork__field";
    opacityRow.textContent = name;
    const opacityLine = document.createElement("span");
    const opacity = document.createElement("input");
    opacity.type = "range";
    opacity.min = 0;
    opacity.max = 100;
    opacity.setAttribute("aria-label", `${name} glyph opacity`);
    const opacityValue = document.createElement("output");
    opacityLine.append(opacity, opacityValue);
    opacityRow.append(opacityLine);
    $("#artwork-track-opacity").append(opacityRow);
    appearanceControls.set(track.id, { eye, opacity, output: opacityValue, name });
    syncTrackAppearance(track.id);

    eye.addEventListener("click", () => {
      const settings = trackComposition[track.id];
      settings.visible = !settings.visible;
      syncTrackAppearance(track.id);
      saveState();
    });
    opacity.addEventListener("input", () => {
      trackComposition[track.id].opacity = Number(opacity.value);
      syncTrackAppearance(track.id);
      saveState();
    });
    const reactRow = document.createElement("label");
    reactRow.className = "artwork__field";
    reactRow.textContent = `${track.name} · ${track.instrument}`;
    const reactLine = document.createElement("span");
    const react = document.createElement("input");
    react.type = "range";
    react.min = 0;
    react.max = 200;
    react.value = trackReactivity[track.id] ?? 100;
    const reactValue = document.createElement("output");
    reactValue.textContent = `${react.value}%`;
    reactLine.append(react, reactValue);
    reactRow.append(reactLine);
    $("#artwork-reactivity").append(reactRow);
    react.addEventListener("input", () => {
      trackReactivity[track.id] = Number(react.value);
      reactValue.textContent = `${react.value}%`;
      updateAxes(!isPlaying);
      saveState();
    });
    react.dataset.trackReactivity = track.id;
    const staff = card.querySelector(".artwork__staff");
    volume.value = track.volume;
    volume.setAttribute("aria-label", `${track.name} volume`);
    volume.title = `${track.volume}%`;
    color.value = track.color;
    color.setAttribute("aria-label", `${track.name} color`);
    staff.style.width = `${endBeat / visibleBeats * 100}%`;
    staff.style.setProperty("--rows", track.instrument === "Drums" ? 5 : 8);
    staff.style.setProperty("--bar-width", `${100 / measureCount}%`);
    staff.style.setProperty("--track-color", track.color);
    $("#artwork-tracks").append(card);
    renderNotes(staff, track);
    scoreViews.push({ staff, playhead: card.querySelector(".artwork__playhead") });

    volume.addEventListener("input", () => {
      track.volume = Number(volume.value);
      volume.title = `${track.volume}%`;
      audio.syncVolumes();
      if (!isPlaying) updateAxes(true);
      saveState();
    });
    color.addEventListener("input", () => {
      track.color = color.value;
      staff.style.setProperty("--track-color", track.color);
      shapeEntries.filter(shape => shape.track === track).forEach(shape => {
        shape.group.setAttribute("fill", track.color);
      });
      saveState();
    });
  });

  // ELEMENTOS TIPOGRÁFICOS DEL CARTEL
  function addText(parent, text, x, y, size, family, weight, maxWidth, anchor = "start") {
    const element = svg("text", {
      x, y, "font-size": size, "font-family": family,
      "font-weight": weight, fill: "#121010", "text-anchor": anchor
    }, text);
    parent.append(element);
    if (element.getComputedTextLength() > maxWidth) {
      element.setAttribute("textLength", maxWidth);
      element.setAttribute("lengthAdjust", "spacingAndGlyphs");
    }
  }

  function addInformation() {
    if (layout === "Screen") {
      // Etiqueta negra compacta y logotipo vectorial blanco.
      const label = svg("g", { "data-poster-information": "true" });
      label.append(svg("rect", {
        x: 2, y: 2, width: 18, height: 11, fill: "#121010"
      }));
      const logo = svg("svg", {
        x: 4, y: 4, width: 14, height: 7,
        viewBox: "0 0 67 34", preserveAspectRatio: "xMidYMid meet"
      });
      logo.append(svg("path", {
        d: screenLogoPath,
        fill: "#ffffff",
        "data-screen-logo": "true"
      }));
      label.append(logo);
      scene.append(label);
      return;
    }
    const title = (project.name || "Untitled composition").toUpperCase();
    const author = project.author || "Unknown author";
    const group = svg("g", { "data-poster-information": "true", transform: layout === "A" ? "translate(9 289) rotate(-90)" : "translate(5 267)" });
    scene.append(group);
    group.append(svg("image", { href: logoURL, x: 0, y: 0, width: 15, height: 7.6, "data-poster-logo": "true" }));
    if (layout === "A") {
      addText(group, title, 20, 6, 6.4, "Bitcount Prop Single", 700, 205);
      addText(group, author, 20, 11, 3.4, "Inter", 400, 205);
      addText(group, "DI-WAY PROJECT", 281, 6, 3.2, "Inter", 400, 45, "end");
    } else {
      addText(group, title, 0, 16, 6.4, "Bitcount Prop Single", 700, 195);
      addText(group, author, 0, 22, 3.4, "Inter", 400, 137);
      addText(group, "DI-WAY PROJECT", 200, 22, 3.2, "Inter", 400, 48, "end");
    }
  }

  // SELECCIONAR NOTAS REALES DE LA VENTANA MUSICAL
  function getWindowEvents(entry, start) {
    const end = start + beatsPerMeasure * 4;
    const selected = entry.events.filter(event => event.beat < end && event.beat + event.durationBeats > start);
    if (selected.length) return selected;
    // Mantener una referencia visual de la pista durante sus silencios.
    const previous = entry.events.filter(event => event.beat < start).at(-1);
    return [previous || entry.events[0]].filter(Boolean);
  }

  function addGlyph(parent, track, note, slot, effect) {
    const [x, y, w, h] = slot;
    const d = ["1", "2", "3"].includes(note.key) ? 0 : clamp(Number(note.duration) || 0, 0, 100);
    // La duración influye en la proporción del cartel sin convertirlo en otra partitura.
    const expansion = Math.min(d * 2, 200);
    const width = 600 * (1 + expansion / 200);
    const group = svg("svg", {
      x, y, width: w, height: h, overflow: "hidden", "data-track": track.id,
      viewBox: `0 0 ${width} 600`, preserveAspectRatio: "xMidYMid meet", fill: track.color
    });
    const path = svg("path", {
      transform: "translate(0 600) scale(1 -1)"
    });
    const content = svg("g", effect ? {filter: effect} : {});
    content.append(path);
    group.append(content);
    parent.append(group);
    shapeEntries.push({ track, group, path, key: note.key, expansion, lastRound: -1 });
  }

  // FONDO MULTIMEDIA: SIN SUBIR ARCHIVOS A NINGÚN SERVIDOR
  function videoFrame(fullResolution = false) {
    if (media?.type !== "video" || media.element.readyState < 2) return null;
    const video = media.element;
    const scale = Math.min(1, (fullResolution ? 1920 : recording ? 480 : 960) / Math.max(video.videoWidth, video.videoHeight));
    const width = Math.max(1, Math.round(video.videoWidth * scale));
    const height = Math.max(1, Math.round(video.videoHeight * scale));
    if (videoCanvas.width !== width) videoCanvas.width = width;
    if (videoCanvas.height !== height) videoCanvas.height = height;
    videoCanvas.getContext("2d").drawImage(video, 0, 0, videoCanvas.width, videoCanvas.height);
    return videoCanvas.toDataURL("image/jpeg", .88);
  }

  function updateMediaFrame(now) {
    if (media?.type !== "video" || !mediaImage || now - mediaFrame < (recording ? 100 : 50)) return;
    const image = videoFrame();
    if (image) { mediaImage.setAttribute("href", image); mediaFrame = now; }
  }

  function clearMedia(persist = true) {
    mediaRequest++;
    if (media?.type === "video") media.element.pause();
    if (media) URL.revokeObjectURL(media.url);
    media = null;
    mediaStatus.textContent = "No media selected.";
    if (persist) queueMediaWrite(() => deleteRecord("media", mediaKey));
    renderPoster();
  }

  $("#artwork-media-upload").addEventListener("click", () => $("#artwork-media-file").click());
  $("#artwork-media-remove").addEventListener("click", () => clearMedia());
  function queueMediaWrite(action) {
    mediaWrite = mediaWrite.catch(() => {}).then(action).then(() => { mediaSaveError = false; }).catch(error => {
      mediaSaveError = true;
      console.error(error);
      mediaStatus.textContent = "Media could not be saved in this browser: " + error.message;
    });
    return mediaWrite;
  }
  async function loadMedia(file, persist = true) {
    if (!file) return;
    const request = ++mediaRequest;
    const url = URL.createObjectURL(file);
    try {
      const type = file.type.startsWith("video/") ? "video" : "image";
      const element = type === "video" ? document.createElement("video") : new Image();
      if (type === "video") {
        element.muted = true; element.loop = true; element.playsInline = true; element.preload = "auto";
        await new Promise((resolve, reject) => {
          element.onloadeddata = resolve;
          element.onerror = () => reject(new Error("Unsupported video format"));
          element.src = url;
        });
      } else {
        element.src = url; await element.decode();
      }
      if (request !== mediaRequest) { URL.revokeObjectURL(url); return; }
      if (media?.type === "video") media.element.pause();
      if (media) URL.revokeObjectURL(media.url);
      media = { type, element, url, file };
      if (type === "video" && isPlaying) element.play().catch(() => {});
      mediaStatus.textContent = file.name || "Saved background";
      if (persist) await queueMediaWrite(() => writeRecord("media", mediaKey, file));
      renderPoster();
    } catch (error) {
      URL.revokeObjectURL(url);
      if (request === mediaRequest) { mediaStatus.textContent = error.message; if (archiveMode) status.textContent = "Background unavailable: " + error.message; }
    }
  }
  $("#artwork-media-file").addEventListener("change", event => {
    const file = event.target.files[0]; event.target.value = "";
    pendingMedia = loadMedia(file);
  });
  const restoreMediaRequest = mediaRequest;
  const mediaReady = (archiveMode ? Promise.resolve(data.archiveRecord?.media) : readRecord("media", mediaKey)).then(file => {
    if (file && mediaRequest === restoreMediaRequest) return loadMedia(file, false);
  }).catch(error => { mediaStatus.textContent = "Saved media unavailable: " + error.message; if (archiveMode) status.textContent = mediaStatus.textContent; });

  // COMPOSICIÓN GRÁFICA DETERMINISTA
  function renderPoster() {
    const { area } = layouts[layout];
    const [x, y, width, height] = area;
    const screen = layout === "Screen";
    const pageWidth = screen ? 320 : 210;
    const pageHeight = screen ? 180 : 297;
    [poster, $("#artwork-enlarged")].forEach(element => element.setAttribute("viewBox", `0 0 ${pageWidth} ${pageHeight}`));
    poster.parentElement.classList.toggle("is-screen", screen);
    dialog.classList.toggle("is-screen", screen);
    $("#artwork-fullscreen").hidden = !screen;
    renderedMeasure = Math.min(measureCount - 1, Math.floor(beat / beatsPerMeasure));
    shapeEntries.length = 0;
    glyphLayers.clear();
    scene.replaceChildren(svg("rect", { width: pageWidth, height: pageHeight, fill: "#faf8f3" }));
    const defs = svg("defs");
    const clip = svg("clipPath", { id: "artwork-clip" });
    clip.append(svg("rect", { x, y, width, height }));
    defs.append(clip);
    const artwork = svg("g", { "clip-path": "url(#artwork-clip)" });
    const backgroundGroup = svg("g");
    backgroundGroup.append(svg("rect", { x, y, width, height, fill: background }));
    const bgEffect = addEffects(defs, "background-effects", design.backgroundBlur, design.backgroundNoise, design.contrast);
    if (bgEffect) backgroundGroup.setAttribute("filter", bgEffect);
    artwork.append(backgroundGroup);
    scene.append(defs, artwork);
    mediaImage = null;
    if (media) {
      const href = media.type === "video" ? videoFrame() : media.url;
      if (href) {
        mediaImage = svg("image", {x, y, width, height, href, preserveAspectRatio: "xMidYMid slice", opacity: design.mediaOpacity / 100, "data-poster-media": "true"});
        backgroundGroup.append(mediaImage);
      }
    }
    // El filtro se aplica a cada glifo dentro de su propia celda recortada.
    const effect = addEffects(defs, "glyph-effects", design.blur, design.noise, 100, true);
    const glyphs = svg("g");
    artwork.append(glyphs);
    if (activeEntries.length) {
      const offset = (layout === "B" ? 1 : 0) + renderedMeasure;
      activeEntries.forEach((_, layer) => {
        const trackIndex = (layer + offset) % activeEntries.length;
        const entry = activeEntries[trackIndex];
        const pool = getWindowEvents(entry, renderedMeasure * beatsPerMeasure);
        const settings = trackComposition[entry.track.id];
        if (!settings.density) return;
        const layerGroup = svg("g", { opacity: layerOpacity(settings), "data-glyph-layer": entry.track.id });
        glyphLayers.set(entry.track.id, layerGroup);
        glyphs.append(layerGroup);
        trackSlots(settings.density, area, trackIndex, layout, settings, renderedMeasure).forEach((slot, index) => {
          const event = pool[(index + renderedMeasure) % pool.length];
          if (event) addGlyph(layerGroup, entry.track, event.note, slot, effect);
        });
      });
    } else {
      artwork.append(svg("text", {x: x + width / 2, y: y + height / 2, "font-family": "Inter", "font-size": 5, "text-anchor": "middle", fill: "#ffffff"}, "No notes yet"));
    }
    addInformation();
    layoutButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.layout === layout)));
    $('[data-export="archive"]').disabled = layout === "Screen";
    updateAxes(!isPlaying);
  }

  // REACTIVIDAD: ROND Y TRZO SEGÚN EL NIVEL SONORO DE CADA TRACK
  function updateAxes(immediate = false) {
    tracks.forEach(track => {
      const volume = clamp(track.volume / 100, 0, 1);
      const rms = audio.getTrackLevel(track.id);
      const sensitivity = design.reactivity / 100 * (trackReactivity[track.id] ?? 100) / 100;

      // El analizador mide después del volumen: normalizar antes de aplicar el límite.
      const intensity = volume > 0 ? Math.max(0, rms) / volume : 0;
      // Los WAV de guitarra tienen una intensidad menor que los demás instrumentos.
      // Compensar únicamente la señal visual, sin alterar el volumen del audio.
      const peak = track.instrument === "Guitar" ? .009 : .06;
      const normalized = intensity * (.06 / peak);
      const signal = clamp((1 - Math.exp(-normalized * 22)) / (1 - Math.exp(-.06 * 22)), 0, 1);
      const target = isPlaying && design.animate
        ? volume * clamp(1 + (signal - 1) * sensitivity, 0, 1)
        : volume;
      const previous = levels.get(track.id) ?? target;
      const smoothing = target > previous ? .65 : .30;

      // Llegar al extremo real durante los picos, con una bajada suave.
      const next = immediate || target === 1 || volume === 0
        ? target
        : previous + (target - previous) * smoothing;
      levels.set(track.id, clamp(next, 0, volume));
    });
    const cache = new Map();
    shapeEntries.forEach(shape => {
      const level = levels.get(shape.track.id) ?? 0;
      const round = Math.round(level * 100) * 10;
      // En DI-WAY, TRZO = 0 es el relleno completo; TRZO = 1000 es el contorno.
      const stroke = 1000 - round;
      if (shape.lastRound === round) return;
      const key = `${shape.key}:${round}:${shape.expansion}`;
      if (!cache.has(key)) cache.set(key, glyphPath(shape.key, round, stroke, shape.expansion));
      shape.path.setAttribute("d", cache.get(key));
      shape.path.setAttribute("data-round", round);
      shape.path.setAttribute("data-stroke", stroke);
      shape.lastRound = round;
    });
  }

  // REPRODUCTOR Y PLAYHEAD DE LAS PARTITURAS
  function formatTime(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function renderPosition() {
    progress.value = beat;
    $("#artwork-time").textContent = `${formatTime(beat * secondsPerBeat)} / ${formatTime(endBeat * secondsPerBeat)}`;
    const start = clamp(Math.floor(beat / beatsPerMeasure) * beatsPerMeasure, 0, endBeat - visibleBeats);
    scoreViews.forEach(({ staff, playhead }) => {
      staff.style.transform = `translateX(${-start / endBeat * 100}%)`;
      playhead.style.left = `${(beat - start) / visibleBeats * 100}%`;
    });
    const measure = Math.min(measureCount - 1, Math.floor(beat / beatsPerMeasure));
    if (measure !== renderedMeasure && (!isPlaying || design.animate)) renderPoster();
    else updateAxes(!isPlaying);
  }

  function updateButtons() {
    const active = isPlaying || isLoading;
    const [play, pauseIcon] = playButton.querySelectorAll("svg");
    play.toggleAttribute("hidden", active);
    pauseIcon.toggleAttribute("hidden", !active);
    playButton.classList.toggle("is-playing", active);
    playButton.setAttribute("aria-label", isLoading ? "Cancel loading" : active ? "Pause" : "Play");
    playButton.setAttribute("aria-busy", String(isLoading));
  }

  function animate() {
    if (!isPlaying) return;
    beat = clamp(audio.getBeat(), 0, endBeat);
    const now = performance.now();
    try {
      // Evitar calcular los mismos contornos a 60 FPS mientras se capturan a 30 FPS.
      if (!recording || now - lastRecordingPreview >= 1000 / recordingFPS - 2 || beat >= endBeat) {
        lastRecordingPreview = now;
        renderPosition();
        updateMediaFrame(now);
      }
      if (beat >= endBeat) { pause(); if (recording) stopRecording(); return; }
      frame = requestAnimationFrame(animate);
    } catch (error) {
      console.error(error);
      if (recording) stopRecording("Animation interrupted: " + error.message);
      isPlaying = false;
      audio.stop();
      if (media?.type === "video") media.element.pause();
      updateButtons();
      status.textContent = "Animation interrupted: " + error.message;
    }
  }

  function pause() {
    if (isPlaying) beat = clamp(audio.getBeat(), 0, endBeat);
    requestId++;
    isPlaying = false;
    isLoading = false;
    cancelAnimationFrame(frame);
    audio.stop();
    if (media?.type === "video") media.element.pause();
    updateButtons();
    renderPosition();
  }

  async function play() {
    if (isPlaying || isLoading || !activeEntries.length) return;
    if (beat >= endBeat) beat = 0;
    const request = ++requestId;
    isLoading = true;
    status.textContent = "Loading audio…";
    updateButtons();
    try {
      await audio.unlock();
      if (request !== requestId) return;
      const events = await audio.prepare(tracks, secondsPerBeat);
      if (request !== requestId) return;
      // Artwork y Archive: repetir la composición completa desde el primer compás.
      audio.start(events, beat, secondsPerBeat, { endBeat, repeatFromBeat: 0 });
      isLoading = false;
      isPlaying = true;
      if (media?.type === "video") media.element.play().catch(() => {});
      status.textContent = "";
      updateButtons();
      animate();
    } catch (error) {
      if (request !== requestId) return;
      pause();
      status.textContent = `Could not start playback: ${error.message}`;
      console.error(error);
    }
  }

  playButton.addEventListener("click", () => {
    if (isPlaying || isLoading) { pause(); status.textContent = ""; }
    else play();
  });
  stopButton.addEventListener("click", () => { if (recording) stopRecording(); pause(); beat = 0; if (media?.type === "video") { media.element.currentTime = 0; media.element.addEventListener("seeked", renderPoster, { once: true }); } renderPoster(); renderPosition(); status.textContent = ""; });
  progress.addEventListener("input", () => {
    const nextBeat = Number(progress.value);
    pause();
    beat = nextBeat;
    renderPosition();
    status.textContent = "";
  });
  window.addEventListener("pagehide", pause);

  // LAYOUTS, FONDO Y ZOOM
  layoutButtons.forEach(button => button.addEventListener("click", () => {
    if (recording || recordingStarting) return;
    layout = button.dataset.layout;
    renderPoster();
    saveState();
  }));
  backgroundInput.addEventListener("input", () => {
    background = backgroundInput.value;
    renderPoster();
    saveState();
  });
  // PANEL DE AJUSTES: NO BLOQUEA EL CARTEL MIENTRAS SE EDITA
  const controls = [...designDialog.querySelectorAll("[data-design]")];
  const trackSelect = $("#artwork-composition-track");
  const trackControls = [...designDialog.querySelectorAll("[data-track-design]")];

  tracks.forEach(track => {
    const option = document.createElement("option");
    option.value = track.id;
    option.textContent = `${track.name} · ${track.instrument}`;
    trackSelect.append(option);
  });
  trackSelect.disabled = !tracks.length;
  if (activeEntries.length) trackSelect.value = activeEntries[0].track.id;

  function syncTrackControls() {
    const settings = trackComposition[trackSelect.value];
    trackControls.forEach(input => {
      const key = input.dataset.trackDesign;
      input.disabled = !settings || (key === "variation" && settings.lockSizes);
      const value = settings?.[key] ?? compositionDefaults[key];
      if (input.type === "checkbox") input.checked = value;
      else {
        input.value = value;
        input.nextElementSibling.textContent = input.value;
      }
    });
  }

  trackSelect.addEventListener("change", syncTrackControls);
  trackControls.forEach(input => input.addEventListener("input", () => {
    const settings = trackComposition[trackSelect.value];
    if (!settings) return;
    settings[input.dataset.trackDesign] = input.type === "checkbox" ? input.checked : Number(input.value);
    syncTrackControls();
    renderPoster();
    saveState();
  }));
  syncTrackControls();

  function syncControls() {
    controls.forEach(input => {
      const value = design[input.dataset.design];
      if (input.type === "checkbox") input.checked = value;
      else { input.value = value; input.nextElementSibling.textContent = input.value; }
    });
  }
  controls.forEach(input => input.addEventListener("input", () => {
    design[input.dataset.design] = input.type === "checkbox" ? input.checked : Number(input.value);
    if (input.type !== "checkbox") input.nextElementSibling.textContent = input.value;
    renderPoster(); saveState();
  }));
  syncControls();
  designButton.addEventListener("click", () => {
    if (designDialog.open) designDialog.close();
    else { designDialog.show(); designButton.setAttribute("aria-expanded", "true"); }
  });
  $("#artwork-design-close").addEventListener("click", () => designDialog.close());
  designDialog.addEventListener("close", () => designButton.setAttribute("aria-expanded", "false"));
  document.addEventListener("keydown", event => { if (event.key === "Escape" && designDialog.open && !dialog.open) designDialog.close(); });
  $("#artwork-design-reset").addEventListener("click", () => {
    Object.assign(design, defaults);
    Object.assign(trackComposition, createTrackComposition(entries, activeEntries, {}, layout));
    tracks.forEach(track => syncTrackAppearance(track.id));
    syncTrackControls();
    designDialog.querySelectorAll("[data-track-reactivity]").forEach(input => {
      trackReactivity[input.dataset.trackReactivity] = 100;
      input.value = 100;
      input.nextElementSibling.textContent = "100%";
    });
    syncControls(); renderPoster(); saveState();
  });
  // AMPLIACIÓN Y PANTALLA COMPLETA DEL LIENZO
  const projection = dialog.querySelector(".artwork__zoom-inner");
  const fullscreenButton = $("#artwork-fullscreen");

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === projection) {
        await document.exitFullscreen();
      } else {
        await projection.requestFullscreen();
      }
      status.textContent = "";
    } catch (error) {
      status.textContent = "Fullscreen unavailable: " + error.message;
      console.error(error);
    }
  }

  $("#artwork-zoom").addEventListener("click", () => {
    if (designDialog.open) designDialog.close();
    dialog.showModal();
    if (layout === "Screen") toggleFullscreen();
  });

  fullscreenButton.addEventListener("click", toggleFullscreen);

  document.addEventListener("fullscreenchange", () => {
    const active = document.fullscreenElement === projection;
    fullscreenButton.setAttribute("aria-pressed", String(active));
    fullscreenButton.setAttribute("aria-label", active ? "Exit fullscreen" : "Fullscreen projection");
    if (!active && dialog.open && layout === "Screen") fullscreenButton.focus({ preventScroll: true });
  });

  dialog.addEventListener("cancel", event => {
    if (document.fullscreenElement === projection) {
      event.preventDefault();
      document.exitFullscreen().catch(console.error);
    }
  });

  dialog.addEventListener("close", () => {
    if (document.fullscreenElement === projection) {
      document.exitFullscreen().catch(console.error);
    }
  });

  $("#artwork-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

  // EXPORTACIÓN DEL FOTOGRAMA ACTUAL CON LAS FUENTES INCRUSTADAS
  let exportAssets;
  function toDataURL(url) {
    return fetch(url).then(response => {
      if (!response.ok) throw new Error(`Could not load ${url}`);
      return response.blob();
    }).then(blob => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    }));
  }

  function getExportAssets() {
    if (!exportAssets) exportAssets = Promise.all([
      Promise.all(fontFiles.map(async ([family, filename, weight]) => {
        const url = await toDataURL(asset(`fonts/${filename}`));
        return `@font-face{font-family:"${family}";src:url("${url}") format("truetype");font-weight:${weight};font-style:normal;}`;
      })),
      toDataURL(logoURL)
    ]).catch(error => { exportAssets = null; throw error; });
    return exportAssets;
  }

  function download(blob, extension, capturedLayout) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const name = (project.name || "DI-WAY").replace(/[^a-z0-9_-]+/gi, "-").replace(/^-|-$/g, "") || "DI-WAY";
    link.href = url;
    link.download = `${name}-${capturedLayout}-${Date.now()}.${extension}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function savePoster(png, archive = false) {
    if (archiveMode || exporting || recording || recordingStarting) return;
    if (archive) {
      if (layout === "Screen") { status.textContent = "Only Layout A and B can be published."; return; }
      if (!activeEntries.length) { status.textContent = "Add musical notes before publishing."; return; }
      if (!archiveWithinLimits(project)) { status.textContent = "This composition exceeds the archive size limit."; return; }
      const message = archiveOnline
        ? "Publish this artwork, music and background media publicly? Only publish content you have permission to share."
        : "Save this artwork to the local archive? It will only be visible in this browser.";
      if (!window.confirm(message)) return;
    }
    // Copiar antes de las cargas asíncronas: el cartel no deja de animarse.
    const copy = poster.cloneNode(true);
    const capturedLayout = layout;
    const capturedProject = archive ? structuredClone(project) : null;
    const capturedDesign = archive ? structuredClone({...design, trackComposition, trackReactivity, layout, background, schemaVersion:3}) : null;
    const capturedFile = archive ? media?.file || null : null;
    const screen = capturedLayout === "Screen";
    const pixelWidth = screen ? 1920 : 2480;
    const pixelHeight = screen ? 1080 : 3508;
    const capturedMedia = copy.querySelector("[data-poster-media]");
    const capturedMediaURL = capturedMedia && media?.type === "video" ? videoFrame(true) : capturedMedia?.getAttribute("href");
    const mediaData = capturedMediaURL ? (capturedMediaURL.startsWith("data:") ? Promise.resolve(capturedMediaURL) : toDataURL(capturedMediaURL)) : Promise.resolve(null);
    exporting = true;
    captureButton.disabled = exportButton.disabled = true;
    status.textContent = "Preparing poster…";
    try {
      const [[fonts, logo], mediaURL] = await Promise.all([getExportAssets(), mediaData]);
      if (capturedMedia && mediaURL) capturedMedia.setAttribute("href", mediaURL);
      copy.prepend(svg("style", {}, fonts.join("\n")));
      copy.querySelector("[data-poster-logo]")?.setAttribute("href", logo);
      copy.removeAttribute("class");
      copy.setAttribute("width", png || screen ? String(pixelWidth) : "210mm");
      copy.setAttribute("height", png || screen ? String(pixelHeight) : "297mm");
      const blob = new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml;charset=utf-8" });
      if (archive) {
        const id = crypto.randomUUID();
        const canvas = document.createElement("canvas");
        canvas.width = 480; canvas.height = Math.round(480 * 297 / 210);
        // Miniatura raster: nunca publicar SVG de terceros como documento ejecutable.
        const thumbnailURL = URL.createObjectURL(blob);
        try {
          const image = new Image(); image.src = thumbnailURL; await image.decode();
          canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        } finally { URL.revokeObjectURL(thumbnailURL); }
        const record = {
          id, title: String(capturedProject.name || "Untitled composition").slice(0,150),
          author: String(capturedProject.author || "Unknown author").slice(0,150),
          layout: capturedLayout, created: Date.now(), thumbnail:canvas.toDataURL("image/jpeg", .88),
          project: capturedProject, design: capturedDesign, query: data.query || "", repeatFromBeat,
          media: capturedFile
        };
        if (archiveOnline) await publishRecord(record);
        else await writeRecord("archive", id, {...record, poster:blob});
      } else if (!png) download(blob, "svg", capturedLayout);
      else {
        const url = URL.createObjectURL(blob);
        try {
          const image = new Image();
          image.src = url;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = pixelWidth;
          canvas.height = pixelHeight;
          canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
          const result = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
          if (!result) throw new Error("Could not create PNG");
          download(result, "png", capturedLayout);
        } finally { URL.revokeObjectURL(url); }
      }
      status.textContent = archive ? (archiveOnline ? "Published to Music Archive." : "Saved to the local Music Archive.") : png ? "Poster captured." : "Poster exported.";
    } catch (error) {
      status.textContent = `Could not export poster: ${error.message}`;
      console.error(error);
    } finally { exporting = false; captureButton.disabled = exportButton.disabled = false; }
  }

  // MENÚ DE EXPORTACIÓN
  const exportMenu = $("#artwork-export-menu");
  const recordStop = $("#artwork-record-stop");
  $('[data-export="archive"]').textContent = archiveOnline ? "Publish to Music Archive" : "Save to local Music Archive";
  function closeExportMenu() {
    exportMenu.hidden = true;
    exportButton.setAttribute("aria-expanded", "false");
  }
  exportButton.addEventListener("click", () => {
    if (!exportMenu.hidden) closeExportMenu();
    else {
      exportMenu.hidden = false;
      exportButton.setAttribute("aria-expanded", "true");
      exportMenu.querySelector("button").focus();
    }
  });
  document.addEventListener("pointerdown", event => {
    if (!exportButton.parentElement.contains(event.target)) closeExportMenu();
  });
  exportButton.parentElement.addEventListener("keydown", event => {
    if (event.key === "Escape") { closeExportMenu(); exportButton.focus(); }
  });
  exportMenu.addEventListener("click", event => {
    const option = event.target.closest("[data-export]");
    if (!option) return;
    closeExportMenu();
    if (option.dataset.export === "video") startRecording();
    else savePoster(false, option.dataset.export === "archive");
  });
  captureButton.addEventListener("click", () => savePoster(true));

  // GRABACIÓN EN CANVAS: 30 FPS Y RESOLUCIÓN FULL HD
  const recordingFPS = 30;

  function createRecordingCanvas(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  // La información editorial se rasteriza una sola vez, no en cada fotograma.
  async function prepareRecordingInformation(current, fonts, logo) {
    const copy = poster.cloneNode(true);
    const information = copy.querySelector("[data-poster-information]");
    copy.querySelector("g").replaceChildren(...(information ? [information] : []));
    copy.querySelector("[data-poster-logo]")?.setAttribute("href", logo);
    copy.prepend(svg("style", {}, fonts.join("\n")));
    copy.removeAttribute("class");
    copy.setAttribute("width", current.canvas.width);
    copy.setAttribute("height", current.canvas.height);
    const url = URL.createObjectURL(new Blob(
      [new XMLSerializer().serializeToString(copy)],
      {type: "image/svg+xml;charset=utf-8"}
    ));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      current.information = createRecordingCanvas(current.canvas.width, current.canvas.height);
      current.information.getContext("2d").drawImage(image, 0, 0);
    } finally { URL.revokeObjectURL(url); }
  }

  // Textura de grano reutilizable; no recalcular feTurbulence por cada glifo.
  function createRecordingGrain() {
    const tile = createRecordingCanvas(128, 128);
    const context = tile.getContext("2d");
    const pixels = context.createImageData(128, 128);
    const random = createSeededRandom(8271);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const value = Math.round(40 + random() * 175);
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
      pixels.data[i + 3] = 255;
    }
    context.putImageData(pixels, 0, 0);
    return tile;
  }

  function recordingPattern(current, context, size) {
    let patterns = current.patterns.get(context);
    if (!patterns) {
      patterns = new Map();
      current.patterns.set(context, patterns);
    }
    if (!patterns.has(size)) {
      const pattern = context.createPattern(current.grain, "repeat");
      pattern.setTransform(new DOMMatrix().scale(size));
      patterns.set(size, pattern);
    }
    return patterns.get(size);
  }

  function drawMediaCover(context, element, x, y, width, height) {
    const sw = element.videoWidth || element.naturalWidth;
    const sh = element.videoHeight || element.naturalHeight;
    if (!sw || !sh) return;
    const scale = Math.max(width / sw, height / sh);
    const cropW = width / scale, cropH = height / scale;
    context.drawImage(element, (sw - cropW) / 2, (sh - cropH) / 2,
      cropW, cropH, x, y, width, height);
  }

  // Fondo estático en caché. Los vídeos se leen directamente, sin convertirlos a JPEG.
  function drawRecordingBackground(current, bounds) {
    const [x, y, w, h] = bounds;
    const key = [background, media?.url, design.mediaOpacity, design.contrast,
      design.backgroundBlur, design.backgroundNoise].join("|");
    const moving = media?.type === "video" && media.element.readyState >= 2;
    if (key === current.backgroundKey && !moving) return;
    current.backgroundKey = key;
    const raw = current.backgroundRaw.getContext("2d");
    raw.clearRect(0, 0, current.canvas.width, current.canvas.height);
    raw.save();
    raw.beginPath(); raw.rect(x, y, w, h); raw.clip();
    raw.fillStyle = background;
    raw.fillRect(x, y, w, h);
    if (media && (media.type === "image" || media.element.readyState >= 2)) {
      raw.globalAlpha = design.mediaOpacity / 100;
      drawMediaCover(raw, media.element, x, y, w, h);
    }
    raw.globalAlpha = 1;
    raw.restore();
    // Contraste sobre fondo y medio, antes de aplicar el grano.
    const fx = current.backgroundFX.getContext("2d");
    fx.clearRect(0, 0, current.canvas.width, current.canvas.height);
    fx.filter = design.contrast === 100 ? "none" : `contrast(${design.contrast}%)`;
    fx.drawImage(current.backgroundRaw, 0, 0);
    fx.filter = "none";
    if (design.backgroundNoise > 0) {
      fx.save();
      fx.globalAlpha = design.backgroundNoise / 180;
      fx.fillStyle = recordingPattern(current, fx, Math.max(1, current.unitScale * .65));
      fx.fillRect(x, y, w, h);
      fx.restore();
    }
    const out = current.backgroundCanvas.getContext("2d");
    out.clearRect(0, 0, current.canvas.width, current.canvas.height);
    out.filter = design.backgroundBlur > 0 ? `blur(${design.backgroundBlur / 3 * current.unitScale}px)` : "none";
    out.drawImage(current.backgroundFX, 0, 0);
    out.filter = "none";
  }

  // Reutilizar Path2D mientras no cambie el contorno generado por ROND/TRZO.
  function recordingPath(current, shape) {
    const key = `${shape.key}:${shape.lastRound}:${shape.expansion}`;
    let path = current.paths.get(key);
    if (!path) {
      const d = shape.path.getAttribute("d");
      if (!d) return null;
      path = new Path2D(d);
      if (current.paths.size >= 192) current.paths.delete(current.paths.keys().next().value);
      current.paths.set(key, path);
    }
    return path;
  }

  function drawRecordingGlyph(current, context, shape) {
    const path = recordingPath(current, shape);
    if (!path) return;
    const group = shape.group;
    const x = Number(group.getAttribute("x"));
    const y = Number(group.getAttribute("y"));
    const w = Number(group.getAttribute("width"));
    const h = Number(group.getAttribute("height"));
    const width = 600 * (1 + shape.expansion / 200);
    const scale = Math.min(w / width, h / 600);
    context.save();
    context.translate(current.offsetX, current.offsetY);
    context.scale(current.unitScale, current.unitScale);
    context.beginPath(); context.rect(x, y, w, h); context.clip();
    context.translate(x + (w - width * scale) / 2, y + (h - 600 * scale) / 2);
    context.scale(scale, scale);
    context.translate(0, 600); context.scale(1, -1);
    context.filter = design.blur > 0 ? `blur(${design.blur * 4 * scale * current.unitScale}px)` : "none";
    context.fillStyle = shape.track.color;
    context.fill(path);
    if (design.noise > 0) {
      context.globalAlpha = design.noise / 180;
      context.fillStyle = recordingPattern(current, context, 8);
      context.fill(path);
    }
    context.restore();
  }

  // Dibujar directamente los trazados que ya están animándose en la pantalla.
  // Mantener el orden de capas y aplicar la opacidad a la pista completa.
  function drawRecordingFrame(current) {
    if (current.finished) return;
    const {canvas, context, unitScale, offsetX, offsetY} = current;
    const [x, y, w, h] = layouts[current.layout].area;
    const bounds = [offsetX + x * unitScale, offsetY + y * unitScale,
      w * unitScale, h * unitScale];
    drawRecordingBackground(current, bounds);
    context.fillStyle = "#faf8f3";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.beginPath(); context.rect(...bounds); context.clip();
    context.drawImage(current.backgroundCanvas, 0, 0);
    const groups = new Map();
    for (const shape of shapeEntries) {
      if (!groups.has(shape.track.id)) groups.set(shape.track.id, []);
      groups.get(shape.track.id).push(shape);
    }
    const layer = current.layerCanvas.getContext("2d");
    for (const [id, shapes] of groups) {
      const opacity = layerOpacity(trackComposition[id]);
      if (opacity <= 0) continue;
      if (opacity === 1) {
        shapes.forEach(shape => drawRecordingGlyph(current, context, shape));
      } else {
        layer.clearRect(0, 0, canvas.width, canvas.height);
        shapes.forEach(shape => drawRecordingGlyph(current, layer, shape));
        context.globalAlpha = opacity;
        context.drawImage(current.layerCanvas, 0, 0);
        context.globalAlpha = 1;
      }
    }
    if (!activeEntries.length) {
      context.fillStyle = "#ffffff";
      context.font = `${5 * unitScale}px Inter, sans-serif`;
      context.textAlign = "center";
      context.fillText("No notes yet", bounds[0] + bounds[2] / 2, bounds[1] + bounds[3] / 2);
    }
    context.restore();
    if (current.information) context.drawImage(current.information, 0, 0);
    current.frames++;
  }

  function setRecordingUI(active) {
    exportButton.disabled = captureButton.disabled = active;
    recordStop.hidden = !active;
    recordStop.disabled = active && !recording;
    layoutButtons.forEach(button => { button.disabled = active; });
    progress.disabled = active || !activeEntries.length;
  }
  async function startRecording() {
    if (recording || recordingStarting || exporting) return;
    if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) {
      status.textContent = "Video recording is not supported in this browser."; return;
    }
    if (isLoading) { status.textContent = "Wait for audio to finish loading."; return; }
    recordingStarting = true;
    setRecordingUI(true);
    status.textContent = "Preparing recording…";
    let current;
    try {
      // Activar el contexto durante la interacción del usuario.
      await audio.unlock();
      const [fonts, logo] = await getExportAssets();
      if (!isPlaying && activeEntries.length) await audio.prepare(tracks, secondsPerBeat);
      const canvas = document.createElement("canvas");
      const screen = layout === "Screen";
      canvas.width = screen ? 1920 : 1080;
      canvas.height = screen ? 1080 : 1528;
      const context = canvas.getContext("2d", {alpha: false});
      // Captura continua: el navegador gestiona los fotogramas y sus marcas de tiempo.
      const videoStream = canvas.captureStream(recordingFPS);
      const videoTrack = videoStream.getVideoTracks()[0];
      const output = audio.createRecordingOutput();
      const stream = new MediaStream([videoTrack, ...output.stream.getAudioTracks()]);
      const pageWidth = screen ? 320 : 210;
      const pageHeight = screen ? 180 : 297;
      const unitScale = Math.min(canvas.width / pageWidth, canvas.height / pageHeight);
      current = {
        canvas, context, videoTrack, output, stream, layout, finished: false, chunks: [], frames: 0, error: null,
        unitScale, offsetX: (canvas.width - pageWidth * unitScale) / 2,
        offsetY: (canvas.height - pageHeight * unitScale) / 2,
        paths: new Map(), patterns: new WeakMap(), grain: createRecordingGrain(),
        backgroundRaw: createRecordingCanvas(canvas.width, canvas.height),
        backgroundFX: createRecordingCanvas(canvas.width, canvas.height),
        backgroundCanvas: createRecordingCanvas(canvas.width, canvas.height),
        layerCanvas: createRecordingCanvas(canvas.width, canvas.height)
      };
      await prepareRecordingInformation(current, fonts, logo);
      // VP8/Opus primero: evita depender del codificador MP4 de cada sistema.
      const formats = ["video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm", "video/mp4", ""];
      for (const mimeType of formats) {
        if (mimeType && !MediaRecorder.isTypeSupported(mimeType)) continue;
        try {
          current.recorder = new MediaRecorder(stream, {
            ...(mimeType ? {mimeType} : {}),
            videoBitsPerSecond: 8000000,
            audioBitsPerSecond: 192000
          });
          break;
        } catch (error) { console.warn("Recording format unavailable", mimeType, error); }
      }
      if (!current.recorder) throw new Error("No supported recording format");
      drawRecordingFrame(current);
      recording = current;
      setRecordingUI(true);
      current.recorder.ondataavailable = event => { if (event.data.size) current.chunks.push(event.data); };
      current.recorder.onstop = () => {
        const type = current.recorder.mimeType || "video/webm";
        const blob = new Blob(current.chunks, {type});
        cleanupRecording(current);
        if (blob.size) {
          download(blob, type.includes("mp4") ? "mp4" : "webm", current.layout);
          status.textContent = current.error ? `Partial video saved. ${current.error}` : "Video exported.";
        } else status.textContent = current.error || "No video data was recorded.";
      };
      current.recorder.onerror = event => {
        current.error = "Recording failed: " + (event.error?.message || "Unknown error");
        current.finished = true;
        cancelAnimationFrame(current.timer);
        status.textContent = current.error;
        // MediaRecorder emite dataavailable y stop después del error; conservar esos datos.
        if (current.recorder.state !== "inactive") current.recorder.stop();
      };
      videoTrack.addEventListener("ended", () => {
        if (!current.finished && recording === current) stopRecording("Video capture track ended unexpectedly.");
      });
      current.recorder.start(1000);
      current.startedAt = performance.now();
      lastRecordingPreview = -Infinity;
      // Reproducir si está pausado. Si estaba sonando, grabar desde el momento actual.
      if (!isPlaying && activeEntries.length) await play();
      if (recording !== current || current.finished) return;
      if (activeEntries.length && !isPlaying) { stopRecording("Audio could not start."); return; }
      status.textContent = "Recording artwork… Click Stop recording to finish.";
      let nextFrame = performance.now();
      const interval = 1000 / recordingFPS;
      const tick = now => {
        if (current.finished || recording !== current) return;
        if (now + 1 >= nextFrame) {
          nextFrame += interval;
          if (nextFrame <= now) nextFrame = now + interval;
          try {
            if (current.recorder.state !== "recording") {
              stopRecording("The video encoder stopped unexpectedly.");
              return;
            }
            drawRecordingFrame(current);
            const elapsed = Math.floor((now - current.startedAt) / 1000);
            if (elapsed !== current.lastSecond) {
              current.lastSecond = elapsed;
              status.textContent = `Recording artwork… ${formatTime(elapsed)} · Click Stop recording to finish.`;
            }
          } catch (error) {
            console.error(error);
            stopRecording("Video frame error: " + error.message);
            return;
          }
        }
        if (!current.finished) current.timer = requestAnimationFrame(tick);
      };
      current.timer = requestAnimationFrame(tick);
    } catch (error) {
      if (current) cleanupRecording(current);
      else setRecordingUI(false);
      status.textContent = "Could not record video: " + error.message;
      console.error(error);
    } finally { recordingStarting = false; }
  }
  function cleanupRecording(current) {
    if (current.cleaned) return;
    current.cleaned = true;
    current.finished = true;
    cancelAnimationFrame(current.timer);
    current.videoTrack.stop();
    current.output.close();
    current.paths.clear();
    // Liberar superficies grandes cuando el codificador haya terminado.
    for (const canvas of [current.canvas, current.backgroundRaw, current.backgroundFX, current.backgroundCanvas, current.layerCanvas, current.information]) {
      if (canvas) { canvas.width = 1; canvas.height = 1; }
    }
    if (recording === current) recording = null;
    setRecordingUI(false);
  }
  function stopRecording(error = null) {
    const current = recording;
    if (!current || current.finished) return;
    current.error = typeof error === "string" ? error : null;
    current.finished = true;
    cancelAnimationFrame(current.timer);
    if (current.recorder.state !== "inactive") current.recorder.stop();
    else cleanupRecording(current);
  }
  recordStop.addEventListener("click", stopRecording);

  // PRIMER CARTEL: AJUSTAR EL TEXTO CUANDO LAS FUENTES ESTÉN CARGADAS
  renderPoster();
  renderPosition();
  saveState();
  Promise.allSettled([
    document.fonts.load('400 20px "DI-WAY"'),
    document.fonts.load('700 20px "Bitcount Prop Single"'),
    document.fonts.load('400 20px "Inter"')
  ]).then(renderPoster);
}