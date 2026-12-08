import {
  initMusic,
  updateStaff,
  activeExample,
  measureCount,
  initialMeasureCount,
  beatsPerMeasure,
  setMeasureCount
} from "./music.js";

import {
  createNoteEditor,
  normalizeNotes,
  getNoteDurationBeats
} from "./editor.js";


// CONFIGURACIÓN DEL PROYECTO

const instruments = [
  "Piano",
  "Drums",
  "Guitar",
  "Bass"
];

const trackColors = [
  "#d8c780",
  "#b9602c",
  "#5f8ea9",
  "#739785",
  "#ac789e",
  "#ce7970",
  "#8b91b6",
  "#a5a66c"
];

const projectKey = activeExample

  ? `di-way-example-${activeExample.id}`

  : "di-way-project";

const autoSaveKey = "di-way-autosave";

const artworkKey = "di-way-artwork";

const artworkReturnKey = "di-way-artwork-return";

const tracks = [];

const trackViews = new Map();


// ELEMENTOS DE COMPOSITION TOOL

const trackList =
  document.querySelector(".tool-sidebar__tracks");

const staffList =
  document.querySelector(".tool__layout .tool-board__staffs");

const trackTemplate =
  document.querySelector("#track-template");

const addTrackButton =
  document.querySelector(".tool-sidebar__add");

const artworkButton =
  document.querySelector(".tool__artwork-button");


// AJUSTES DEL PROYECTO

const projectModal =
  document.querySelector("#project-settings-modal");

const projectName =
  document.querySelector("#project-name");

const projectAuthor =
  document.querySelector("#project-author");

const projectDescription =
  document.querySelector("#project-description");

const autoSaveInput =
  document.querySelector("#project-autosave");

const autoSaveStatus =
  document.querySelector("#autosave-status");

const resetProjectButton =
  document.querySelector("#reset-project");

const projectFields = {

  name: projectName,

  author: projectAuthor,

  description: projectDescription
};


// EDITOR INDIVIDUAL

const editorModal =
  document.querySelector("#track-editor-modal");

const editorTitle =
  document.querySelector("#editor-title");

const editorStaff =
  document.querySelector(".track-editor__staff");

const editorColor =
  document.querySelector("#editor-color");

const editorSwatch =
  document.querySelector(".track-editor__swatch");

const editorVolume =
  document.querySelector("#editor-volume");


// ESTADOS DEL PROYECTO

let nextTrackNumber = 1;

let activeTrack = null;
let activeGeneralTrack = null;
let activeDropdown = null;
let activeModal = null;
let previousFocus = null;


// SISTEMA DE REPRODUCCIÓN

const music = initMusic({

  getTracks: () => tracks,

  getPreviewTracks: () =>
    activeTrack ? [activeTrack] : []
});


// EDITOR INDIVIDUAL

const noteEditor = createNoteEditor({

  staff: editorStaff,

  onChange(track) {

    music.scoreChanged();

    trackViews.get(track.id)
      ?.noteEditor.refresh();

    saveProject();
  }
});


// ACTUALIZAR PARTITURAS AL AMPLIAR COMPASES

document.addEventListener("diway:scorelength", () => {

  trackViews.forEach(view => {

    view.noteEditor.refresh();
  });

  if (activeTrack) {

    noteEditor.refresh();
  }
});


// ACTIVAR UNA PARTITURA GENERAL

function activateGeneralTrack(track) {

  if (activeGeneralTrack === track) return;

  if (activeGeneralTrack) {

    const previous = trackViews.get(
      activeGeneralTrack.id
    );

    if (previous) {

      previous.noteEditor.clearSelection();

      previous.staff.classList.remove("is-active");

      previous.card.classList.remove("is-selected");
    }
  }

  activeGeneralTrack = track;

  if (!track) return;

  const view = trackViews.get(track.id);

  if (!view) return;

  view.staff.classList.add("is-active");

  view.card.classList.add("is-selected");
}


// AUTOGUARDADO

function updateAutoSaveStatus(error = false) {

  const message = autoSaveInput.checked

    ? "Automatically save changes while you work."

    : "Changes will not be saved automatically.";

  autoSaveStatus.textContent = error

    ? "Browser storage is unavailable or could not be read."

    : message;
}


// DATOS ACTUALES DEL PROYECTO

function getProjectData() {

  return {

    version: 3,

    name: projectName.value,

    author: projectAuthor.value,

    description: projectDescription.value,

    measureCount,

    nextTrackNumber,

    tracks
  };
}


// GUARDAR PROYECTO

function saveProject() {

  if (!autoSaveInput.checked) return true;

  try {

    localStorage.setItem(

      projectKey,

      JSON.stringify(getProjectData())
    );

    updateAutoSaveStatus();

    return true;

  } catch (error) {

    console.error(
      "Could not save project:",
      error
    );

    updateAutoSaveStatus(true);

    return false;
  }
}


// VALIDAR COMPOSICIONES GUARDADAS

function isValidProject(project) {

  if (

    !project ||

    ![1, 2, 3].includes(project.version) ||

    !Array.isArray(project.tracks)
  ) {

    return false;
  }

  const ids = new Set();

  return project.tracks.every(track => {

    if (

      !track ||

      typeof track.id !== "string" ||

      !/^track-\d+$/.test(track.id) ||

      ids.has(track.id) ||

      typeof track.name !== "string" ||

      !instruments.includes(track.instrument) ||

      !/^#[0-9a-f]{6}$/i.test(track.color) ||

      typeof track.loop !== "boolean" ||

      ![track.volume, track.duration].every(value =>

        Number.isFinite(value) &&

        value >= 0 &&

        value <= 100
      )
    ) {

      return false;
    }

    ids.add(track.id);

    return true;
  });
}


// RECUPERAR LONGITUD DE UNA COMPOSICIÓN

function getRequiredMeasures(sourceTracks) {

  let lastBeat = 0;

  sourceTracks.forEach(track => {

    if (!Array.isArray(track.notes)) return;

    track.notes.forEach(note => {

      if (

        !note ||

        !Number.isFinite(note.beat) ||

        note.beat < 0
      ) {

        return;
      }

      lastBeat = Math.max(

        lastBeat,

        note.beat + getNoteDurationBeats(note)
      );
    });
  });

  return Math.ceil(

    Math.max(
      0,
      lastBeat - 0.000001
    ) /

    beatsPerMeasure
  );
}


// RECUPERAR CAMBIOS REALIZADOS EN ARTWORK

function readArtworkReturn() {

  try {

    const data = JSON.parse(

      sessionStorage.getItem(artworkReturnKey) ||

      "null"
    );

    return data?.projectKey === projectKey &&

      isValidProject(data.project)

        ? data.project

        : null;

  } catch (error) {

    console.error(
      "Could not read artwork changes:",
      error
    );

    return null;
  }
}


// RECUPERAR PROYECTO

function restoreProject() {

  try {

    autoSaveInput.checked =

      localStorage.getItem(autoSaveKey) !== "false";

    updateAutoSaveStatus();


    // Priorizar los cambios que vienen de Artwork.

    const returnedProject = readArtworkReturn();

    const savedProject = returnedProject

      ? JSON.stringify(returnedProject)

      : localStorage.getItem(projectKey);

    if (!savedProject) return false;

    const project = JSON.parse(savedProject);

    if (!isValidProject(project)) {

      throw new Error("Invalid saved project");
    }

    Object.entries(projectFields).forEach(([key, field]) => {

      field.value =

        typeof project[key] === "string"

          ? project[key]

          : "";
    });


    // RECUPERAR COMPASES

    const savedMeasureCount =

      Number.isSafeInteger(project.measureCount)

        ? project.measureCount

        : initialMeasureCount;

    setMeasureCount(

      Math.max(

        initialMeasureCount,

        savedMeasureCount,

        getRequiredMeasures(project.tracks)
      )
    );


    // RECUPERAR NUMERACIÓN DE TRACKS

    nextTrackNumber = project.tracks.reduce(

      (number, track) => Math.max(

        number,

        Number(track.id.slice(6)) + 1
      ),

      1
    );

    if (Number.isSafeInteger(project.nextTrackNumber)) {

      nextTrackNumber = Math.max(

        nextTrackNumber,

        project.nextTrackNumber
      );
    }


    // COMPATIBILIDAD CON VERSIONES ANTERIORES

    const legacyDuration =
      project.version === 1;

    project.tracks.forEach(track => {

      delete track.kerning;

      if (legacyDuration) {

        track.duration /= 2;
      }

      track.notes = normalizeNotes(

        track.notes,

        legacyDuration
      );

      tracks.push(track);

      renderTrack(track);
    });

    music.setTrackCount(tracks.length);


    // GUARDAR LOS CAMBIOS PROCEDENTES DE ARTWORK

    if (returnedProject) {

      try {

        sessionStorage.removeItem(
          artworkReturnKey
        );

      } catch (error) {

        console.error(error);
      }

      saveProject();
    }

    return true;

  } catch (error) {

    console.error(
      "Could not restore project:",
      error
    );

    trackViews.forEach(view => {

      view.noteEditor.close();
    });

    tracks.length = 0;

    trackViews.clear();

    trackList.replaceChildren();

    staffList.replaceChildren();

    nextTrackNumber = 1;

    setMeasureCount(initialMeasureCount);

    updateAutoSaveStatus(true);

    return false;
  }
}


// EVENTOS DE AUTOGUARDADO

Object.values(projectFields).forEach(field => {

  field.addEventListener(
    "input",
    saveProject
  );
});

autoSaveInput.addEventListener("change", () => {

  try {

    localStorage.setItem(

      autoSaveKey,

      String(autoSaveInput.checked)
    );

    updateAutoSaveStatus();

    if (autoSaveInput.checked) {

      saveProject();
    }

  } catch (error) {

    console.error(
      "Could not save Auto Save preference:",
      error
    );

    updateAutoSaveStatus(true);
  }
});


// DESPLEGABLE DE INSTRUMENTOS

function createInstrumentSelect(
  wrapper,
  id,
  label,
  value,
  onChange
) {

  const button = document.createElement("button");

  button.type = "button";

  button.id = id;

  button.className = "instrument-select__button";

  button.setAttribute(
    "aria-expanded",
    "false"
  );

  button.setAttribute(
    "aria-controls",
    `${id}-menu`
  );

  const text = document.createElement("span");

  const arrow = document.createElement("span");

  arrow.className = "instrument-select__arrow";

  arrow.setAttribute(
    "aria-hidden",
    "true"
  );

  button.append(text, arrow);

  const menu = document.createElement("div");

  menu.id = `${id}-menu`;

  menu.className = "instrument-select__menu";

  menu.setAttribute(
    "role",
    "group"
  );

  menu.setAttribute(
    "aria-label",
    label
  );

  menu.hidden = true;

  const options = instruments.map(instrument => {

    const option = document.createElement("button");

    option.type = "button";

    option.className = "instrument-select__option";

    option.textContent = instrument;

    option.addEventListener("click", () => {

      onChange(instrument);

      close(true);
    });

    menu.append(option);

    return option;
  });

  wrapper.append(button, menu);


  // VALOR ACTUAL

  function setValue(instrument) {

    text.textContent = instrument;

    button.setAttribute(

      "aria-label",

      `${label}: ${instrument}`
    );

    options.forEach(option => {

      option.setAttribute(

        "aria-pressed",

        String(
          option.textContent === instrument
        )
      );
    });
  }


  // ABRIR Y CERRAR

  function open() {

    activeDropdown?.close();

    activeDropdown = {
      wrapper,
      close
    };

    wrapper.classList.add("is-open");

    button.setAttribute(
      "aria-expanded",
      "true"
    );

    menu.hidden = false;

    options.find(

      option =>
        option.getAttribute("aria-pressed") === "true"

    )?.focus();
  }

  function close(returnFocus = false) {

    if (menu.hidden) return;

    wrapper.classList.remove("is-open");

    button.setAttribute(
      "aria-expanded",
      "false"
    );

    if (activeDropdown?.wrapper === wrapper) {

      activeDropdown = null;
    }

    if (returnFocus) button.focus();

    menu.hidden = true;
  }

  button.addEventListener("click", () => {

    if (menu.hidden) {

      open();

    } else {

      close(true);
    }
  });


  // NAVEGACIÓN MEDIANTE TECLADO

  wrapper.addEventListener("keydown", event => {

    if (
      event.key === "Escape" &&
      !menu.hidden
    ) {

      event.preventDefault();

      event.stopPropagation();

      close(true);

      return;
    }

    if (
      !["ArrowDown", "ArrowUp", "Home", "End"]
        .includes(event.key)
    ) {

      return;
    }

    event.preventDefault();

    if (menu.hidden) {

      open();

      return;
    }

    const index =
      options.indexOf(document.activeElement);

    let next = index;

    if (event.key === "ArrowDown") {

      next = (index + 1) % options.length;
    }

    if (event.key === "ArrowUp") {

      next =

        (index - 1 + options.length) %

        options.length;
    }

    if (event.key === "Home") next = 0;

    if (event.key === "End") next = options.length - 1;

    options[next]?.focus();
  });

  wrapper.addEventListener("focusout", event => {

    if (!wrapper.contains(event.relatedTarget)) {

      close();
    }
  });

  setValue(value);

  return { setValue };
}


// SINCRONIZAR LOS CONTROLES DEL TRACK

function syncTrack(track) {

  const view = trackViews.get(track.id);

  view.instrument.setValue(track.instrument);

  view.color.value = track.color;

  view.volume.value = track.volume;

  view.swatch.style.setProperty(

    "--track-color",

    track.color
  );

  view.staff.style.setProperty(

    "--track-color",

    track.color
  );


  // ESTADO DEL BUCLE

  view.loop.classList.toggle(
    "is-active",
    track.loop
  );

  view.loop.setAttribute(

    "aria-pressed",

    String(track.loop)
  );

  view.loop.title = track.loop

    ? "Disable loop"

    : "Enable loop";

  updateStaff(view.staff, track);

  if (activeTrack === track) {

    syncEditor(track);
  }
}


// ACTUALIZAR DATOS DEL TRACK

function updateTrack(track, changes) {

  const scoreChanged =

    "instrument" in changes ||

    "loop" in changes;

  if (scoreChanged) {

    music.scoreChanged();
  }

  Object.assign(track, changes);

  syncTrack(track);

  const view = trackViews.get(track.id);


  // CAMBIO DE INSTRUMENTO

  if ("instrument" in changes) {

    view.noteEditor.clearSelection();

    if (activeTrack === track) {

      noteEditor.clearSelection();
    }
  }


  // ACTUALIZAR PARTITURAS

  if (scoreChanged) {

    view.noteEditor.refresh();

    if (activeTrack === track) {

      noteEditor.refresh();
    }
  }


  // VOLUMEN EN TIEMPO REAL

  if ("volume" in changes) {

    music.syncVolumes();
  }

  saveProject();
}


// REPRESENTAR PISTAS

function renderTrack(track) {

  const card =

    trackTemplate.content.firstElementChild
      .cloneNode(true);

  const staff =
    document.createElement("section");

  const volume =
    card.querySelector(".track-card__volume");

  const duration =
    card.querySelector(".track-card__duration");

  const color =
    card.querySelector(".track-card__color-input");

  const swatch =
    card.querySelector(".track-card__swatch");

  const edit =
    card.querySelector(".js-open-track-editor");

  const loop =
    card.querySelector(".js-loop-toggle");

  const remove =
    card.querySelector(".js-remove-track");

  card.dataset.trackId = track.id;

  card.querySelector("h3").textContent =
    track.name;


  // IDENTIFICADORES DE CONTROLES

  volume.id = `volume-${track.id}`;

  duration.id = `duration-${track.id}`;

  volume.closest(".track-card__control")
    .querySelector("label").htmlFor = volume.id;

  duration.closest(".track-card__control")
    .querySelector("label").htmlFor = duration.id;

  color.setAttribute(
    "aria-label",
    `${track.name} color`
  );

  edit.setAttribute(
    "aria-label",
    `Edit ${track.name}`
  );

  loop.setAttribute(
    "aria-label",
    `Loop ${track.name}`
  );

  remove.setAttribute(
    "aria-label",
    `Remove ${track.name}`
  );


  // PARTITURA

  staff.className = "tool-board__staff";

  staff.dataset.trackId = track.id;

  staff.setAttribute(

    "aria-label",

    `${track.name} score`
  );


  // INSTRUMENTO

  const instrument = createInstrumentSelect(

    card.querySelector(".instrument-select"),

    `${track.id}-instrument`,

    `${track.name} instrument`,

    track.instrument,

    value => updateTrack(track, {

      instrument: value
    })
  );

  trackList.append(card);

  staffList.append(staff);


  // EDITOR GENERAL DE NOTAS

  const generalEditor = createNoteEditor({

    staff,

    durationInput: duration,

    main: true,

    onActivate: activateGeneralTrack,

    onChange(currentTrack) {

      music.scoreChanged();

      if (activeTrack === currentTrack) {

        noteEditor.refresh();
      }

      saveProject();
    }
  });

  trackViews.set(track.id, {

    card,

    instrument,

    volume,

    duration,

    color,

    swatch,

    loop,

    staff,

    remove,

    noteEditor: generalEditor
  });


  // CONTROLES DEL TRACK

  volume.addEventListener("input", () => {

    updateTrack(track, {

      volume: Number(volume.value)
    });
  });

  color.addEventListener("input", () => {

    updateTrack(track, {

      color: color.value
    });
  });

  loop.addEventListener("click", () => {

    updateTrack(track, {

      loop: !track.loop
    });
  });

  edit.addEventListener("click", () => {

    openTrackEditor(track);
  });

  remove.addEventListener("click", () => {

    removeTrack(track);
  });

  syncTrack(track);

  generalEditor.open(track);
}


// CREAR PISTAS

function addTrack(instrument = "Piano") {

  music.scoreChanged();

  const index = nextTrackNumber++;

  const number =
    String(index).padStart(2, "0");

  const track = {

    id: `track-${number}`,

    name: `Track ${number}`,

    instrument,

    color: trackColors[
      (index - 1) % trackColors.length
    ],

    volume: 60,

    duration: 0,

    octaveOffset: 0,

    loop: false,

    notes: []
  };

  tracks.push(track);

  renderTrack(track);

  music.setTrackCount(tracks.length);
}


// ELIMINAR PISTAS

function removeTrack(track) {

  const index = tracks.indexOf(track);

  if (index === -1) return;

  music.scoreChanged();

  const view = trackViews.get(track.id);

  activeDropdown?.close();

  if (activeGeneralTrack === track) {

    activateGeneralTrack(null);
  }

  view.noteEditor.close();

  view.card.remove();

  view.staff.remove();

  trackViews.delete(track.id);

  tracks.splice(index, 1);

  music.setTrackCount(tracks.length);

  saveProject();

  const nextTrack =
    tracks[index] || tracks[index - 1];

  if (nextTrack) {

    trackViews.get(nextTrack.id)
      .remove.focus();

  } else {

    addTrackButton.focus();
  }
}

addTrackButton.addEventListener("click", () => {

  addTrack();

  saveProject();
});


// PISTAS INICIALES

function createInitialTracks() {

  instruments.forEach(instrument => {

    addTrack(instrument);
  });
}


// REINICIAR PROYECTO

function resetProject() {

  const confirmed = window.confirm(

    "Reset this project? All current composition data will be lost."
  );

  if (!confirmed) return;

  music.stopAll();

  activeDropdown?.close();

  activateGeneralTrack(null);

  activeTrack = null;

  noteEditor.close();

  trackViews.forEach(view => {

    view.noteEditor.close();
  });

  music.setTrackCount(0);

  tracks.length = 0;

  trackViews.clear();

  trackList.replaceChildren();

  staffList.replaceChildren();

  nextTrackNumber = 1;

  setMeasureCount(initialMeasureCount);

  Object.values(projectFields).forEach(field => {

    field.value = "";
  });

  createInitialTracks();

  try {

    localStorage.removeItem(projectKey);

    sessionStorage.removeItem(artworkKey);

    sessionStorage.removeItem(artworkReturnKey);

    updateAutoSaveStatus();

  } catch (error) {

    console.error(
      "Could not reset saved project:",
      error
    );

    updateAutoSaveStatus(true);

    return;
  }

  if (saveProject()) {

    closeModal();
  }
}

resetProjectButton.addEventListener(
  "click",
  resetProject
);


// SELECTOR DE INSTRUMENTO DEL EDITOR INDIVIDUAL

const editorInstrument = createInstrumentSelect(

  document.querySelector("#editor-instrument-control"),

  "editor-instrument",

  "Track instrument",

  instruments[0],

  instrument => {

    if (activeTrack) {

      updateTrack(activeTrack, {

        instrument
      });
    }
  }
);


// SINCRONIZAR EDITOR INDIVIDUAL

function syncEditor(track) {

  editorTitle.textContent =
    `${track.name} Settings`;

  editorInstrument.setValue(
    track.instrument
  );

  editorColor.value = track.color;

  editorVolume.value = track.volume;

  editorSwatch.style.setProperty(

    "--track-color",

    track.color
  );

  editorStaff.style.setProperty(

    "--track-color",

    track.color
  );

  updateStaff(editorStaff, track);
}


// ABRIR EDITOR INDIVIDUAL

function openTrackEditor(track) {

  activateGeneralTrack(null);

  activeTrack = track;

  syncEditor(track);

  openModal(editorModal);

  noteEditor.open(track);

  music.openTrackPreview();
}

editorColor.addEventListener("input", () => {

  if (activeTrack) {

    updateTrack(activeTrack, {

      color: editorColor.value
    });
  }
});

editorVolume.addEventListener("input", () => {

  if (activeTrack) {

    updateTrack(activeTrack, {

      volume: Number(editorVolume.value)
    });
  }
});


// VENTANAS SUPERPUESTAS

const pageContent = document.querySelectorAll(

  ".header, .tool, .footer"
);

function openModal(modal) {

  activeDropdown?.close();

  previousFocus = document.activeElement;

  activeModal = modal;

  modal.hidden = false;

  pageContent.forEach(element => {

    element.inert = true;
  });

  document.body.classList.add("is-locked");

  modal.querySelector(".tool-modal__close")
    .focus();
}

function closeModal() {

  if (!activeModal) return;

  activeDropdown?.close();

  if (activeModal === editorModal) {

    music.closeTrackPreview();

    noteEditor.close();

    editorModal.querySelectorAll("details[open]")

      .forEach(panel => {

        panel.open = false;
      });
  }

  activeModal.hidden = true;

  activeModal = null;

  activeTrack = null;

  pageContent.forEach(element => {

    element.inert = false;
  });

  document.body.classList.remove("is-locked");

  previousFocus?.focus();

  previousFocus = null;
}


// EVENTOS DE LAS VENTANAS

document.querySelector(".js-open-project-settings")

  .addEventListener("click", () => {

    openModal(projectModal);
  });

document.querySelectorAll(".js-close-modal")

  .forEach(button => {

    button.addEventListener(
      "click",
      closeModal
    );
  });

document.addEventListener("pointerdown", event => {

  if (

    activeDropdown &&

    !activeDropdown.wrapper.contains(event.target)
  ) {

    activeDropdown.close();
  }
});


// NAVEGACIÓN MEDIANTE TECLADO

document.addEventListener("keydown", event => {

  if (event.key === "Escape" && activeModal) {

    closeModal();

    return;
  }

  if (event.key === "Escape" && !activeModal) {

    activateGeneralTrack(null);

    return;
  }

  if (
    event.key !== "Tab" ||
    !activeModal
  ) {

    return;
  }

  const focusable = [

    ...activeModal.querySelectorAll(

      "button, input, textarea, summary, [tabindex='0']"
    )

  ].filter(element =>

    !element.disabled &&

    element.tabIndex >= 0 &&

    element.getClientRects().length > 0
  );

  const first = focusable[0];

  const last = focusable.at(-1);

  if (

    event.shiftKey &&

    document.activeElement === first
  ) {

    event.preventDefault();

    last?.focus();

  } else if (

    !event.shiftKey &&

    document.activeElement === last
  ) {

    event.preventDefault();

    first?.focus();
  }
});


// CARGAR COMPOSICIONES DE EJEMPLO

function loadExample(example) {

  projectName.value = example.name;

  projectAuthor.value = example.author;

  projectDescription.value = example.description;

  setMeasureCount(

    Math.max(

      example.measureCount,

      getRequiredMeasures(example.tracks)
    )
  );

  example.tracks.forEach(source => {

    const track = {

      ...source,

      notes: normalizeNotes(source.notes)
    };

    tracks.push(track);

    renderTrack(track);
  });

  nextTrackNumber = tracks.reduce(

    (number, track) => Math.max(

      number,

      Number(track.id.slice(6)) + 1
    ),

    1
  );

  music.setTrackCount(tracks.length);

  saveProject();
}


// ABRIR ARTWORK

function openArtwork() {

  try {

    let previous = null;

    try {

      previous = JSON.parse(

        sessionStorage.getItem(artworkKey) ||

        "null"
      );

    } catch {

      // No existen preferencias anteriores válidas.
    }

    const sameProject =

      previous?.projectKey === projectKey;

    const data = {

      projectKey,

      query: window.location.search,

      repeatFromBeat:
        activeExample?.repeatFromBeat ?? null,

      layout: sameProject

        ? previous.layout

        : "A",

      background: sameProject

        ? previous.background

        : "#121010",

      project: getProjectData()
    };

    sessionStorage.setItem(

      artworkKey,

      JSON.stringify(data)
    );

    music.stopAll();

    window.location.href =

      `artwork.html${window.location.search}`;

  } catch (error) {

    console.error(error);

    window.alert(

      "Could not open the artwork. Check browser storage."
    );
  }
}

artworkButton.addEventListener(
  "click",
  openArtwork
);


// INICIALIZACIÓN DEL PROYECTO

if (!restoreProject()) {

  if (activeExample) {

    loadExample(activeExample);

  } else {

    createInitialTracks();
  }
}