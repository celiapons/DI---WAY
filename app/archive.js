import {listRecords} from "./artwork-storage.js";
import {archiveOnline, listPublicArtworks, getPublicArtwork} from "./archive-cloud.js";
const list = document.querySelector("#archive-list");
const status = document.querySelector("#archive-status");
const dialog = document.querySelector("#archive-dialog");
const viewer = document.querySelector("#archive-viewer");
const close = document.querySelector("#archive-close");
const play = document.querySelector("#archive-play");
const playbackStatus = document.querySelector("#archive-playback-status");
const info = document.querySelector("#archive-info");
const description = document.querySelector("#archive-description");
const descriptionText = document.querySelector("#archive-description-text");
function resetDescription() {
  info.hidden = true;
  info.setAttribute("aria-expanded", "false");
  description.hidden = true;
  descriptionText.textContent = "";
}
info.addEventListener("click", () => {
  description.hidden = !description.hidden;
  info.setAttribute("aria-expanded", String(!description.hidden));
});
let playbackObserver = null;
const urls = new Set();
let frame = null;
let revision = 0;
let opener = null;
function previewURL(record) {
  if (typeof record.thumbnail === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(record.thumbnail)) return record.thumbnail;
  if (record.poster instanceof Blob) {
    const url = URL.createObjectURL(record.poster);
    urls.add(url);
    return url;
  }
  return "";
}
function addCard(record) {
  const src = previewURL(record);
  if (!src) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "music-archive__item";
  button.setAttribute("aria-label", `Open ${record.title} by ${record.author}`);
  const image = new Image();
  image.src = src;
  image.alt = `${record.title} — ${record.author}`;
  image.loading = "lazy";
  button.append(image);
  button.addEventListener("click", () => openArtwork(record, button));
  list.append(button);
}
// El botón exterior controla el reproductor real del iframe del mismo origen.
function resetPlaybackControls() {
  playbackObserver?.disconnect();
  playbackObserver = null;
  play.hidden = true;
  play.disabled = true;
  play.classList.remove("is-playing");
  play.setAttribute("aria-label", "Play");
  play.removeAttribute("aria-busy");
  playbackStatus.textContent = "";
  playbackStatus.hidden = true;
}
function connectPlaybackControls(currentFrame) {
  const doc = currentFrame.contentDocument;
  const childPlay = doc?.getElementById("artwork-play");
  const childStatus = doc?.getElementById("artwork-status");
  if (!childPlay || !childStatus) return;
  const sync = () => {
    if (frame !== currentFrame || !dialog.open) return;
    const active = childPlay.classList.contains("is-playing");
    const message = childStatus.textContent.trim();
    const loading = /^Loading /i.test(message);
    const failed = /^Could not open artwork/i.test(message);
    play.hidden = false;
    play.disabled = childPlay.disabled || failed;
    play.classList.toggle("is-playing", active);
    play.setAttribute("aria-label", childPlay.getAttribute("aria-label") || "Play");
    play.setAttribute("aria-busy", childPlay.getAttribute("aria-busy") || "false");
    const [playIcon, pauseIcon] = play.querySelectorAll("svg");
    playIcon.toggleAttribute("hidden", active);
    pauseIcon.toggleAttribute("hidden", !active);
    playbackStatus.textContent = loading ? "" : message;
    playbackStatus.hidden = !playbackStatus.textContent;
  };
  playbackObserver = new MutationObserver(sync);
  playbackObserver.observe(childPlay, {attributes:true, attributeFilter:["class", "disabled", "aria-label", "aria-busy"]});
  playbackObserver.observe(childStatus, {childList:true, characterData:true, subtree:true});
  sync();
}
play.addEventListener("click", () => {
  // Llamada síncrona desde el clic: conserva la activación del usuario para Web Audio.
  const childPlay = frame?.contentDocument?.getElementById("artwork-play");
  if (dialog.open && childPlay && !childPlay.disabled) childPlay.click();
});
async function openArtwork(summary, button) {
  const request = ++revision;
  opener = button;
  resetPlaybackControls();
  resetDescription();
  viewer.textContent = "Loading artwork…";
  dialog.showModal();
  document.body.classList.add("is-locked");
  try {
    const record = summary.online ? await getPublicArtwork(summary.id) : summary;
    if (request !== revision || !dialog.open) return;
    const text = record.project?.description;
    if (typeof text === "string" && text.trim()) {
      descriptionText.textContent = text.trim();
      info.hidden = false;
    }
    if (!record.project || !record.design || typeof record.query !== "string") {
      const image = new Image();
      image.className = "music-archive__static";
      image.src = previewURL(record); image.alt = record.title;
      const message = document.createElement("p"); message.textContent = "Older saved artwork — publish it again to enable live playback.";
      viewer.replaceChildren(image, message); return;
    }
    const url = new URL("artwork.html", location.href);
    const example = new URLSearchParams(record.query).get("example");
    if (example && /^[a-z0-9_-]{1,60}$/i.test(example)) url.searchParams.set("example", example);
    url.searchParams.set("archive-view", "1");
    frame = document.createElement("iframe");
    frame.title = `${record.title} — live artwork`;
    frame.allow = "autoplay";
    const currentFrame = frame;
    currentFrame.addEventListener("load", () => {
      if (request !== revision || frame !== currentFrame || !dialog.open) return;
      connectPlaybackControls(currentFrame);
      currentFrame.contentWindow.postMessage({type:"diway:archive-record", record}, location.origin);
    }, {once:true});
    frame.src = url.href;
    viewer.replaceChildren(frame);
  } catch (error) {
    if (request === revision) viewer.textContent = `Could not open artwork: ${error.message}`;
  }
}
close.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("close", () => {
  revision++;
  resetPlaybackControls();
  resetDescription();
  // Destruir el iframe detiene su AudioContext y su animación.
  frame?.remove(); frame = null; viewer.replaceChildren();
  document.body.classList.remove("is-locked");
  opener?.focus(); opener = null;
});
window.addEventListener("message", event => {
  if (event.origin === location.origin && event.source === frame?.contentWindow && event.data?.type === "diway:archive-close") dialog.close();
});
window.addEventListener("pagehide", () => { frame?.remove(); urls.forEach(url => URL.revokeObjectURL(url)); });
async function init() {
  try {
    const records = archiveOnline ? await listPublicArtworks() : await listRecords("archive");
    const posters = records.filter(record => ["A","B"].includes(record.layout)).sort((a,b) => b.created-a.created);
    posters.forEach(addCard);
    status.textContent = list.childElementCount ? "" : "No artworks published yet.";
    if (!archiveOnline) document.querySelector("#archive-mode").textContent = "Local preview · only artworks saved on this browser are shown.";
  } catch (error) { status.textContent = `Could not load Music Archive: ${error.message}`; }
}
init();