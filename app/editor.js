import { totalBeats } from "./music.js";


// CONFIGURACIÓN TIPOGRÁFICA Y MUSICAL

const melodicNotes = ["C", "D", "E", "F", "G", "A", "B", "c"];
const drumNotes = ["1", "2", "3", "4", "5"];
const fixedNotes = ["1", "2", "3"];

const validNotes = [...melodicNotes, ...drumNotes];

const svgNamespace = "http://www.w3.org/2000/svg";

const glyphHeight = 600;
const fontSize = 1000;
const baseDuration = 0.25;

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));


// DURACIÓN Y EXPANSIÓN

function canExpand(key) {

  return !fixedNotes.includes(key);
}


function getDurationValue(note) {

  return canExpand(note.key)
    ? clamp(Number(note.duration) || 0, 0, 100)
    : 0;
}


// Primera mitad: eje variable original

function getExpansion(note) {

  return Math.min(
    getDurationValue(note) * 20,
    1000
  );
}


// Segunda mitad: expansión adicional

function getExtraExpansion(note) {

  return 1 + Math.max(
    0,
    getDurationValue(note) - 50
  ) / 50;
}


// Proporción total del glifo

function getGlyphRatio(note) {

  const variableRatio =
    1 + getExpansion(note) / 200;

  return variableRatio * getExtraExpansion(note);
}


// Duración musical de la nota

export function getNoteDurationBeats(note) {

  const isDrum = drumNotes.includes(note.key);

  const rowRatio = isDrum ? 8 / 5 : 1;

  return baseDuration *
    rowRatio *
    getGlyphRatio(note);
}


function clampBeat(beat, note) {

  return clamp(
    beat,
    0,
    totalBeats - getNoteDurationBeats(note)
  );
}


// NORMALIZAR NOTAS GUARDADAS

export function normalizeNotes(notes, legacyDuration = false) {

  if (!Array.isArray(notes)) return [];

  return notes

    .filter(note =>

      note &&
      validNotes.includes(note.key) &&
      Number.isFinite(note.beat) &&
      note.beat >= 0 &&
      note.beat < totalBeats
    )

    .map(note => {

      const duration = getDurationValue(note);

      const normalized = {

        key: note.key,

        beat: note.beat,

        duration: legacyDuration
          ? duration / 2
          : duration,

        accidental: melodicNotes.includes(note.key) &&
          [-1, 0, 1].includes(note.accidental)
            ? note.accidental
            : 0
      };

      normalized.beat = clampBeat(
        normalized.beat,
        normalized
      );

      return normalized;
    });
}


// REPRESENTACIÓN DE LA TIPOGRAFÍA VARIABLE

function createSVG(tag, attributes = {}) {

  const element = document.createElementNS(
    svgNamespace,
    tag
  );

  Object.entries(attributes).forEach(([name, value]) => {

    element.setAttribute(name, value);
  });

  return element;
}


function renderGlyph(element, key, duration = 0) {

  element.dataset.glyph = key;

  const note = { key, duration };

  const expansion = getExpansion(note);

  const extraExpansion = getExtraExpansion(note);

  const width = glyphHeight * getGlyphRatio(note);

  const accidental = Number(element.dataset.accidental) || 0;

  const modified =
    accidental === 1 || accidental === -1;


  // Contenedor gráfico de la nota

  const svg = createSVG("svg", {

    viewBox: `0 0 ${width} ${glyphHeight}`,

    preserveAspectRatio: "xMidYMid meet",

    "aria-hidden": "true",

    focusable: "false"
  });


  // Glifo original de DI-WAY

  const text = createSVG("text", {

    x: 0,

    y: glyphHeight,

    fill: "currentColor",

    "font-size": fontSize,

    "font-weight": 400
  });

  text.style.fontFamily =
    'var(--font-glyph, "DI-WAY")';

  text.style.fontVariationSettings =
    `"ROND" 0, "TRZO" 0, "EXPN" ${expansion}`;

  text.textContent = key.toUpperCase();


  // Ajustar el tamaño de las notas modificadas

  const scale = modified ? 0.86 : 1;

  const x = width * (1 - scale) / 2;

  const y = accidental === 1
    ? glyphHeight * (1 - scale)
    : 0;


  // Expansión horizontal y modificadores

  text.setAttribute(

    "transform",

    `translate(${x} ${y}) scale(${extraExpansion * scale} ${scale})`
  );

  svg.append(text);


  // Línea del sostenido o bemol

  if (modified) {

    svg.append(

      createSVG("rect", {

        x: 0,

        y: accidental === 1
          ? 0
          : glyphHeight * 0.92,

        width,

        height: glyphHeight * 0.08,

        fill: "currentColor"
      })
    );
  }

  element.replaceChildren(svg);
}


// GLIFOS DE LAS INSTRUCCIONES Y LOS ACORDES

function initGuideGlyphs() {

  document.querySelectorAll(".track-editor__top .diway-glyph")

    .forEach(element => {

      const key =
        element.dataset.glyph ||
        element.textContent.trim();

      if (key) {

        renderGlyph(element, key);
      }
    });
}


// AJUSTAR EL PANEL DE ACORDES

function initChordPanel() {

  const chords = document.querySelector(
    ".track-editor__chords"
  );

  const content = chords.parentElement;
  const panel = content.closest("details");
  const summary = panel.querySelector("summary");
  const dialog = panel.closest(".tool-modal__dialog");


  function fitChordPanel() {

    if (!dialog.getClientRects().length) return;

    const dialogRect = dialog.getBoundingClientRect();

    const summaryRect = summary.getBoundingClientRect();

    const availableHeight =
      dialogRect.top +
      dialog.clientTop +
      dialog.clientHeight -
      summaryRect.bottom -
      20;

    content.style.setProperty(
      "--chord-panel-space",
      `${Math.max(0, Math.floor(availableHeight))}px`
    );
  }


  const observer = new ResizeObserver(fitChordPanel);

  observer.observe(dialog);
  observer.observe(summary);

  panel.addEventListener("toggle", fitChordPanel);
}


// DATOS DE LAS PARTITURAS

function getNoteRows(track) {

  return track.instrument === "Drums"
    ? drumNotes
    : melodicNotes;
}


function getNotes(track) {

  if (!Array.isArray(track.notes)) {

    track.notes = [];
  }

  return track.notes;
}


function getVisibleNotes(track) {

  const rows = getNoteRows(track);

  return getNotes(track)

    .map((note, index) => ({ note, index }))

    .filter(({ note }) => rows.includes(note.key));
}


function getNoteEnd(note) {

  return note.beat + getNoteDurationBeats(note);
}


// POSICIÓN Y ANCHURA DE LAS NOTAS

function updateNotePosition(element, note) {

  element.style.setProperty(

    "--note-x",

    `${note.beat / totalBeats * 100}%`
  );

  element.style.setProperty(

    "--note-width",

    `${getNoteDurationBeats(note) / totalBeats * 100}%`
  );
}


// REPRESENTACIÓN DE LAS NOTAS

export function renderNotes(
  staff,
  track,
  { editable = false, selectedIndex = -1 } = {}
) {

  let layer = staff.querySelector(".diway-notes");

  if (!layer) {

    layer = document.createElement("div");

    layer.className = "diway-notes";

    staff.append(layer);
  }

  layer.replaceChildren();

  layer.setAttribute("aria-hidden", String(!editable));

  const rows = getNoteRows(track);


  getVisibleNotes(track).forEach(({ note, index }) => {

    const element = document.createElement(
      editable ? "button" : "span"
    );

    const glyph = document.createElement("span");

    const row = rows.length - 1 - rows.indexOf(note.key);

    element.className = "diway-note";

    updateNotePosition(element, note);

    element.style.setProperty(

      "--note-y",

      `${row / rows.length * 100}%`
    );


    // Glifo variable

    glyph.className = "diway-glyph";

    glyph.dataset.accidental =
      track.instrument === "Drums"
        ? 0
        : note.accidental || 0;

    glyph.setAttribute("aria-hidden", "true");

    renderGlyph(
      glyph,
      note.key,
      note.duration
    );


    // Nota seleccionable

    if (editable) {

      element.type = "button";

      element.classList.add("diway-note--editable");

      element.dataset.noteIndex = index;

      const name = note.key === "c"
        ? "High C"
        : note.key;

      const modifier =
        note.accidental === 1 ? " sharp" :
        note.accidental === -1 ? " flat" : "";

      element.setAttribute(

        "aria-label",

        `${name}${modifier}`
      );

      element.setAttribute(

        "aria-pressed",

        String(index === selectedIndex)
      );
    }

    element.append(glyph);

    layer.append(element);
  });
}


// EDITOR INDIVIDUAL

export function createNoteEditor({ staff, onChange }) {

  const scroll = staff.closest(".tool-board__scroll");

  const durationInput = document.querySelector(
    "#editor-duration"
  );

  const modifierButtons = document.querySelectorAll(
    ".track-editor__modifier[data-modifier]"
  );

  let track = null;

  let selectedIndex = -1;

  let insertionBeat = null;

  let drag = null;

  let dragFrame = 0;


  // NOTA SELECCIONADA

  function getSelectedNote() {

    return track
      ? getNotes(track)[selectedIndex]
      : null;
  }


  // MODIFICADORES

  function updateModifiers() {

    const note = getSelectedNote();

    const available = Boolean(
      track &&
      note &&
      track.instrument !== "Drums"
    );

    modifierButtons.forEach(button => {

      const modifier = Number(button.dataset.modifier);

      const glyph = button.querySelector(".diway-glyph");

      button.disabled = !available;

      button.setAttribute(

        "aria-pressed",

        String(
          available && note.accidental === modifier
        )
      );

      renderGlyph(
        glyph,
        available ? note.key : "C"
      );
    });
  }


  // SLIDER DE DURACIÓN

  function updateDurationControl() {

    const note = getSelectedNote();

    const fixed = Boolean(
      note && !canExpand(note.key)
    );

    durationInput.disabled = !track || fixed;

    const currentNote = note || {

      key: "C",

      duration: track?.duration || 0
    };

    durationInput.value = getDurationValue(currentNote);

    const expansion = getExpansion(currentNote);

    const extra = getExtraExpansion(currentNote);

    durationInput.title = fixed

      ? "This percussion glyph has a fixed duration."

      : `EXPN: ${expansion} | Extra expansion: ${extra.toFixed(2)}x`;

    durationInput.setAttribute(

      "aria-valuetext",

      note

        ? `${getNoteDurationBeats(note).toFixed(2)} beats`

        : `Expansion ${expansion}, additional stretch ${extra.toFixed(2)}`
    );
  }


  function updateControls() {

    updateModifiers();

    updateDurationControl();
  }


  // ACTUALIZAR LA PARTITURA INDIVIDUAL

  function refresh() {

    if (!track) return;

    const visible = getVisibleNotes(track);

    if (!visible.some(({ index }) => index === selectedIndex)) {

      selectedIndex = -1;
    }

    renderNotes(staff, track, {

      editable: true,

      selectedIndex
    });

    updateControls();
  }


  // SELECCIONAR UNA NOTA

  function selectNote(index) {

    selectedIndex = index;

    staff.querySelectorAll("[data-note-index]")

      .forEach(element => {

        element.setAttribute(

          "aria-pressed",

          String(Number(element.dataset.noteIndex) === index)
        );
      });

    const note = getSelectedNote();

    if (note) {

      insertionBeat = getNoteEnd(note);
    }

    updateControls();
  }


  // COMUNICAR LOS CAMBIOS

  function commitChanges() {

    refresh();

    onChange(track);
  }


  // CONVERTIR LA POSICIÓN DEL RATÓN EN TIEMPO MUSICAL

  function getBeatFromPointer(clientX) {

    const rect = staff.getBoundingClientRect();

    return clamp(

      (clientX - rect.left) / rect.width * totalBeats,

      0,

      totalBeats
    );
  }


  // ÚLTIMA POSICIÓN DE ESCRITURA

  function getLastBeat() {

    return getVisibleNotes(track).reduce(

      (end, { note }) => Math.max(
        end,
        getNoteEnd(note)
      ),

      0
    );
  }


  // ESCRIBIR UNA NOTA

  function addNote(key) {

    const notes = getNotes(track);

    const note = {

      key,

      beat: insertionBeat ?? getLastBeat(),

      duration: canExpand(key)
        ? clamp(Number(track.duration) || 0, 0, 100)
        : 0,

      accidental: 0
    };

    if (getNoteEnd(note) > totalBeats) return;

    notes.push(note);

    selectedIndex = notes.length - 1;

    insertionBeat = getNoteEnd(note);

    commitChanges();

    scroll.focus({ preventScroll: true });

    revealNote();
  }


  // MOSTRAR LA NOTA SI ESTÁ FUERA DE LA ZONA VISIBLE

  function revealNote() {

    const element = staff.querySelector(
      `[data-note-index="${selectedIndex}"]`
    );

    if (!element) return;

    const noteRect = element.getBoundingClientRect();

    const scrollRect = scroll.getBoundingClientRect();

    if (noteRect.right > scrollRect.right) {

      scroll.scrollLeft +=
        noteRect.right - scrollRect.right;

    } else if (noteRect.left < scrollRect.left) {

      scroll.scrollLeft -=
        scrollRect.left - noteRect.left;
    }
  }


  // ELIMINAR UNA NOTA

  function removeNote() {

    const note = getSelectedNote();

    if (!note) return;

    insertionBeat = note.beat;

    getNotes(track).splice(selectedIndex, 1);

    selectedIndex = -1;

    commitChanges();

    scroll.focus({ preventScroll: true });
  }


  // APLICAR SOSTENIDO O BEMOL

  function applyModifier(modifier) {

    const note = getSelectedNote();

    if (!note || track.instrument === "Drums") return;

    note.accidental =
      note.accidental === modifier
        ? 0
        : modifier;

    commitChanges();
  }


  modifierButtons.forEach(button => {

    button.addEventListener("click", () => {

      applyModifier(Number(button.dataset.modifier));
    });
  });


  // CAMBIAR LA DURACIÓN DE LA NOTA SELECCIONADA

  durationInput.addEventListener("input", () => {

    if (!track) return;

    const duration = Number(durationInput.value);

    const note = getSelectedNote();

    if (!note) {

      track.duration = duration;

      updateDurationControl();

      onChange(track);

      return;
    }

    if (!canExpand(note.key)) return;

    note.duration = duration;

    note.beat = clampBeat(note.beat, note);

    insertionBeat = getNoteEnd(note);

    commitChanges();
  });


  // ARRASTRE HORIZONTAL DE LAS NOTAS

  function updateDragPosition() {

    if (!drag) return;

    const pointerBeat = getBeatFromPointer(
      drag.clientX
    );

    drag.note.beat = clampBeat(

      pointerBeat - drag.offset,

      drag.note
    );

    updateNotePosition(
      drag.element,
      drag.note
    );
  }


  // SCROLL AUTOMÁTICO DURANTE EL ARRASTRE

  function animateDrag() {

    if (!drag) return;

    const rect = scroll.getBoundingClientRect();

    const edge = 40;

    let speed = 0;

    if (drag.clientX < rect.left + edge) {

      speed = -clamp(

        (rect.left + edge - drag.clientX) * 0.25,

        0,

        18
      );

    } else if (drag.clientX > rect.right - edge) {

      speed = clamp(

        (drag.clientX - rect.right + edge) * 0.25,

        0,

        18
      );
    }

    if (speed) {

      scroll.scrollLeft += speed;

      updateDragPosition();
    }

    dragFrame = requestAnimationFrame(animateDrag);
  }


  // EMPEZAR A ARRASTRAR O ESTABLECER POSICIÓN DE ESCRITURA

  staff.addEventListener("pointerdown", event => {

    if (!track || event.button !== 0 || drag) return;

    const element = event.target.closest("[data-note-index]");

    if (!element) {

      selectNote(-1);

      insertionBeat = getBeatFromPointer(event.clientX);

      scroll.focus({ preventScroll: true });

      return;
    }

    event.preventDefault();

    selectNote(Number(element.dataset.noteIndex));

    const note = getSelectedNote();

    if (!note) return;

    drag = {

      pointerId: event.pointerId,

      element,

      note,

      originalBeat: note.beat,

      startX: event.clientX,

      clientX: event.clientX,

      offset: getBeatFromPointer(event.clientX) - note.beat,

      moved: false
    };

    staff.setPointerCapture(event.pointerId);

    scroll.focus({ preventScroll: true });
  });


  // MOVER LA NOTA

  staff.addEventListener("pointermove", event => {

    if (!drag || drag.pointerId !== event.pointerId) return;

    drag.clientX = event.clientX;

    if (!drag.moved) {

      if (Math.abs(event.clientX - drag.startX) < 3) return;

      drag.moved = true;

      drag.element.classList.add("is-dragging");

      dragFrame = requestAnimationFrame(animateDrag);
    }

    updateDragPosition();
  });


  // TERMINAR O CANCELAR EL ARRASTRE

  function finishDrag(cancelled = false) {

    if (!drag) return;

    const currentDrag = drag;

    drag = null;

    cancelAnimationFrame(dragFrame);

    dragFrame = 0;

    currentDrag.element.classList.remove("is-dragging");

    if (staff.hasPointerCapture(currentDrag.pointerId)) {

      staff.releasePointerCapture(currentDrag.pointerId);
    }

    if (cancelled) {

      currentDrag.note.beat = currentDrag.originalBeat;

      refresh();

    } else if (currentDrag.moved) {

      insertionBeat = getNoteEnd(currentDrag.note);

      commitChanges();
    }
  }


  staff.addEventListener("pointerup", event => {

    if (drag?.pointerId === event.pointerId) {

      finishDrag();
    }
  });


  staff.addEventListener("pointercancel", event => {

    if (drag?.pointerId === event.pointerId) {

      finishDrag(true);
    }
  });


  staff.addEventListener("lostpointercapture", event => {

    if (drag?.pointerId === event.pointerId) {

      finishDrag(true);
    }
  });


  // SELECCIÓN DE UNA NOTA MEDIANTE TECLADO

  staff.addEventListener("click", event => {

    if (!track || event.detail !== 0) return;

    const element = event.target.closest("[data-note-index]");

    if (element) {

      selectNote(Number(element.dataset.noteIndex));

      scroll.focus({ preventScroll: true });
    }
  });


  // ESCRITURA MEDIANTE TECLADO

  scroll.addEventListener("keydown", event => {

    if (
      !track ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.repeat ||
      drag
    ) {

      return;
    }

    if (
      event.key === "Backspace" ||
      event.key === "Delete"
    ) {

      if (getSelectedNote()) {

        event.preventDefault();

        removeNote();
      }

      return;
    }

    let key = event.key.toUpperCase();

    if (key === "C" && event.shiftKey) {

      key = "c";
    }

    if (!getNoteRows(track).includes(key)) return;

    event.preventDefault();

    addNote(key);
  });


  // APERTURA Y CIERRE DEL EDITOR

  function open(currentTrack) {

    track = currentTrack;

    selectedIndex = -1;

    insertionBeat = null;

    refresh();
  }


  function close() {

    finishDrag(true);

    track = null;

    selectedIndex = -1;

    insertionBeat = null;

    staff.querySelector(".diway-notes")?.replaceChildren();

    updateControls();
  }


  initGuideGlyphs();

  initChordPanel();

  updateControls();


  return {

    open,

    close,

    refresh
  };
}