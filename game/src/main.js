// Entry point: canvas setup, input handling, animation loop and screenshot modes.
import { W, H } from './render.js';
import { SoundEngine } from './audio.js';
import {
  createState, startGame, performAction, createPlayShotState, createRoomShotState, createEndShotState,
} from './puzzles.js';
import { renderGame, hitTest } from './ui.js';

const canvas = document.getElementById('game');
const liveEl = document.getElementById('live');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const isShot = shotParam === 'start' || shotParam === 'play' || shotParam === 'room' || shotParam === 'end';
const SHOT_TIMES = { start: 1.2, play: 2.4, room: 2.0, end: 3.4 };

let state;
if (shotParam === 'play') state = createPlayShotState();
else if (shotParam === 'room') state = createRoomShotState();
else if (shotParam === 'end') state = createEndShotState();
else state = createState();

const sound = new SoundEngine();
const view = {
  t: isShot ? (SHOT_TIMES[shotParam] ?? 1.2) : 0,
  pointer: { x: -1, y: -1 },
  hover: null,
  regions: [],
  ripples: [],
};

let lastLive = '';
function setLive() {
  if (!liveEl) return;
  const msg = state.phase === 'title'
    ? 'The Clockmaker\'s Last Hour. Press Enter or click Start.'
    : state.message;
  if (msg !== lastLive) {
    lastLive = msg;
    liveEl.textContent = msg;
  }
}

function toCanvas(ev) {
  const rect = canvas.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * W;
  const y = ((ev.clientY - rect.top) / rect.height) * H;
  return { x, y };
}

function restartGame() {
  state = createState();
  startGame(state);
  view.pointer.x = -1;
  view.pointer.y = -1;
  view.hover = null;
  view.ripples = [];
  canvas.style.cursor = 'default';
  sound.play('click');
  lastLive = '';
  setLive();
}

function handleAction(action) {
  if (!action || action === 'noop') return;
  if (action === 'restart') {
    restartGame();
    return;
  }
  if (action === 'closePanel') {
    const hadPanel = !!state.panel;
    performAction(state, action);
    if (hadPanel) sound.play('click');
    return;
  }
  const snd = performAction(state, action);
  if (snd) sound.play(snd);
}

canvas.addEventListener('pointerdown', () => {
  try {
    canvas.focus({ preventScroll: true });
  } catch (err) {
    canvas.focus();
  }
});

canvas.addEventListener('pointermove', (ev) => {
  if (isShot) return;
  const p = toCanvas(ev);
  view.pointer.x = p.x;
  view.pointer.y = p.y;
});

canvas.addEventListener('pointerleave', () => {
  if (isShot) return;
  view.pointer.x = -1;
  view.pointer.y = -1;
  view.hover = null;
  canvas.style.cursor = 'default';
});

canvas.addEventListener('click', (ev) => {
  if (isShot) return;
  const p = toCanvas(ev);
  view.pointer.x = p.x;
  view.pointer.y = p.y;
  if (state.phase === 'playing') {
    view.ripples.push({ x: p.x, y: p.y, start: view.t });
    view.ripples = view.ripples.filter((r) => view.t - r.start < 0.65);
  }
  const hit = hitTest(view.regions, p.x, p.y);
  if (hit) handleAction(hit.action);
});

window.addEventListener('keydown', (ev) => {
  if (isShot) return;
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const key = ev.key;

  if (state.phase === 'title') {
    if (key === 'Enter' || key === ' ') {
      ev.preventDefault();
      handleAction('start');
    }
    return;
  }

  if (state.phase === 'won') {
    if (key === 'Enter' || key === ' ' || key === 'r' || key === 'R') {
      ev.preventDefault();
      restartGame();
    }
    return;
  }

  if (state.phase === 'opening') return;

  // playing
  if (key === 'Escape') {
    ev.preventDefault();
    if (state.panel) handleAction('closePanel');
    return;
  }
  if (key === 'h' || key === 'H' || key === '?') {
    ev.preventDefault();
    handleAction('hint');
    return;
  }
  if (state.panel === 'alignment' && (key === 'ArrowLeft' || key === 'a' || key === 'A' || key === 'ArrowRight' || key === 'd' || key === 'D')) {
    ev.preventDefault();
    const delta = (key === 'ArrowLeft' || key === 'a' || key === 'A') ? -1 : 1;
    handleAction('alignStep:' + delta);
    return;
  }
  if (state.panel === 'keypad') {
    if (/^[0-9]$/.test(key)) {
      ev.preventDefault();
      handleAction('keypadDigit:' + key);
      return;
    }
    if (key === 'Backspace') {
      ev.preventDefault();
      if (!state.doorCode && state.keypadInput.length > 0) {
        state.keypadInput = state.keypadInput.slice(0, -1);
        state.panelNotice = 'Deleted the last digit.';
        state.panelNoticeTone = 'info';
        sound.play('click');
      }
      return;
    }
    if (key === 'Enter') {
      ev.preventDefault();
      handleAction('keypadEnter');
      return;
    }
    if (key === 'c' || key === 'C' || key === 'Delete') {
      ev.preventDefault();
      handleAction('keypadClear');
      return;
    }
  }
});

let last = performance.now();

function frame(now) {
  const dt = Math.min(48, Math.max(0, now - last));
  last = now;

  if (!isShot) {
    view.t += dt / 1000;
    if (state.phase === 'playing' || state.phase === 'opening') {
      state.elapsedMs += dt;
    }
    if (state.phase === 'playing') {
      state.sinceProgressMs = (state.sinceProgressMs || 0) + dt;
    }
    if (state.pickup) {
      state.pickup.progress = Math.min(1, (state.pickup.progress || 0) + dt / 650);
      if (state.pickup.progress >= 1) state.pickup = null;
    }
    if (state.celebrate) {
      state.celebrate.t = (state.celebrate.t || 0) + dt / 1000;
      if (state.celebrate.t >= 1.25) state.celebrate = null;
    }
    if (view.ripples.length) {
      view.ripples = view.ripples.filter((r) => view.t - r.start < 0.65);
    }
    if (state.phase === 'opening') {
      state.doorAnim = Math.min(1, (state.doorAnim || 0) + dt / 1600);
      if (state.doorAnim >= 1) {
        state.phase = 'won';
        state.doorOpen = true;
        state.panel = null;
        state.winElapsedMs = state.elapsedMs;
        state.winMoves = state.moves;
        state.message = 'You escaped the Clockmaker\'s Last Hour.';
        state.messageTone = 'good';
        sound.play('success');
      }
    }
  } else {
    view.t = SHOT_TIMES[shotParam] ?? 1.2;
  }

  renderGame(ctx, state, view);

  if (!isShot) {
    if (view.pointer.x >= 0 || view.pointer.y >= 0) {
      view.hover = hitTest(view.regions, view.pointer.x, view.pointer.y);
    } else {
      view.hover = null;
    }
    canvas.style.cursor = view.hover ? (view.hover.cursor || 'pointer') : 'default';
    setLive();
  } else {
    view.hover = null;
    canvas.style.cursor = 'default';
  }

  requestAnimationFrame(frame);
}

setLive();
requestAnimationFrame(frame);
