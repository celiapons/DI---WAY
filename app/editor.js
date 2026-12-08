import {
  totalBeats,
  ensureScoreLength
} from "./music.js";


// CONFIGURACIÓN TIPOGRÁFICA Y MUSICAL

const melodicNotes = ["C", "D", "E", "F", "G", "A", "B", "c"];
const drumNotes = ["1", "2", "3", "4", "5"];
const fixedNotes = ["1", "2", "3"];

const validNotes = [...melodicNotes, ...drumNotes];

const svgNamespace = "http://www.w3.org/2000/svg";

const glyphHeight = 600;
const fontSize = 1000;
const baseDuration = 0.25;
const epsilon = 0.000001;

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

function getExpansion(note) {
  return Math.min(getDurationValue(note) * 20, 1000);
}

function getExtraExpansion(note) {
  return 1 + Math.max(0, getDurationValue(note) - 50) / 50;
}

function getGlyphRatio(note) {
  const variableRatio = 1 + getExpansion(note) / 200;

  return variableRatio * getExtraExpansion(note);
}

export function getNoteDurationBeats(note) {
  const rowRatio = drumNotes.includes(note.key)
    ? 8 / 5
    : 1;

  return baseDuration * rowRatio * getGlyphRatio(note);
}

function getNoteEnd(note) {
  return note.beat + getNoteDurationBeats(note);
}

function clampBeat(beat, note) {
  return clamp(
    beat,
    0,
    Math.max(0, totalBeats - getNoteDurationBeats(note))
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
            : 0,

        octaveOffset: Number.isInteger(note.octaveOffset)
          ? clamp(note.octaveOffset, -3, 3)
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
  const element = document.createElementNS(svgNamespace, tag);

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
  const modified = accidental === 1 || accidental === -1;

  const svg = createSVG("svg", {
    viewBox: `0 0 ${width} ${glyphHeight}`,
    preserveAspectRatio: "xMidYMid meet",
    "aria-hidden": "true",
    focusable: "false"
  });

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


  // EXPANSIÓN Y MODIFICADORES

  const scale = modified ? 0.86 : 1;
  const x = width * (1 - scale) / 2;

  const y = accidental === 1
    ? glyphHeight * (1 - scale)
    : 0;

  text.setAttribute(
    "transform",
    `translate(${x} ${y}) scale(${extraExpansion * scale} ${scale})`
  );

  svg.append(text);

  if (modified) {
    svg.append(
      createSVG("rect", {
        x: 0,
        y: accidental === 1 ? 0 : glyphHeight * 0.92,
        width,
        height: glyphHeight * 0.08,
        fill: "currentColor"
      })
    );
  }

  element.replaceChildren(svg);
}


// GLIFOS DE LAS INSTRUCCIONES

function initGuideGlyphs() {
  document.querySelectorAll(".track-editor__top .diway-glyph")
    .forEach(element => {
      const key =
        element.dataset.glyph || element.textContent.trim();

      if (key) {
        renderGlyph(element, key);
      }
    });
}


// ALTURA DEL PANEL DE ACORDES

function initChordPanel() {
  const chords = document.querySelector(".track-editor__chords");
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
    .filter(({ note }) =>
      note &&
      rows.includes(note.key) &&
      Number.isFinite(note.beat) &&
      note.beat >= 0 &&
      note.beat < totalBeats
    );
}


// DURACIÓN DEL BUCLE

export function getLoopDuration(track) {
  return getVisibleNotes(track).reduce(
    (end, { note }) => Math.max(end, getNoteEnd(note)),
    0
  );
}


// EVENTOS DE REPRODUCCIÓN Y BUCLES

export function getTrackPlaybackEvents(track, endBeat = totalBeats) {
  const notes = getVisibleNotes(track);
  const loopDuration = getLoopDuration(track);
  const events = [];

  const limit = clamp(endBeat, 0, totalBeats);

  if (!notes.length || loopDuration <= 0 || !limit) {
    return events;
  }

  const repetitions = track.loop
    ? Math.ceil(limit / loopDuration)
    : 1;

  for (let repetition = 0; repetition < repetitions; repetition++) {
    const offset = repetition * loopDuration;

    notes.forEach(({ note, index }) => {
      const beat = note.beat + offset;

      if (beat >= limit - epsilon) return;

      events.push({
        note,
        index,
        beat,

        durationBeats: Math.min(
          getNoteDurationBeats(note),
          limit - beat
        ),

        repetition
      });
    });
  }

  return events.sort((a, b) => a.beat - b.beat);
}


// POSICIÓN Y ANCHURA DE LAS NOTAS

function updateNotePosition(element, note, beat = note.beat) {
  element.style.setProperty(
    "--note-x",
    `${beat / totalBeats * 100}%`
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
  const events = getTrackPlaybackEvents(track);

  const fragment = document.createDocumentFragment();

  events.forEach(({ note, index, beat, durationBeats, repetition }) => {

    const repeated = repetition > 0;
    const selectable = editable && !repeated;

    const element = document.createElement(
      selectable ? "button" : "span"
    );

    const glyph = document.createElement("span");

    const row = rows.length - 1 - rows.indexOf(note.key);

    element.className = "diway-note";

    updateNotePosition(element, note, beat);

    element.style.setProperty(
      "--note-y",
      `${row / rows.length * 100}%`
    );

    glyph.className = "diway-glyph";

    glyph.dataset.accidental =
      track.instrument === "Drums"
        ? 0
        : note.accidental || 0;

    glyph.setAttribute("aria-hidden", "true");

    renderGlyph(glyph, note.key, note.duration);


    // REPETICIONES AUTOMÁTICAS

    if (repeated) {
      element.classList.add("diway-note--repeat");
      element.setAttribute("aria-hidden", "true");
    }


    // RECORTE AL FINAL DE LA COMPOSICIÓN

    const fullDuration = getNoteDurationBeats(note);

    if (durationBeats < fullDuration - epsilon) {
      const hiddenPercentage =
        (1 - durationBeats / fullDuration) * 100;

      element.style.clipPath =
        `inset(0 ${hiddenPercentage}% 0 0)`;
    }


    // NOTAS EDITABLES

    if (selectable) {
      element.type = "button";
      element.classList.add("diway-note--editable");
      element.dataset.noteIndex = index;

      const name = note.key === "c"
        ? "High C"
        : note.key;

      const modifier =
        note.accidental === 1 ? " sharp" :
        note.accidental === -1 ? " flat" : "";

      const octave = note.octaveOffset
        ? `, octave offset ${note.octaveOffset}`
        : "";

      element.setAttribute(
        "aria-label",
        `${name}${modifier}${octave}`
      );

      element.setAttribute(
        "aria-pressed",
        String(index === selectedIndex)
      );
    }

    element.append(glyph);
    fragment.append(element);
  });

  layer.append(fragment);
}


// EDITOR COMPARTIDO

export function createNoteEditor({
  staff,
  durationInput = document.querySelector("#editor-duration"),
  main = false,
  onActivate = () => {},
  onChange
}) {

  const scroll = staff.closest(".tool-board__scroll");

  const keyboardTarget = main ? staff : scroll;

  const modifierButtons = main
    ? []
    : document.querySelectorAll(
        ".track-editor__modifier[data-modifier]"
      );

  let track = null;
  let selectedIndex = -1;
  let insertionBeat = null;

  let drag = null;
  let dragFrame = 0;

  if (main) {
    staff.tabIndex = 0;
  }


  // ACTIVACIÓN Y FOCO

  function focusScore() {
    keyboardTarget.focus({ preventScroll: true });
  }

  staff.addEventListener("focusin", () => {
    if (track) onActivate(track);
  });

  durationInput.addEventListener("focus", () => {
    if (track) onActivate(track);
  });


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
      track && note && track.instrument !== "Drums"
    );

    modifierButtons.forEach(button => {
      const modifier = Number(button.dataset.modifier);
      const glyph = button.querySelector(".diway-glyph");

      button.disabled = !available;

      button.setAttribute(
        "aria-pressed",
        String(available && note.accidental === modifier)
      );

      renderGlyph(glyph, available ? note.key : "C");
    });
  }


  // SLIDER DE DURACIÓN

  function updateDurationControl() {
    const note = getSelectedNote();
    const fixed = Boolean(note && !canExpand(note.key));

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


  // ACTUALIZAR PARTITURA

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


  // SELECCIONAR NOTAS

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

  function clearSelection() {
    finishDrag(true);

    insertionBeat = null;

    selectNote(-1);
  }

  function commitChanges() {
    refresh();
    onChange(track);
  }


  // POSICIÓN TEMPORAL DEL PUNTERO

  function getBeatFromPointer(clientX) {
    const rect = staff.getBoundingClientRect();

    if (!rect.width) return 0;

    return clamp(
      (clientX - rect.left) / rect.width * totalBeats,
      0,
      totalBeats
    );
  }


  // INTRODUCIR NOTAS

  function addNote(key) {
    const notes = getNotes(track);

    const note = {
      key,
      beat: insertionBeat ?? getLoopDuration(track),

      duration: canExpand(key)
        ? clamp(Number(track.duration) || 0, 0, 100)
        : 0,

      accidental: 0,

      octaveOffset: track.instrument === "Drums"
        ? 0
        : clamp(Number(track.octaveOffset) || 0, -3, 3)
    };

    // Ampliar antes de insertar la nota si es necesario.

    ensureScoreLength(getNoteEnd(note));

    notes.push(note);

    selectedIndex = notes.length - 1;
    insertionBeat = getNoteEnd(note);

    commitChanges();
    focusScore();
    revealNote();
  }


  // MOSTRAR LA NOTA SELECCIONADA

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


  // ELIMINAR NOTAS

  function removeNote() {
    const note = getSelectedNote();

    if (!note) return;

    insertionBeat = note.beat;

    getNotes(track).splice(selectedIndex, 1);

    selectedIndex = -1;

    commitChanges();
    focusScore();
  }


  // SOSTENIDOS Y BEMOLES

  function applyModifier(modifier) {
    const note = getSelectedNote();

    if (!note || track.instrument === "Drums") return;

    note.accidental =
      note.accidental === modifier ? 0 : modifier;

    commitChanges();
  }

  modifierButtons.forEach(button => {
    button.addEventListener("click", () => {
      applyModifier(Number(button.dataset.modifier));
    });
  });


  // MODIFICAR DURACIÓN

  durationInput.addEventListener("input", () => {
    if (!track) return;

    const duration = Number(durationInput.value);

    onActivate(track);

    const note = getSelectedNote();

    if (!note) {
      track.duration = duration;

      updateDurationControl();
      onChange(track);

      return;
    }

    if (!canExpand(note.key)) return;

    note.duration = duration;

    ensureScoreLength(getNoteEnd(note));

    insertionBeat = getNoteEnd(note);

    commitChanges();
  });


  // ARRASTRE HORIZONTAL

  function updateDragPosition() {
    if (!drag) return;

    const pointerBeat = getBeatFromPointer(drag.clientX);

    drag.note.beat = clampBeat(
      pointerBeat - drag.offset,
      drag.note
    );

    updateNotePosition(drag.element, drag.note);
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


  // ACTIVAR PARTITURA O INICIAR ARRASTRE

  staff.addEventListener("pointerdown", event => {
    if (!track || event.button !== 0 || drag) return;

    onActivate(track);

    const element = event.target.closest("[data-note-index]");

    if (!element) {
      selectNote(-1);

      insertionBeat = getBeatFromPointer(event.clientX);

      focusScore();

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

    focusScore();
  });


  // MOVER NOTA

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


  // TERMINAR O CANCELAR ARRASTRE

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
      ensureScoreLength(getNoteEnd(currentDrag.note));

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


  // SELECCIÓN MEDIANTE TECLADO

  staff.addEventListener("click", event => {
    if (!track || event.detail !== 0) return;

    const element = event.target.closest("[data-note-index]");

    if (element) {
      onActivate(track);

      selectNote(Number(element.dataset.noteIndex));

      focusScore();
    }
  });


  // ESCRITURA MEDIANTE TECLADO

  keyboardTarget.addEventListener("keydown", event => {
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

    onActivate(track);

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


  // INICIALIZACIÓN DEL EDITOR INDIVIDUAL

  if (!main) {
    initGuideGlyphs();
    initChordPanel();
  }

  updateControls();

  return {
    open,
    close,
    refresh,
    clearSelection
  };
}