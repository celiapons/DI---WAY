// DI-WAY guided tour — Driver.js 1.3.6
const KEY = 'diway.tutorial.v1';
const PENDING = KEY + '.artwork';
const artwork = document.body.classList.contains('artwork-page') || location.pathname.endsWith('artwork.html');
const $ = s => document.querySelector(s);
const read = (store, key) => { try { return store.getItem(key); } catch { return null; } };
const write = (store, key, value) => { try { store.setItem(key, value); } catch {} };
const remove = (store, key) => { try { store.removeItem(key); } catch {} };
let tour, active = false, navigating = false, initialPanels = new Map();
const settings = '#project-settings-modal';
const editor = '#track-editor-modal';
const panels = () => [...document.querySelectorAll(`${editor} details`)];
function closeModal(selector) {
  const el = $(selector);
  if (el && !el.hidden) el.querySelector('button.js-close-modal')?.click();
}
function prepare(mode) {
  if (!artwork) {
    if (mode !== 'settings') closeModal(settings);
    if (!['editor','guide','chords','modifiers'].includes(mode)) closeModal(editor);
    if (mode === 'settings' && $(settings)?.hidden) $('.js-open-project-settings')?.click();
    if (['editor','guide','chords','modifiers'].includes(mode)) {
      if ($(editor)?.hidden) $('.js-open-track-editor')?.click();
      panels().forEach((p,i) => { p.open = i === ['guide','chords','modifiers'].indexOf(mode); });
    }
  } else {
    const design = $('#artwork-design');
    if (mode === 'design' && !design?.open) $('#artwork-settings')?.click();
    if (mode !== 'design' && design?.open) $('#artwork-design-close')?.click();
    const menu = $('#artwork-export-menu');
    if (menu && menu.hidden === (mode === 'export')) $('#artwork-export')?.click();
  }
}
const step = (selector,title,description,mode='',side='bottom') => ({selector,title,description,mode,side});
const compositionSteps = [
  step('.tool__hero-title','Welcome to DI-WAY','Compose music by writing with a typeface. This short tour introduces the musical and visual tools.'),
  step('.js-open-project-settings','Project settings','Open settings to manage the identity and saving options of your composition.'),
  step('.project-settings','Name your composition','Set the project name, author and description. Auto Save keeps your work locally. Reset Project clears the current composition.','settings','right'),
  step('.tool-sidebar__add','Build your composition','Add new tracks to your composition. Each track has its own instrument, sound and graphic identity.'),
  step('.track-card .instrument-select','Choose an instrument','Choose the sound of each track using the instrument selector.','', 'right'),
  step('.track-card','Shape your track','Adjust volume, note duration and colour. Use the loop button to repeat a track or the cross to remove it.','', 'right'),
  step('.js-open-track-editor','Edit a track','Open the pencil button to work on an individual track.','', 'right'),
  step('.track-editor__grid','Write your music','Focus the score and type A–G for melodic notes or 1–5 for drums. Select and drag notes to arrange them; Delete removes the selected note.','editor','top'),
  step('.track-editor__panel:nth-of-type(1)','Learn the notation','Use this reference to discover the keyboard mapping and how musical notes become DI-WAY glyphs.','guide'),
  step('.track-editor__panel:nth-of-type(2)','Build chords','This reference shows the notes that make up each chord. Arrange the corresponding notes at the same beat.','chords'),
  step('.track-editor__panel:nth-of-type(3)','Sharps and flats','Select a note in the score, then choose Sharp or Flat in the Modifiers panel to change its pitch.','modifiers'),
  step('.diway-tour-playback','Listen to your composition','Play or stop the music. All compositions use a fixed tempo of 120 BPM and a 4/4 time signature.'),
  step('#examples-select','Load examples','Explore ready-made musical compositions created for DI-WAY using the Load Examples menu.'),
  step('button.tool__artwork-button:not(.tool__artwork-button--secondary)','From sound to form','Continue to the Artwork Tool to turn your composition into a reactive graphic piece.','', 'left')
];
const artworkSteps = [
  step('#artwork-poster','Your musical artwork','Your composition becomes a graphic piece. Play the music to explore its visual reactivity.','', 'left'),
  step('.artwork__layouts','Choose a format','Switch between Layout A, Layout B and Screen to change the format of your artwork.'),
  step('#artwork-settings','Adjust design','Open the design controls to personalise the graphic composition.'),
  step('#artwork-design','Make it your own','Change colours, background media, glyph density and size, reactivity and effects.','design','left'),
  step('#artwork-capture','Capture a moment','Use the camera button to capture the current poster as a PNG.'),
  step('.artwork__export-wrap','Export your artwork','Export an SVG, record a video or use Publish to Music Archive. Publish your artwork to the public Music Archive, where other users can discover and view your creation.','export','left')
];
function finish() {
  active = false;
  if (!navigating) {
    prepare('');
    initialPanels.forEach((open,p) => { p.open = open; });
    write(localStorage, KEY + (artwork ? '.artwork' : '.composition'), 'seen');
    remove(sessionStorage, PENDING);
  }
  document.removeEventListener('keydown', keyboardGuard, true);
}
function keyboardGuard(e) {
  if (!active) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); tour.destroy(); return; }
  if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') {
    if (e.target.closest?.('.driver-popover')) e.stopPropagation();
    else { e.preventDefault(); e.stopImmediatePropagation(); $('.driver-popover-next-btn')?.focus(); }
  } else { e.preventDefault(); e.stopImmediatePropagation(); }
}
function start() {
  if (active || !window.driver?.js?.driver) return;
  navigating = false; active = true;
  initialPanels = new Map(panels().map(p => [p,p.open]));
  const list = artwork ? artworkSteps : compositionSteps.filter(s => s.selector !== '#examples-select' || $(s.selector));
  const go = index => {
    prepare(list[index].mode);
    const target = $(list[index].selector);
    if (target) target.scrollIntoView({block:'nearest',inline:'nearest'});
    tour.drive(index);
  };
  tour = window.driver.js.driver({
    animate:false, overlayColor:'#121010', overlayOpacity:.65, stagePadding:8, stageRadius:0,
    popoverClass:'diway-tour', popoverOffset:14, showProgress:true,
    progressText: artwork ? '{{current}} / {{total}} · Artwork' : '{{current}} / {{total}}',
    nextBtnText:'Next →', prevBtnText:'Back', doneBtnText: artwork ? 'Done' : 'See the Artwork →',
    allowClose:false, allowKeyboardControl:false, disableActiveInteraction:true,
    steps:list.map(s => ({element:()=>$(s.selector),popover:{title:s.title,description:s.description,side:s.side,align:'start'}})),
    onNextClick:()=>{
      const i=tour.getActiveIndex();
      if(i<list.length-1) go(i+1);
      else if(artwork) tour.destroy();
      else {
        navigating=true;
        write(localStorage,KEY+'.composition','seen');
        write(sessionStorage,PENDING,'1');
        tour.destroy();
        $('button.tool__artwork-button:not(.tool__artwork-button--secondary)')?.click();
      }
    },
    onPrevClick:()=>{const i=tour.getActiveIndex(); if(i>0) go(i-1);},
    onCloseClick:()=>tour.destroy(),
    onPopoverRender:popover=>{
      const skip=document.createElement('button'); skip.type='button'; skip.className='diway-tour-skip'; skip.textContent='Skip tutorial';
      skip.addEventListener('click',()=>tour.destroy()); popover.footerButtons.prepend(skip);
      popover.nextButton.focus({preventScroll:true});
    },
    onDestroyed:finish
  });
  document.addEventListener('keydown',keyboardGuard,true);
  go(0);
}
// Group only the playback controls, preserving the existing flex spacing.
function groupPlaybackControls() {
  const transport = $('.tool__transport');
  const tempo = $('#tempo-button');
  const signature = $('#time-signature-button');
  const parent = transport?.parentElement;
  if (!parent || tempo?.parentElement !== parent || signature?.parentElement !== parent) return;
  const group = document.createElement('div');
  group.className = 'diway-tour-playback';
  Object.assign(group.style, {
    display: 'flex', alignItems: 'center', gap: 'inherit',
    flexWrap: 'inherit', minWidth: '0'
  });
  parent.insertBefore(group, transport);
  group.append(transport, tempo, signature);
}
function init() {
  if (!window.driver?.js?.driver) { console.warn('DI-WAY tutorial: Driver.js unavailable'); return; }
  const anchor = artwork ? $('#artwork-settings') : $('.js-open-project-settings');
  if (!anchor) return;
  const help=document.createElement('button'); help.type='button'; help.className=artwork?'artwork__button diway-tour-help':'tool__icon-button diway-tour-help'; help.textContent='?'; help.setAttribute('aria-label','Open guided tutorial'); help.title='Guided tutorial';
  anchor.after(help); help.addEventListener('click',start);
  if (!artwork) groupPlaybackControls();
  if (artwork ? (read(sessionStorage,PENDING)==='1' || !read(localStorage,KEY+'.artwork')) : !read(localStorage,KEY+'.composition')) {
    remove(sessionStorage,PENDING); requestAnimationFrame(()=>requestAnimationFrame(start));
  }
}
if(document.readyState==='complete') init(); else window.addEventListener('load',init,{once:true});