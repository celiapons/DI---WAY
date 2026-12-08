import { createAudioPlayer } from "./audio.js";
import * as exampleData from "./examples.js";


// SELECCIÓN DE EJEMPLOS

const examples = exampleData.examples || [];

const requestedExample =
  new URLSearchParams(window.location.search).get("example");

export const activeExample =
  requestedExample === "off"
    ? null
    : requestedExample
      ? examples.find(example => example.id === requestedExample) || null
      : examples[0] || null;


// CONFIGURACIÓN MUSICAL

export const tempo = activeExample?.tempo ?? 120;
export const beatsPerMeasure = activeExample?.beatsPerMeasure ?? 4;

export const initialMeasureCount =
  activeExample?.measureCount ?? 16;

export let measureCount = initialMeasureCount;
export let totalBeats = measureCount * beatsPerMeasure;

const secondsPerBeat = 60 / tempo;
const extensionMeasures = 4;
const epsilon = 0.000001;

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));


// LONGITUD DINÁMICA DE LA COMPOSICIÓN

export function setMeasureCount(count) {
  if (!Number.isFinite(count)) return false;

  const nextCount = Math.max(
    initialMeasureCount,
    Math.ceil(count)
  );

  if (nextCount === measureCount) return false;

  measureCount = nextCount;
  totalBeats = measureCount * beatsPerMeasure;

  document.dispatchEvent(
    new Event("diway:scorelength")
  );

  return true;
}

export function ensureScoreLength(endBeat) {
  if (!Number.isFinite(endBeat)) return false;

  // Ampliar cuando se alcanza el último compás.

  if (endBeat < totalBeats - beatsPerMeasure + epsilon) {
    return false;
  }

  const requiredMeasures =
    Math.ceil(endBeat / beatsPerMeasure) + 1;

  return setMeasureCount(
    Math.max(
      measureCount + extensionMeasures,
      requiredMeasures
    )
  );
}


// FILAS DE LAS PARTITURAS

export function updateStaff(staff, track) {
  const drums = track.instrument === "Drums";

  staff.classList.toggle("tool-board__staff--5", drums);
  staff.classList.toggle("tool-board__staff--8", !drums);
}


// REPRODUCTOR

function createTransport(board, playButton, stopButton, getTracks) {

  const scroll = board.querySelector(".tool-board__scroll");
  const inner = board.querySelector(".tool-board__inner");

  const measureLabels =
    board.querySelector(".tool-board__measure-labels");

  const [playIcon, pauseIcon] =
    playButton.querySelectorAll("svg");

  const audio = createAudioPlayer();

  let trackCount = 1;
  let isPlaying = false;
  let isLoading = false;

  let positionBeats = 0;
  let scoreWidth = 0;
  let renderedScroll = 0;

  let animationFrame = 0;
  let requestId = 0;


  // NUMERACIÓN DE LOS COMPASES

  function renderMeasures() {
    const labels = document.createDocumentFragment();

    for (let measure = 1; measure <= measureCount; measure++) {
      const label = document.createElement("span");

      label.textContent = measure;

      labels.append(label);
    }

    measureLabels.replaceChildren(labels);

    board.style.setProperty(
      "--measure-count",
      measureCount
    );
  }


  // BOTONES DE REPRODUCCIÓN

  function updateButtons() {
    const active = isPlaying || isLoading;

    playIcon.hidden = active;
    pauseIcon.hidden = !active;

    playButton.classList.toggle("is-playing", active);

    playButton.disabled = trackCount === 0;
    stopButton.disabled = trackCount === 0;

    playButton.setAttribute(
      "aria-label",
      isLoading ? "Cancel loading" : isPlaying ? "Pause" : "Play"
    );

    playButton.setAttribute("aria-pressed", String(active));
    playButton.setAttribute("aria-busy", String(isLoading));

    playButton.title = isLoading
      ? "Loading audio..."
      : isPlaying ? "Pause" : "Play";
  }


  // POSICIÓN VISUAL DE LA PARTITURA

  function renderPosition() {
    if (!scoreWidth) return;

    scroll.scrollLeft =
      positionBeats / totalBeats * scoreWidth;

    renderedScroll = scroll.scrollLeft;
  }

  function refresh() {
    const width = inner.getBoundingClientRect().width;

    if (!width) return;

    scoreWidth = width;

    if (isPlaying) {
      positionBeats = clamp(
        audio.getBeat(),
        0,
        totalBeats
      );
    }

    renderPosition();
  }


  // ANIMACIÓN SINCRONIZADA CON EL AUDIO

  function animate() {
    if (!isPlaying) return;

    positionBeats = clamp(
      audio.getBeat(),
      0,
      totalBeats
    );

    renderPosition();

    if (positionBeats >= totalBeats) {
      pause();
      return;
    }

    animationFrame = requestAnimationFrame(animate);
  }


  // CANCELAR LA REPRODUCCIÓN

  function cancelPlayback() {
    requestId++;

    isPlaying = false;
    isLoading = false;

    cancelAnimationFrame(animationFrame);
    animationFrame = 0;

    audio.stop();
    updateButtons();
  }

  function pause() {
    if (isPlaying) {
      positionBeats = clamp(
        audio.getBeat(),
        0,
        totalBeats
      );
    }

    cancelPlayback();
    renderPosition();
  }

  function stop() {
    cancelPlayback();

    positionBeats = 0;

    renderPosition();
  }


  // INICIAR LA REPRODUCCIÓN

  async function play() {
    if (isPlaying || isLoading || !trackCount) return;

    if (positionBeats >= totalBeats) {
      positionBeats = 0;
    }

    const currentRequest = ++requestId;

    isLoading = true;
    updateButtons();

    try {
      await audio.unlock();

      if (currentRequest !== requestId) return;

      const events = await audio.prepare(
        getTracks(),
        secondsPerBeat
      );

      if (currentRequest !== requestId) return;

      refresh();

      audio.start(
        events,
        positionBeats,
        secondsPerBeat,
        {
          repeatFromBeat: activeExample?.repeatFromBeat ?? null,
          endBeat: totalBeats
        }
      );

      isLoading = false;
      isPlaying = true;

      updateButtons();
      animate();

    } catch (error) {
      if (currentRequest !== requestId) return;

      cancelPlayback();

      console.error("Could not start DI-WAY playback:", error);

      window.alert(
        `Could not start playback.\n${error.message}`
      );
    }
  }


  // EVENTOS DE REPRODUCCIÓN

  playButton.addEventListener("click", () => {
    if (isPlaying || isLoading) {
      pause();
    } else {
      play();
    }
  });

  stopButton.addEventListener("click", stop);


  // DESPLAZAMIENTO MANUAL

  scroll.addEventListener("scroll", () => {
    const currentScroll = scroll.scrollLeft;

    if (Math.abs(currentScroll - renderedScroll) <= 1) return;

    cancelPlayback();

    if (!scoreWidth) return;

    positionBeats = clamp(
      currentScroll / scoreWidth * totalBeats,
      0,
      totalBeats
    );

    renderedScroll = currentScroll;
  });


  // ACTUALIZAR DIMENSIONES

  const observer = new ResizeObserver(refresh);

  observer.observe(inner);
  observer.observe(scroll);


  // AMPLIACIÓN AUTOMÁTICA DE COMPASES

  function updateLength() {
    if (isPlaying) {
      positionBeats = audio.getBeat();
    }

    if (isPlaying || isLoading) {
      cancelPlayback();
    }

    positionBeats = clamp(
      positionBeats,
      0,
      totalBeats
    );

    renderMeasures();
    refresh();
  }

  document.addEventListener(
    "diway:scorelength",
    updateLength
  );


  // NÚMERO DE PISTAS

  function setTrackCount(count) {
    trackCount = count;

    board.style.setProperty("--track-count", count);

    board.hidden = count === 0;

    if (!count) {
      stop();
    }

    updateButtons();

    if (count) {
      refresh();
    }
  }


  // CAMBIOS MUSICALES

  function scoreChanged() {
    if (isPlaying || isLoading) {
      pause();
    }
  }

  renderMeasures();
  updateButtons();
  refresh();

  return {
    play,
    pause,
    stop,
    refresh,
    setTrackCount,
    scoreChanged,
    syncVolumes: audio.syncVolumes
  };
}


// INICIALIZACIÓN DEL SISTEMA MUSICAL

export function initMusic({ getTracks, getPreviewTracks }) {

  document.querySelector("#tempo-button").textContent =
    `${tempo} BPM`;

  document.querySelector("#time-signature-button").textContent =
    `${beatsPerMeasure}/4`;

  const composition = createTransport(
    document.querySelector(".tool__layout > .tool-board"),
    document.querySelector("#composition-play"),
    document.querySelector("#composition-stop"),
    getTracks
  );

  const preview = createTransport(
    document.querySelector(".track-editor__grid"),
    document.querySelector("#editor-play"),
    document.querySelector("#editor-stop"),
    getPreviewTracks
  );

  return {
    setTrackCount: composition.setTrackCount,

    openTrackPreview() {
      composition.pause();
      preview.stop();
      preview.refresh();
    },

    closeTrackPreview() {
      preview.stop();
    },

    stopAll() {
      composition.stop();
      preview.stop();
    },

    scoreChanged() {
      composition.scoreChanged();
      preview.scoreChanged();
    },

    syncVolumes() {
      composition.syncVolumes();
      preview.syncVolumes();
    }
  };
}