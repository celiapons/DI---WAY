import { initMusic, updateStaff } from "./music.js";

import {
  createNoteEditor,
  renderNotes,
  normalizeNotes
} from "./editor.js";

const music = initMusic();

const instruments = ["Piano", "Drums", "Guitar", "Bass"];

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

const projectKey = "di-way-project";
const autoSaveKey = "di-way-autosave";

const tracks = [];
const trackViews = new Map();

const trackList = document.querySelector(".tool-sidebar__tracks");
const staffList = document.querySelector(".tool__layout .tool-board__staffs");
const trackTemplate = document.querySelector("#track-template");
const addTrackButton = document.querySelector(".tool-sidebar__add");

const projectModal = document.querySelector("#project-settings-modal");
const projectName = document.querySelector("#project-name");
const projectAuthor = document.querySelector("#project-author");
const projectDescription = document.querySelector("#project-description");
const autoSaveInput = document.querySelector("#project-autosave");
const autoSaveStatus = document.querySelector("#autosave-status");
const resetProjectButton = document.querySelector("#reset-project");

const projectFields = {
  name: projectName,
  author: projectAuthor,
  description: projectDescription
};

const editorModal = document.querySelector("#track-editor-modal");
const editorTitle = document.querySelector("#editor-title");
const editorStaff = document.querySelector(".track-editor__staff");
const editorColor = document.querySelector("#editor-color");
const editorSwatch = document.querySelector(".track-editor__swatch");
const editorVolume = document.querySelector("#editor-volume");

let nextTrackNumber = 1;

let activeTrack = null;
let activeDropdown = null;
let activeModal = null;
let previousFocus = null;

const noteEditor = createNoteEditor({

  staff: editorStaff,

  onChange(track) {

    renderNotes(trackViews.get(track.id).staff, track);

    saveProject();
  }
});


// AUTOGUARDADO DEL PROYECTO

function updateAutoSaveStatus(error = false) {

  const message = autoSaveInput.checked
    ? "Automatically save changes while you work."
    : "Changes will not be saved automatically.";

  autoSaveStatus.textContent = error
    ? "Browser storage is unavailable or could not be read."
    : message;
}


function saveProject() {

  if (!autoSaveInput.checked) return true;

  const project = {
    version: 2,
    name: projectName.value,
    author: projectAuthor.value,
    description: projectDescription.value,
    nextTrackNumber,
    tracks
  };

  try {

    localStorage.setItem(
      projectKey,
      JSON.stringify(project)
    );

    updateAutoSaveStatus();

    return true;

  } catch (error) {

    console.error("Could not save project:", error);

    updateAutoSaveStatus(true);

    return false;
  }
}


function isValidProject(project) {

  if (
    !project ||
    ![1, 2].includes(project.version) ||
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
      ![track.volume, track.duration].every(
        value =>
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


function restoreProject() {

  try {

    autoSaveInput.checked =
      localStorage.getItem(autoSaveKey) !== "false";

    updateAutoSaveStatus();

    const savedProject = localStorage.getItem(projectKey);

    if (!savedProject) return false;

    const project = JSON.parse(savedProject);

    if (!isValidProject(project)) {

      throw new Error("Invalid saved project");
    }

    Object.entries(projectFields).forEach(([key, field]) => {

      field.value =
        typeof project[key] === "string" ? project[key] : "";
    });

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

    const legacyDuration = project.version === 1;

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

    return true;

  } catch (error) {

    console.error("Could not restore project:", error);

    updateAutoSaveStatus(true);

    return false;
  }
}


Object.values(projectFields).forEach(field => {

  field.addEventListener("input", saveProject);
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

    console.error("Could not save Auto Save preference:", error);

    updateAutoSaveStatus(true);
  }
});


// DESPLEGABLE DE INSTRUMENTOS

function createInstrumentSelect(wrapper, id, label, value, onChange) {

  const button = document.createElement("button");

  button.type = "button";
  button.id = id;
  button.className = "instrument-select__button";

  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", `${id}-menu`);

  const text = document.createElement("span");
  const arrow = document.createElement("span");

  arrow.className = "instrument-select__arrow";
  arrow.setAttribute("aria-hidden", "true");

  button.append(text, arrow);

  const menu = document.createElement("div");

  menu.id = `${id}-menu`;
  menu.className = "instrument-select__menu";

  menu.setAttribute("role", "group");
  menu.setAttribute("aria-label", label);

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


  function setValue(instrument) {

    text.textContent = instrument;

    button.setAttribute(
      "aria-label",
      `${label}: ${instrument}`
    );

    options.forEach(option => {

      option.setAttribute(
        "aria-pressed",
        String(option.textContent === instrument)
      );
    });
  }


  function open() {

    activeDropdown?.close();

    activeDropdown = { wrapper, close };

    wrapper.classList.add("is-open");

    button.setAttribute("aria-expanded", "true");

    menu.hidden = false;

    options.find(
      option => option.getAttribute("aria-pressed") === "true"
    )?.focus();
  }


  function close(returnFocus = false) {

    if (menu.hidden) return;

    wrapper.classList.remove("is-open");

    button.setAttribute("aria-expanded", "false");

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


  wrapper.addEventListener("keydown", event => {

    if (event.key === "Escape" && !menu.hidden) {

      event.preventDefault();
      event.stopPropagation();

      close(true);

      return;
    }

    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {

      return;
    }

    event.preventDefault();

    if (menu.hidden) {

      open();

      return;
    }

    const index = options.indexOf(document.activeElement);

    let next = index;

    if (event.key === "ArrowDown") {

      next = (index + 1) % options.length;
    }

    if (event.key === "ArrowUp") {

      next = (index - 1 + options.length) % options.length;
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


// SINCRONIZACIÓN DE LAS PISTAS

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

  view.loop.classList.toggle("is-active", track.loop);

  view.loop.setAttribute(
    "aria-pressed",
    String(track.loop)
  );

  updateStaff(view.staff, track);

  if (activeTrack === track) {

    syncEditor(track);
  }
}


function updateTrack(track, changes) {

  Object.assign(track, changes);

  syncTrack(track);

  if ("instrument" in changes) {

    renderNotes(trackViews.get(track.id).staff, track);

    if (activeTrack === track) {

      noteEditor.refresh();
    }
  }

  saveProject();
}


// REPRESENTACIÓN DE LAS PISTAS

function renderTrack(track) {

  const card = trackTemplate.content.firstElementChild.cloneNode(true);
  const staff = document.createElement("section");

  const volume = card.querySelector(".track-card__range");
  const color = card.querySelector(".track-card__color-input");
  const swatch = card.querySelector(".track-card__swatch");
  const edit = card.querySelector(".js-open-track-editor");
  const loop = card.querySelector(".js-loop-toggle");
  const remove = card.querySelector(".js-remove-track");

  card.dataset.trackId = track.id;
  card.querySelector("h3").textContent = track.name;

  volume.id = `volume-${track.id}`;

  card.querySelector(".track-card__control label").htmlFor = volume.id;

  color.setAttribute("aria-label", `${track.name} color`);
  edit.setAttribute("aria-label", `Edit ${track.name}`);
  loop.setAttribute("aria-label", `Loop ${track.name}`);
  remove.setAttribute("aria-label", `Remove ${track.name}`);

  staff.className = "tool-board__staff";
  staff.dataset.trackId = track.id;

  staff.setAttribute(
    "aria-label",
    `${track.name} score`
  );

  const instrument = createInstrumentSelect(

    card.querySelector(".instrument-select"),

    `${track.id}-instrument`,

    `${track.name} instrument`,

    track.instrument,

    value => updateTrack(track, { instrument: value })
  );

  trackViews.set(track.id, {

    card,
    instrument,
    volume,
    color,
    swatch,
    loop,
    staff,
    remove
  });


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

  trackList.append(card);
  staffList.append(staff);

  syncTrack(track);

  renderNotes(staff, track);
}


// CREAR Y ELIMINAR PISTAS

function addTrack(instrument = "Piano") {

  const index = nextTrackNumber++;

  const number = String(index).padStart(2, "0");

  const track = {

    id: `track-${number}`,

    name: `Track ${number}`,

    instrument,

    color: trackColors[(index - 1) % trackColors.length],

    volume: 60,

    loop: false,

    duration: 0,

    notes: []
  };

  tracks.push(track);

  renderTrack(track);

  music.setTrackCount(tracks.length);
}


function removeTrack(track) {

  const index = tracks.indexOf(track);

  if (index === -1) return;

  const view = trackViews.get(track.id);

  activeDropdown?.close();

  view.card.remove();
  view.staff.remove();

  trackViews.delete(track.id);
  tracks.splice(index, 1);

  music.setTrackCount(tracks.length);

  saveProject();

  const nextTrack = tracks[index] || tracks[index - 1];

  if (nextTrack) {

    trackViews.get(nextTrack.id).remove.focus();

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

  activeDropdown?.close();

  activeTrack = null;

  noteEditor.close();

  music.closeTrackPreview();
  music.setTrackCount(0);

  tracks.length = 0;
  trackViews.clear();

  trackList.replaceChildren();
  staffList.replaceChildren();

  nextTrackNumber = 1;

  Object.values(projectFields).forEach(field => {

    field.value = "";
  });

  createInitialTracks();

  try {

    localStorage.removeItem(projectKey);

    updateAutoSaveStatus();

  } catch (error) {

    console.error("Could not reset saved project:", error);

    updateAutoSaveStatus(true);

    return;
  }

  if (saveProject()) {

    closeModal();
  }
}


resetProjectButton.addEventListener("click", resetProject);


// EDITOR INDIVIDUAL

const editorInstrument = createInstrumentSelect(

  document.querySelector("#editor-instrument-control"),

  "editor-instrument",

  "Track instrument",

  instruments[0],

  instrument => {

    if (activeTrack) {

      updateTrack(activeTrack, { instrument });
    }
  }
);


function syncEditor(track) {

  editorTitle.textContent = `${track.name} Settings`;

  editorInstrument.setValue(track.instrument);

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


function openTrackEditor(track) {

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


// APERTURA Y CIERRE DE LOS MODALES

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

  modal.querySelector(".tool-modal__close").focus();
}


function closeModal() {

  if (!activeModal) return;

  activeDropdown?.close();

  if (activeModal === editorModal) {

    music.closeTrackPreview();

    noteEditor.close();

    editorModal.querySelectorAll("details[open]").forEach(panel => {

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


document.querySelector(".js-open-project-settings")
  .addEventListener("click", () => {

    openModal(projectModal);
  });


document.querySelectorAll(".js-close-modal").forEach(button => {

  button.addEventListener("click", closeModal);
});


document.addEventListener("pointerdown", event => {

  if (
    activeDropdown &&
    !activeDropdown.wrapper.contains(event.target)
  ) {

    activeDropdown.close();
  }
});


document.addEventListener("keydown", event => {

  if (event.key === "Escape" && activeModal) {

    closeModal();

    return;
  }

  if (event.key !== "Tab" || !activeModal) return;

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

  if (event.shiftKey && document.activeElement === first) {

    event.preventDefault();

    last?.focus();

  } else if (!event.shiftKey && document.activeElement === last) {

    event.preventDefault();

    first?.focus();
  }
});


// INICIALIZACIÓN DEL PROYECTO

if (!restoreProject()) {

  createInitialTracks();
}