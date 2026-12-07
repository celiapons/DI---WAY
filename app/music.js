// CONFIGURACIÓN MUSICAL

const tempo = 120;
const beatsPerMeasure = 4;
const beatUnit = 4;
const measureCount = 16;

export const totalBeats = measureCount * beatsPerMeasure;

const millisecondsPerBeat = 60000 / tempo;


// REPRODUCTOR MUSICAL REUTILIZABLE

function createTransport(board, playButton, stopButton) {

  const boardScroll = board.querySelector(".tool-board__scroll");
  const boardInner = board.querySelector(".tool-board__inner");
  const measureLabels = board.querySelector(".tool-board__measure-labels");

  const [playIcon, pauseIcon] = playButton.querySelectorAll("svg");

  let trackCount = 0;
  let isPlaying = false;
  let positionBeats = 0;
  let playbackStartTime = 0;
  let animationFrame = 0;

  let scoreWidth = 0;
  let renderedScroll = 0;


  // Configuración de los compases

  board.style.setProperty("--measure-count", measureCount);

  for (let i = 1; i <= measureCount; i++) {

    const label = document.createElement("span");

    label.textContent = i;

    measureLabels.append(label);
  }


  // Posición visual

  function renderPlaybackPosition() {

    if (!scoreWidth) return;

    boardScroll.scrollLeft =
      positionBeats / totalBeats * scoreWidth;

    renderedScroll = boardScroll.scrollLeft;
  }


  function updateScoreWidth() {

    scoreWidth = boardInner.getBoundingClientRect().width;

    renderPlaybackPosition();
  }


  // Estado del botón Play / Pause

  function updatePlaybackButton() {

    playIcon.toggleAttribute("hidden", isPlaying);
    pauseIcon.toggleAttribute("hidden", !isPlaying);

    playButton.classList.toggle("is-playing", isPlaying);

    playButton.setAttribute(
      "aria-label",
      isPlaying ? "Pause" : "Play"
    );
  }


  // Reloj musical

  function getPlaybackBeat(now) {

    const elapsedTime = now - playbackStartTime;

    return Math.min(
      totalBeats,
      Math.max(0, elapsedTime / millisecondsPerBeat)
    );
  }


  function animatePlayback(now) {

    if (!isPlaying) return;

    positionBeats = getPlaybackBeat(now);

    renderPlaybackPosition();

    if (positionBeats >= totalBeats) {

      haltPlayback();

      return;
    }

    animationFrame = requestAnimationFrame(animatePlayback);
  }


  // Play

  function play() {

    if (!trackCount || isPlaying) return;

    updateScoreWidth();

    if (!scoreWidth) return;

    if (positionBeats >= totalBeats) {

      positionBeats = 0;

      renderPlaybackPosition();
    }

    playbackStartTime =
      performance.now() - positionBeats * millisecondsPerBeat;

    isPlaying = true;

    updatePlaybackButton();

    animationFrame = requestAnimationFrame(animatePlayback);
  }


  // Pause

  function pause() {

    if (!isPlaying) return;

    positionBeats = getPlaybackBeat(performance.now());

    haltPlayback();

    renderPlaybackPosition();
  }


  function haltPlayback() {

    isPlaying = false;

    cancelAnimationFrame(animationFrame);

    animationFrame = 0;

    updatePlaybackButton();
  }


  // Stop

  function stop() {

    haltPlayback();

    positionBeats = 0;

    boardScroll.scrollLeft = 0;

    renderedScroll = boardScroll.scrollLeft;
  }


  // Eventos de reproducción

  playButton.addEventListener("click", () => {

    if (isPlaying) {

      pause();

    } else {

      play();
    }
  });


  stopButton.addEventListener("click", stop);


  // Desplazamiento manual

  boardScroll.addEventListener("pointerdown", pause);


  boardScroll.addEventListener("wheel", event => {

    if (event.deltaX || event.shiftKey) {

      pause();
    }

  }, { passive: true });


  boardScroll.addEventListener("keydown", event => {

    if (
      ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
    ) {

      pause();
    }
  });


  boardScroll.addEventListener("scroll", () => {

    const scroll = boardScroll.scrollLeft;

    if (!scoreWidth || scroll === renderedScroll) {

      return;
    }

    if (isPlaying) {

      haltPlayback();
    }

    positionBeats = scroll >= scoreWidth - 1
      ? totalBeats
      : Math.max(
          0,
          Math.min(totalBeats, scroll / scoreWidth * totalBeats)
        );

    renderedScroll = scroll;
  });


  // Actualización de las dimensiones

  const scoreObserver = new ResizeObserver(updateScoreWidth);

  scoreObserver.observe(boardInner);


  // Número de pistas

  function setTrackCount(count) {

    trackCount = count;

    const hasTracks = trackCount > 0;

    board.style.setProperty("--track-count", trackCount);

    if (!hasTracks) {

      stop();
    }

    board.hidden = !hasTracks;

    playButton.disabled = !hasTracks;
    stopButton.disabled = !hasTracks;
  }


  updatePlaybackButton();


  return {
    pause,
    stop,
    setTrackCount,
    refresh: updateScoreWidth
  };
}


// INICIALIZACIÓN DEL SISTEMA MUSICAL

export function initMusic() {

  const tempoButton = document.querySelector("#tempo-button");
  const timeSignatureButton = document.querySelector("#time-signature-button");

  tempoButton.textContent = `${tempo} BPM`;
  timeSignatureButton.textContent = `${beatsPerMeasure}/${beatUnit}`;


  // Reproductor general

  const composition = createTransport(
    document.querySelector(".tool__layout > .tool-board"),
    document.querySelector("#composition-play"),
    document.querySelector("#composition-stop")
  );


  // Reproductor individual

  const preview = createTransport(
    document.querySelector(".track-editor__grid"),
    document.querySelector("#editor-play"),
    document.querySelector("#editor-stop")
  );


  composition.setTrackCount(0);

  preview.setTrackCount(1);


  // Abrir la reproducción individual

  function openTrackPreview() {

    composition.pause();

    preview.stop();

    preview.refresh();
  }


  // Cerrar la reproducción individual

  function closeTrackPreview() {

    preview.stop();
  }


  return {
    setTrackCount: composition.setTrackCount,
    openTrackPreview,
    closeTrackPreview
  };
}


// DIVISIONES DE LAS PARTITURAS

export function updateStaff(staff, track) {

  const isDrums = track.instrument === "Drums";

  staff.classList.toggle("tool-board__staff--5", isDrums);
  staff.classList.toggle("tool-board__staff--8", !isDrums);
}