import { createAudioPlayer } from "./audio.js";

import {
  renderNotes,
  getTrackPlaybackEvents
} from "./editor.js";

import {
  tempo,
  beatsPerMeasure,
  totalBeats,
  measureCount,
  setMeasureCount
} from "./music.js";


// CONFIGURACIÓN GENERAL

const storageKey = "di-way-artwork";
const returnKey = "di-way-artwork-return";

const $ = selector => document.querySelector(selector);

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));

const svgNS = "http://www.w3.org/2000/svg";

const asset = path =>
  new URL(`../assets/${path}`, import.meta.url).href;


// ELEMENTOS DE LA INTERFAZ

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

const layoutButtons = [
  ...document.querySelectorAll("[data-layout]")
];


// RECURSOS GRÁFICOS

const logoURL = asset("icons/logo_di_way.svg");

const fontFiles = [
  [
    "DI-WAY",
    "DI-WAY-FONT-VF.ttf",
    "400"
  ],
  [
    "Inter",
    "Inter-VariableFont_opsz,wght.ttf",
    "100 900"
  ],
  [
    "Bitcount Prop Single",
    "BitcountPropSingle-VariableFont_CRSV,ELSH,ELXP,slnt,wght.ttf",
    "100 900"
  ]
];


// LAYOUTS DEL CARTEL
// Cada posición contiene: x, y, anchura y altura.

const layouts = {

  A: {
    area: [39, 5, 166, 287],

    slots: [
      [0, 0, 0.44, 0.23],
      [0.31, -0.03, 0.76, 0.38],
      [0.04, 0.13, 0.80, 0.41],
      [0.55, 0.28, 0.45, 0.26],
      [0.03, 0.40, 0.42, 0.20],
      [0.19, 0.45, 0.78, 0.35],
      [-0.03, 0.61, 0.57, 0.29],
      [0.58, 0.54, 0.45, 0.24],
      [0.39, 0.72, 0.64, 0.29],
      [0, 0.87, 0.35, 0.15],
      [0.65, 0.05, 0.40, 0.22],
      [0.08, 0.27, 0.32, 0.19]
    ]
  },

  B: {
    area: [5, 5, 200, 257],

    slots: [
      [0, -0.02, 0.38, 0.25],
      [0.26, 0, 0.73, 0.37],
      [0.02, 0.13, 0.67, 0.42],
      [0.63, 0.04, 0.38, 0.31],
      [0.03, 0.46, 0.42, 0.21],
      [0.22, 0.39, 0.80, 0.40],
      [0, 0.72, 0.53, 0.28],
      [0.08, 0.45, 0.43, 0.32],
      [0.57, 0.67, 0.45, 0.34],
      [0.46, 0.13, 0.30, 0.21],
      [0.67, 0.40, 0.35, 0.23],
      [0.19, 0.80, 0.40, 0.22]
    ]
  }
};


// CREAR ELEMENTOS VECTORIALES

function svg(tag, attributes = {}, text = null) {

  const node = document.createElementNS(svgNS, tag);

  Object.entries(attributes).forEach(([key, value]) => {
    node.setAttribute(key, value);
  });

  if (text !== null) {
    node.textContent = text;
  }

  return node;
}


// RECUPERAR LA COMPOSICIÓN ACTUAL

function readState() {
  try {
    const data = JSON.parse(
      sessionStorage.getItem(storageKey) || "null"
    );

    if (!data || !Array.isArray(data.project?.tracks)) {
      return null;
    }

    if (data.query !== location.search) {
      return null;
    }

    return data;

  } catch {
    return null;
  }
}

const state = readState();

const backURL =
  `composition.html${location.search}`;

$("#artwork-back").href = backURL;
$("#artwork-nav").href = backURL;


// INICIALIZACIÓN

if (state) {

  init(state);

} else {

  status.textContent =
    "Open See the Artwork from the Composition Tool to generate a poster.";

  document.querySelectorAll(".artwork button, .artwork input")
    .forEach(control => {
      control.disabled = true;
    });

  scene.append(
    svg("rect", {
      width: 210,
      height: 297,
      fill: "#faf8f3"
    })
  );
}


// SISTEMA GENERATIVO

function init(data) {

  const project = data.project;
  const tracks = project.tracks;

  const audio = createAudioPlayer();

  const secondsPerBeat = 60 / tempo;

  let layout = layouts[data.layout]
    ? data.layout
    : "A";

  let background = /^#[0-9a-f]{6}$/i.test(data.background)
    ? data.background
    : "#121010";

  let beat = 0;

  let isPlaying = false;
  let isLoading = false;

  let requestId = 0;
  let frame = 0;

  let renderedMeasure = -1;
  let exporting = false;

  const shapeEntries = [];

  const levels = new Map(
    tracks.map(track => [
      track.id,
      track.volume / 100
    ])
  );

  setMeasureCount(project.measureCount);

  const endBeat = totalBeats;

  const visibleBeats = Math.min(
    endBeat,
    beatsPerMeasure * 2
  );

  const entries = tracks.map(track => ({
    track,
    events: getTrackPlaybackEvents(track)
  }));

  const activeEntries = entries.filter(
    entry => entry.events.length
  );

  const scoreViews = [];

  const repeatFromBeat =
    data.repeatFromBeat ?? null;

  progress.max = endBeat;
  backgroundInput.value = background;

  playButton.disabled = !activeEntries.length;
  stopButton.disabled = !activeEntries.length;
  progress.disabled = !activeEntries.length;


  // GUARDAR AJUSTES DEL CARTEL

  function saveState() {

    data.layout = layout;
    data.background = background;

    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify(data)
      );

    } catch (error) {
      console.error(error);

      status.textContent =
        "Could not save artwork changes in this tab.";
    }
  }


  // VOLVER A COMPOSITION TOOL

  function backToComposition(event) {

    event.preventDefault();

    try {
      sessionStorage.setItem(
        returnKey,

        JSON.stringify({
          projectKey: data.projectKey,
          project
        })
      );

    } catch (error) {

      console.error(error);

      status.textContent =
        "Could not transfer the changes. Please check browser storage.";

      return;
    }

    pause();

    location.href = backURL;
  }

  $("#artwork-back").addEventListener(
    "click",
    backToComposition
  );

  $("#artwork-nav").addEventListener(
    "click",
    backToComposition
  );


  // CREAR PARTITURAS LATERALES

  entries.forEach(({ track }) => {

    const card = document.createElement("article");

    card.className = "artwork__track";

    card.innerHTML = `
      <div class="artwork__track-controls">
        <h2></h2>
        <input type="range" min="0" max="100" step="1">
        <input type="color">
      </div>

      <div class="artwork__score-window">
        <div class="artwork__staff"></div>
        <div class="artwork__playhead" aria-hidden="true"></div>
      </div>
    `;

    card.querySelector("h2").textContent =
      `${track.name} · ${track.instrument}`;

    const volume = card.querySelector('input[type="range"]');
    const color = card.querySelector('input[type="color"]');
    const staff = card.querySelector(".artwork__staff");

    volume.value = track.volume;

    volume.setAttribute(
      "aria-label",
      `${track.name} volume`
    );

    volume.title = `${track.volume}%`;

    color.value = track.color;

    color.setAttribute(
      "aria-label",
      `${track.name} color`
    );

    staff.style.width =
      `${endBeat / visibleBeats * 100}%`;

    staff.style.setProperty(
      "--rows",
      track.instrument === "Drums" ? 5 : 8
    );

    staff.style.setProperty(
      "--bar-width",
      `${100 / measureCount}%`
    );

    staff.style.setProperty(
      "--track-color",
      track.color
    );

    $("#artwork-tracks").append(card);

    renderNotes(staff, track);

    scoreViews.push({
      staff,
      playhead: card.querySelector(".artwork__playhead")
    });


    // CAMBIAR VOLUMEN DEL TRACK

    volume.addEventListener("input", () => {

      track.volume = Number(volume.value);

      volume.title = `${track.volume}%`;

      audio.syncVolumes();

      if (!isPlaying) {
        updateAxes(true);
      }

      saveState();
    });


    // CAMBIAR COLOR DEL TRACK

    color.addEventListener("input", () => {

      track.color = color.value;

      staff.style.setProperty(
        "--track-color",
        track.color
      );

      shapeEntries
        .filter(shape => shape.track === track)
        .forEach(shape => {
          shape.group.setAttribute(
            "fill",
            track.color
          );
        });

      saveState();
    });
  });


  // TEXTO DEL CARTEL

  function addText(
    parent,
    text,
    x,
    y,
    size,
    family,
    weight,
    maxWidth,
    anchor = "start"
  ) {

    const element = svg("text", {
      x,
      y,

      "font-size": size,
      "font-family": family,
      "font-weight": weight,

      fill: "#121010",

      "text-anchor": anchor

    }, text);

    parent.append(element);

    if (element.getComputedTextLength() > maxWidth) {

      element.setAttribute(
        "textLength",
        maxWidth
      );

      element.setAttribute(
        "lengthAdjust",
        "spacingAndGlyphs"
      );
    }
  }


  // INFORMACIÓN TIPOGRÁFICA DE LOS LAYOUTS

  function addInformation() {

    const title = (
      project.name || "Untitled composition"
    ).toUpperCase();

    const author =
      project.author || "Unknown author";

    const group = svg("g", {

      transform: layout === "A"

        ? "translate(9 289) rotate(-90)"

        : "translate(5 267)"
    });

    scene.append(group);

    group.append(
      svg("image", {
        href: logoURL,

        x: 0,
        y: 0,

        width: 15,
        height: 7.6,

        "data-poster-logo": "true"
      })
    );


    // LAYOUT A — TEXTO VERTICAL

    if (layout === "A") {

      addText(
        group,
        title,
        20,
        6,
        6.4,
        "Bitcount Prop Single",
        700,
        205
      );

      addText(
        group,
        author,
        20,
        11,
        3.4,
        "Inter",
        400,
        205
      );

      addText(
        group,
        "DI-WAY PROJECT",
        281,
        6,
        3.2,
        "Inter",
        400,
        45,
        "end"
      );

    } else {


      // LAYOUT B — TEXTO HORIZONTAL

      addText(
        group,
        title,
        0,
        16,
        6.4,
        "Bitcount Prop Single",
        700,
        195
      );

      addText(
        group,
        author,
        0,
        22,
        3.4,
        "Inter",
        400,
        137
      );

      addText(
        group,
        "DI-WAY PROJECT",
        200,
        22,
        3.2,
        "Inter",
        400,
        48,
        "end"
      );
    }
  }


  // SELECCIONAR NOTAS DE LA COMPOSICIÓN

  function getWindowEvents(entry, start) {

    const end = start + beatsPerMeasure * 4;

    const selected = entry.events.filter(event =>

      event.beat < end &&
      event.beat + event.durationBeats > start
    );

    if (selected.length) {
      return selected;
    }

    // Mantener una referencia visual durante los silencios.

    const previous = entry.events
      .filter(event => event.beat < start)
      .at(-1);

    return [
      previous || entry.events[0]
    ].filter(Boolean);
  }


  // GENERAR GLIFOS DI-WAY

  function addGlyph(parent, track, note, slot, area) {

    const [x, y, w, h] = slot;
    const [ax, ay, aw, ah] = area;

    const duration = ["1", "2", "3"].includes(note.key)

      ? 0

      : clamp(Number(note.duration) || 0, 0, 100);


    // EXPANSIÓN CONTROLADA PARA EL CARTEL

    const expansion = Math.min(
      duration * 2,
      200
    );

    const width =
      600 * (1 + expansion / 200);

    const accidental = track.instrument === "Drums"

      ? 0

      : note.accidental || 0;

    const modified = accidental !== 0;

    const scale = modified ? 0.86 : 1;


    // POSICIÓN Y DIMENSIONES DEL GLIFO

    const group = svg("svg", {

      x: ax + x * aw,
      y: ay + y * ah,

      width: w * aw,
      height: h * ah,

      viewBox: `0 0 ${width} 600`,

      preserveAspectRatio: "xMidYMid meet",

      fill: track.color
    });


    // TIPOGRAFÍA VARIABLE

    const text = svg("text", {

      x: 0,
      y: 600,

      "font-family": "DI-WAY",
      "font-size": 1000,
      "font-weight": 400,

      transform: `translate(${
        width * (1 - scale) / 2
      } ${
        accidental === 1 ? 600 * (1 - scale) : 0
      }) scale(${scale} ${scale})`

    }, note.key.toUpperCase());

    group.append(text);


    // SOSTENIDOS Y BEMOLES

    if (modified) {

      group.append(
        svg("rect", {

          x: 0,

          y: accidental === 1 ? 0 : 552,

          width,

          height: 48
        })
      );
    }

    parent.append(group);

    shapeEntries.push({
      track,
      group,
      text,
      expansion
    });
  }


  // GENERAR LA COMPOSICIÓN GRÁFICA

  function renderPoster() {

    const { area, slots } = layouts[layout];

    const [x, y, width, height] = area;

    renderedMeasure = Math.min(
      measureCount - 1,
      Math.floor(beat / beatsPerMeasure)
    );

    shapeEntries.length = 0;


    // PAPEL DEL CARTEL

    scene.replaceChildren(
      svg("rect", {
        width: 210,
        height: 297,

        fill: "#faf8f3"
      })
    );


    // MÁSCARA DEL ÁREA GRÁFICA

    const defs = svg("defs");

    const clip = svg("clipPath", {
      id: "artwork-clip"
    });

    clip.append(
      svg("rect", {
        x,
        y,
        width,
        height
      })
    );

    defs.append(clip);

    const artwork = svg("g", {
      "clip-path": "url(#artwork-clip)"
    });


    // FONDO PERSONALIZABLE

    artwork.append(
      svg("rect", {
        x,
        y,
        width,
        height,

        fill: background
      })
    );

    scene.append(defs, artwork);


    // COMPOSICIÓN DE LOS GLIFOS

    if (activeEntries.length) {

      const pools = activeEntries.map(entry =>
        getWindowEvents(
          entry,
          renderedMeasure * beatsPerMeasure
        )
      );

      slots.forEach((slot, index) => {

        const trackIndex = (
          index +
          (layout === "B" ? 1 : 0) +
          (
            activeEntries.length > slots.length
              ? renderedMeasure
              : 0
          )
        ) % activeEntries.length;

        const entry = activeEntries[trackIndex];

        const pool = pools[trackIndex];

        const event = pool[
          (
            Math.floor(index / activeEntries.length) +
            renderedMeasure
          ) % pool.length
        ];

        if (event) {

          addGlyph(
            artwork,
            entry.track,
            event.note,
            slot,
            area
          );
        }
      });

    } else {

      const empty = svg("text", {

        x: x + width / 2,
        y: y + height / 2,

        "font-family": "Inter",
        "font-size": 5,

        "text-anchor": "middle",

        fill: "#ffffff"

      }, "No notes yet");

      artwork.append(empty);
    }


    // INFORMACIÓN Y ESTADO DEL LAYOUT

    addInformation();

    layoutButtons.forEach(button => {

      button.setAttribute(
        "aria-pressed",
        String(button.dataset.layout === layout)
      );
    });

    updateAxes(!isPlaying);
  }


  // REACTIVIDAD TIPOGRÁFICA

  function updateAxes(immediate = false) {

    tracks.forEach(track => {

      const volume = track.volume / 100;

      const rms =
        audio.getTrackLevel(track.id);

      const target = isPlaying

        ? clamp(volume * 0.25 + rms * 3, 0, 1)

        : volume;

      const previous =
        levels.get(track.id) ?? target;

      // Interpolación suave entre intensidades.

      levels.set(

        track.id,

        immediate

          ? target

          : previous + (target - previous) * 0.17
      );
    });


    // APLICAR ROND Y TRZO A CADA GLIFO

    shapeEntries.forEach(({ track, text, expansion }) => {

      const level =
        levels.get(track.id) ?? 0;

      const round = Math.round(
        level * 1000
      );

      const outline = Math.round(
        (1 - level) ** 2 * 1000
      );

      text.style.fontVariationSettings =
        `"ROND" ${round}, "TRZO" ${outline}, "EXPN" ${expansion}`;
    });
  }


  // REPRODUCTOR MUSICAL

  function formatTime(seconds) {

    const s = Math.max(
      0,
      Math.floor(seconds)
    );

    return `${Math.floor(s / 60)}:${
      String(s % 60).padStart(2, "0")
    }`;
  }


  // SINCRONIZAR PARTITURAS Y CARTEL

  function renderPosition() {

    progress.value = beat;

    $("#artwork-time").textContent =
      `${formatTime(beat * secondsPerBeat)} / ${
        formatTime(endBeat * secondsPerBeat)
      }`;

    const start = clamp(

      Math.floor(beat / beatsPerMeasure) *
        beatsPerMeasure,

      0,

      endBeat - visibleBeats
    );

    scoreViews.forEach(({ staff, playhead }) => {

      staff.style.transform =
        `translateX(${-start / endBeat * 100}%)`;

      playhead.style.left =
        `${(beat - start) / visibleBeats * 100}%`;
    });

    const measure = Math.min(

      measureCount - 1,

      Math.floor(beat / beatsPerMeasure)
    );

    if (measure !== renderedMeasure) {

      renderPoster();

    } else {

      updateAxes(!isPlaying);
    }
  }


  // ESTADO DEL BOTÓN PLAY

  function updateButtons() {

    const active = isPlaying || isLoading;

    const [play, pauseIcon] =
      playButton.querySelectorAll("svg");

    play.toggleAttribute("hidden", active);

    pauseIcon.toggleAttribute("hidden", !active);

    playButton.classList.toggle(
      "is-playing",
      active
    );

    playButton.setAttribute(
      "aria-label",

      isLoading

        ? "Cancel loading"

        : active ? "Pause" : "Play"
    );

    playButton.setAttribute(
      "aria-busy",
      String(isLoading)
    );
  }


  // ANIMACIÓN DEL CARTEL

  function animate() {

    if (!isPlaying) return;

    beat = clamp(
      audio.getBeat(),
      0,
      endBeat
    );

    renderPosition();

    if (beat >= endBeat) {
      pause();
      return;
    }

    frame = requestAnimationFrame(animate);
  }


  // PAUSAR LA REPRODUCCIÓN

  function pause() {

    if (isPlaying) {

      beat = clamp(
        audio.getBeat(),
        0,
        endBeat
      );
    }

    requestId++;

    isPlaying = false;
    isLoading = false;

    cancelAnimationFrame(frame);

    audio.stop();

    updateButtons();

    renderPosition();
  }


  // INICIAR LA REPRODUCCIÓN

  async function play() {

    if (
      isPlaying ||
      isLoading ||
      !activeEntries.length
    ) {
      return;
    }

    if (beat >= endBeat) {
      beat = 0;
    }

    const request = ++requestId;

    isLoading = true;

    status.textContent = "Loading audio…";

    updateButtons();

    try {

      await audio.unlock();

      if (request !== requestId) return;

      const events = await audio.prepare(
        tracks,
        secondsPerBeat
      );

      if (request !== requestId) return;

      audio.start(
        events,
        beat,
        secondsPerBeat,
        {
          endBeat,
          repeatFromBeat
        }
      );

      isLoading = false;
      isPlaying = true;

      status.textContent = "";

      updateButtons();

      animate();

    } catch (error) {

      if (request !== requestId) return;

      pause();

      status.textContent =
        `Could not start playback: ${error.message}`;

      console.error(error);
    }
  }


  // EVENTOS DEL REPRODUCTOR

  playButton.addEventListener("click", () => {

    if (isPlaying || isLoading) {

      pause();

      status.textContent = "";

    } else {

      play();
    }
  });

  stopButton.addEventListener("click", () => {

    pause();

    beat = 0;

    renderPosition();

    status.textContent = "";
  });

  progress.addEventListener("input", () => {

    const nextBeat = Number(progress.value);

    pause();

    beat = nextBeat;

    renderPosition();

    status.textContent = "";
  });

  window.addEventListener("pagehide", pause);


  // CAMBIAR LAYOUT

  layoutButtons.forEach(button => {

    button.addEventListener("click", () => {

      layout = button.dataset.layout;

      renderPoster();

      saveState();
    });
  });


  // CAMBIAR FONDO DEL CARTEL

  backgroundInput.addEventListener("input", () => {

    background = backgroundInput.value;

    renderPoster();

    saveState();
  });


  // AMPLIACIÓN DEL CARTEL

  $("#artwork-zoom").addEventListener("click", () => {
    dialog.showModal();
  });

  $("#artwork-close").addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("click", event => {

    if (event.target === dialog) {
      dialog.close();
    }
  });


  // PREPARAR RECURSOS PARA EXPORTAR

  let exportAssets;

  function toDataURL(url) {

    return fetch(url)

      .then(response => {

        if (!response.ok) {
          throw new Error(`Could not load ${url}`);
        }

        return response.blob();
      })

      .then(blob =>

        new Promise((resolve, reject) => {

          const reader = new FileReader();

          reader.onload = () => resolve(reader.result);

          reader.onerror = reject;

          reader.readAsDataURL(blob);
        })
      );
  }


  // INCRUSTAR TIPOGRAFÍAS Y LOGOTIPO

  function getExportAssets() {

    if (!exportAssets) {

      exportAssets = Promise.all([

        Promise.all(

          fontFiles.map(async ([family, filename, weight]) => {

            const url = await toDataURL(
              asset(`fonts/${filename}`)
            );

            return `@font-face{
              font-family:"${family}";
              src:url("${url}") format("truetype");
              font-weight:${weight};
              font-style:normal;
            }`;
          })
        ),

        toDataURL(logoURL)

      ]).catch(error => {

        exportAssets = null;

        throw error;
      });
    }

    return exportAssets;
  }


  // DESCARGAR ARCHIVO GENERADO

  function download(blob, extension, capturedLayout) {

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    const name = (
      project.name || "DI-WAY"
    )

      .replace(/[^a-z0-9_-]+/gi, "-")

      .replace(/^-|-$/g, "") || "DI-WAY";

    link.href = url;

    link.download =
      `${name}-${capturedLayout}-${Date.now()}.${extension}`;

    link.click();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }


  // CAPTURAR O EXPORTAR EL CARTEL

  async function savePoster(png) {

    if (exporting) return;


    // Copiar el fotograma exacto antes de realizar
    // las operaciones de exportación.

    const copy = poster.cloneNode(true);

    const capturedLayout = layout;

    exporting = true;

    captureButton.disabled = true;
    exportButton.disabled = true;

    status.textContent = "Preparing poster…";

    try {

      const [fonts, logo] =
        await getExportAssets();

      copy.prepend(
        svg("style", {}, fonts.join("\n"))
      );

      copy.querySelector("[data-poster-logo]")
        ?.setAttribute("href", logo);

      copy.removeAttribute("class");

      copy.setAttribute(
        "width",
        png ? "2480" : "210mm"
      );

      copy.setAttribute(
        "height",
        png ? "3508" : "297mm"
      );

      const blob = new Blob(

        [
          new XMLSerializer()
            .serializeToString(copy)
        ],

        {
          type: "image/svg+xml;charset=utf-8"
        }
      );


      // EXPORTACIÓN VECTORIAL

      if (!png) {

        download(
          blob,
          "svg",
          capturedLayout
        );

      } else {


        // CAPTURA PNG A4

        const url = URL.createObjectURL(blob);

        try {

          const image = new Image();

          image.src = url;

          await image.decode();

          const canvas = document.createElement("canvas");

          canvas.width = 2480;
          canvas.height = 3508;

          canvas.getContext("2d").drawImage(
            image,
            0,
            0,
            canvas.width,
            canvas.height
          );

          const result = await new Promise(resolve => {
            canvas.toBlob(resolve, "image/png");
          });

          if (!result) {
            throw new Error("Could not create PNG");
          }

          download(
            result,
            "png",
            capturedLayout
          );

        } finally {

          URL.revokeObjectURL(url);
        }
      }

      status.textContent = png

        ? "Poster captured."

        : "Poster exported.";

    } catch (error) {

      status.textContent =
        `Could not export poster: ${error.message}`;

      console.error(error);

    } finally {

      exporting = false;

      captureButton.disabled = false;
      exportButton.disabled = false;
    }
  }


  // EVENTOS DE EXPORTACIÓN

  captureButton.addEventListener("click", () => {
    savePoster(true);
  });

  exportButton.addEventListener("click", () => {
    savePoster(false);
  });


  // GENERAR EL PRIMER CARTEL

  renderPoster();

  renderPosition();

  Promise.allSettled([

    document.fonts.load('400 20px "DI-WAY"'),

    document.fonts.load('700 20px "Bitcount Prop Single"'),

    document.fonts.load('400 20px "Inter"')

  ]).then(renderPoster);
}