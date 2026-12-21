// Puzzle logic, state and the hidden solutions for The Clockmaker's Last Hour.

export const CODE = '6243';
export const SAFE_SEQUENCE = ['crimson', 'teal', 'gold'];
export const SAFE_BUTTONS = [
  { id: 'teal', label: 'TEAL', hex: '#2fa7a0', light: '#7ee6dc', dark: '#145e5b' },
  { id: 'gold', label: 'GOLD', hex: '#e0a52e', light: '#ffe08a', dark: '#8a5c10' },
  { id: 'crimson', label: 'CRIMSON', hex: '#c43b3b', light: '#ff8f7a', dark: '#6f1a1a' },
];

export const ITEMS = {
  brassKey: {
    id: 'brassKey',
    name: 'Small Brass Key',
    short: 'Brass Key',
    desc: 'A small brass key from the workbench drawer. It must fit the deadbolt on the workshop door.',
    color: '#e8b34a',
  },
  masterCog: {
    id: 'masterCog',
    name: "Clockmaker's Master Cog",
    short: 'Master Cog',
    desc: 'A heavy brass cog from the dial safe. The door has an empty gear socket waiting for it.',
    color: '#f0c25b',
  },
};

export const HOTSPOTS = [
  { id: 'keypad', label: 'Door Keypad', x: 1000, y: 282, w: 70, h: 86, radius: 8 },
  { id: 'gears', label: 'Colored Gears', x: 492, y: 390, w: 150, h: 64, radius: 10 },
  { id: 'drawer', label: 'Workbench Drawer', x: 486, y: 470, w: 170, h: 100, radius: 8 },
  { id: 'lamp', label: 'Desk Lamp', x: 786, y: 336, w: 84, h: 116, radius: 12 },
  { id: 'clock', label: 'Wall Clock', x: 462, y: 58, w: 246, h: 370, radius: 28 },
  { id: 'painting', label: 'Framed Painting', x: 732, y: 92, w: 198, h: 214, radius: 8 },
  { id: 'bookshelf', label: 'Bookshelf', x: 266, y: 110, w: 174, h: 440, radius: 8 },
  { id: 'safe', label: 'Dial Safe', x: 944, y: 418, w: 142, h: 158, radius: 8 },
  { id: 'door', label: 'Workshop Door', x: 1088, y: 84, w: 180, h: 524, radius: 12 },
  { id: 'window', label: 'Dusk Window', x: 46, y: 62, w: 200, h: 288, radius: 8 },
  { id: 'rug', label: 'Woven Rug', x: 388, y: 590, w: 540, h: 72, radius: 30 },
];

export function createState() {
  return {
    phase: 'title', // title | playing | opening | won
    panel: null, // clock | painting | drawer | safe | keypad | door
    inventory: [],
    drawerSearched: false,
    drawerKeyTaken: false,
    safeSolved: false,
    safeCogTaken: false,
    safeInput: [],
    keypadInput: '',
    doorKey: false,
    doorCode: false,
    doorCog: false,
    doorOpen: false,
    doorAnim: 0,
    seenClock: false,
    seenPainting: false,
    seenSafe: false,
    seenGears: false,
    seenBooks: false,
    moves: 0,
    elapsedMs: 0,
    winElapsedMs: 0,
    winMoves: 0,
    hintsUsed: 0,
    message: 'A clockmaker vanished at dusk, leaving three locks between you and the door.',
    messageTone: 'info',
    panelNotice: '',
    panelNoticeTone: 'info',
  };
}

export function startGame(state) {
  state.phase = 'playing';
  state.panel = null;
  state.elapsedMs = 0;
  state.winElapsedMs = 0;
  state.moves = 0;
  state.message = 'The workshop is quiet. The door is locked three ways — look around, then search the workbench.';
  state.messageTone = 'info';
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

function say(state, text, tone = 'info') {
  state.message = text;
  state.messageTone = tone;
}

function notice(state, text, tone = 'info') {
  state.panelNotice = text;
  state.panelNoticeTone = tone;
}

function bump(state, n = 1) {
  state.moves += n;
}

export function allLocksOpen(state) {
  return state.doorKey && state.doorCode && state.doorCog;
}

export function getHint(state) {
  if (state.phase === 'title') return 'Press START (or the Enter key) to step into the workshop.';
  if (state.phase === 'won') return 'You escaped! Press RESTART to play again.';
  if (state.phase === 'opening') return 'The door is swinging open — step through!';

  if (!state.drawerSearched) {
    return 'The workbench has two drawers. Try the left one beneath the colored gears — it looks well used.';
  }
  if (!state.drawerKeyTaken) {
    return 'The workbench drawer is open. Take the small brass key lying inside.';
  }
  if (!state.doorKey) {
    return 'That small brass key looks like it fits the deadbolt on the workshop door. Open the door and use it.';
  }
  if (!state.safeSolved) {
    if (!state.seenGears || !state.seenBooks) {
      return 'Three colored gears sit on the workbench (small, middle, large). Three colored books on the shelf are numbered I, II, III. Match the colors.';
    }
    return 'The dial safe follows the gears from smallest to largest: CRIMSON, then TEAL, then GOLD.';
  }
  if (!state.safeCogTaken) {
    return 'The dial safe is open. Take the master cog from inside.';
  }
  if (!state.doorCog) {
    return 'Fit the master cog into the gear socket on the workshop door.';
  }
  if (!state.doorCode) {
    if (!state.seenClock) return 'Look closely at the wall clock: its hands stopped on two numbers.';
    if (!state.seenPainting) return 'The painting hides a second clock face. Its hands point to two more numbers.';
    return 'Wall clock hands: 6 and 2. Painting clock hands: 4 and 3. Enter 6243 on the door keypad.';
  }
  return 'All three locks are satisfied. Open the door and leave the workshop!';
}

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Performs a UI action. Returns the name of a sound to play (or null).
export function performAction(state, action) {
  if (!action) return null;

  if (action === 'hint') {
    state.hintsUsed++;
    say(state, 'Hint: ' + getHint(state), 'hint');
    return 'click';
  }
  if (action === 'start') {
    startGame(state);
    return 'start';
  }
  if (action === 'noop' || action === 'closePanel') {
    if (action === 'closePanel') {
      state.panel = null;
      state.panelNotice = '';
    }
    return null;
  }
  if (state.phase !== 'playing') return null;

  if (action.startsWith('open:')) {
    const which = action.slice(5);
    if (which === 'clock') {
      state.panel = 'clock';
      state.seenClock = true;
      state.panelNotice = 'Stopped at ten past six. The hour hand rests on 6, the minute hand on 2.';
      state.panelNoticeTone = 'info';
      bump(state);
    } else if (which === 'painting') {
      state.panel = 'painting';
      state.seenPainting = true;
      state.panelNotice = 'The tower clock in the portrait is stopped at a quarter past four: hour hand 4, minute hand 3.';
      state.panelNoticeTone = 'info';
      bump(state);
    } else if (which === 'drawer') {
      state.panel = 'drawer';
      state.drawerSearched = true;
      state.panelNotice = state.drawerKeyTaken
        ? 'The drawer is empty now, apart from a few bent springs.'
        : 'Something small and brass glints among the springs and shavings.';
      state.panelNoticeTone = 'info';
      bump(state);
    } else if (which === 'safe') {
      state.panel = 'safe';
      state.seenSafe = true;
      state.panelNotice = state.safeSolved
        ? 'The safe door is open.'
        : 'Three colored buttons and three empty slots. A brass plate reads: “As the gears grow, so turn the dial.”';
      state.panelNoticeTone = 'info';
      bump(state);
    } else if (which === 'keypad') {
      state.panel = 'keypad';
      state.panelNotice = state.doorCode
        ? 'The keypad glows green. Code accepted.'
        : 'Four digits. The wall clock and the painting each keep two of them.';
      state.panelNoticeTone = state.doorCode ? 'good' : 'info';
      bump(state);
    } else if (which === 'door') {
      state.panel = 'door';
      state.panelNotice = state.doorOpen
        ? 'The door stands open.'
        : 'Three locks hold the door: a brass deadbolt, a keypad, and an empty gear socket.';
      state.panelNoticeTone = 'info';
      bump(state);
    }
    return 'click';
  }

  // Flavor observations (no modal panel).
  if (action === 'observe:books') {
    state.seenBooks = true;
    say(state, 'Three tall books are numbered on their spines: I is crimson, II is teal, III is gold. Their heights match the three gears on the bench.', 'info');
    return 'click';
  }
  if (action === 'observe:gears') {
    state.seenGears = true;
    say(state, 'Three brass gears mesh on a little stand: crimson is smallest, teal is middle, gold is largest. Each is stamped I, II, III.', 'info');
    return 'click';
  }
  if (action === 'observe:window') {
    say(state, 'Dusk settles over the rooftops. The streetlamps are just coming on; the street below is empty.', 'info');
    return 'click';
  }
  if (action === 'observe:rug') {
    say(state, 'A worn rug woven with tiny cogwheel patterns. The clockmaker clearly liked circles.', 'info');
    return 'click';
  }
  if (action === 'observe:lamp') {
    say(state, 'The brass desk lamp still burns, warming the workbench. Its shade is tilted toward the gears.', 'info');
    return 'click';
  }

  if (action === 'takeKey') {
    if (!state.drawerSearched || state.drawerKeyTaken) return null;
    state.drawerKeyTaken = true;
    state.inventory.push('brassKey');
    bump(state);
    state.panelNotice = 'You pocket the small brass key.';
    state.panelNoticeTone = 'good';
    say(state, 'Found: Small Brass Key. The door deadbolt has a matching keyhole.', 'good');
    return 'unlock';
  }

  if (action === 'takeCog') {
    if (!state.safeSolved || state.safeCogTaken) return null;
    state.safeCogTaken = true;
    state.inventory.push('masterCog');
    bump(state);
    state.panelNotice = 'You lift the heavy master cog from the safe.';
    state.panelNoticeTone = 'good';
    say(state, "Found: Clockmaker's Master Cog. The door has an empty gear socket.", 'good');
    return 'unlock';
  }

  if (action.startsWith('keypadDigit:')) {
    if (state.panel !== 'keypad' || state.doorCode) return null;
    const d = action.slice('keypadDigit:'.length);
    if (!/^[0-9]$/.test(d)) return null;
    if (state.keypadInput.length >= 4) state.keypadInput = '';
    state.keypadInput += d;
    bump(state);
    state.panelNotice = 'The keypad beeps softly.';
    state.panelNoticeTone = 'info';
    return 'digit';
  }
  if (action === 'keypadClear') {
    if (state.panel !== 'keypad' || state.doorCode) return null;
    state.keypadInput = '';
    state.panelNotice = 'The display clears.';
    state.panelNoticeTone = 'info';
    return 'click';
  }
  if (action === 'keypadEnter') {
    if (state.panel !== 'keypad' || state.doorCode) return null;
    if (state.keypadInput.length < 4) {
      state.panelNotice = 'The keypad needs four digits.';
      state.panelNoticeTone = 'bad';
      say(state, 'The keypad blinks, waiting for four digits.', 'warn');
      return 'error';
    }
    bump(state);
    if (state.keypadInput === CODE) {
      state.doorCode = true;
      state.panelNotice = '6243 — accepted. A bolt slides back inside the door.';
      state.panelNoticeTone = 'good';
      say(state, 'The keypad glows green. One lock released!', 'good');
      if (allLocksOpen(state)) say(state, 'The keypad glows green. All three locks are ready — open the door!', 'good');
      return 'unlock';
    }
    state.keypadInput = '';
    state.panelNotice = 'The keypad flashes red and resets. That code is wrong.';
    state.panelNoticeTone = 'bad';
    say(state, 'The keypad buzzes. That four-digit code is not right.', 'warn');
    return 'error';
  }

  if (action.startsWith('safeColor:')) {
    if (state.panel !== 'safe' || state.safeSolved) return null;
    const color = action.slice('safeColor:'.length);
    if (!SAFE_SEQUENCE.includes(color)) return null;
    if (state.safeInput.length >= 3) state.safeInput = [];
    state.safeInput.push(color);
    bump(state);
    state.panelNotice = `Dial clicks: ${state.safeInput.length} of 3 colors set.`;
    state.panelNoticeTone = 'info';
    if (state.safeInput.length === 3) {
      if (state.safeInput.every((c, i) => c === SAFE_SEQUENCE[i])) {
        state.safeSolved = true;
        state.panelNotice = 'Three clicks, then a deep thunk. The safe door swings open!';
        state.panelNoticeTone = 'good';
        say(state, 'The dial safe unlocks. Something brass waits inside.', 'good');
        return 'unlock';
      }
      state.safeInput = [];
      state.panelNotice = 'The dial springs back with a clunk. Wrong order — try again.';
      state.panelNoticeTone = 'bad';
      say(state, 'The safe dial rejects that color order.', 'warn');
      return 'error';
    }
    return 'dial';
  }
  if (action === 'safeReset') {
    if (state.panel !== 'safe' || state.safeSolved) return null;
    state.safeInput = [];
    state.panelNotice = 'The dial resets to three empty slots.';
    state.panelNoticeTone = 'info';
    return 'click';
  }

  if (action === 'useKey') {
    if (state.doorKey || !hasItem(state, 'brassKey')) return null;
    state.doorKey = true;
    bump(state);
    state.panelNotice = 'The brass key turns with a satisfying clack. Deadbolt released.';
    state.panelNoticeTone = 'good';
    say(state, 'The deadbolt slides back. Brass key lock released!', 'good');
    return 'unlock';
  }
  if (action === 'useCog') {
    if (state.doorCog || !hasItem(state, 'masterCog')) return null;
    state.doorCog = true;
    bump(state);
    state.panelNotice = 'The master cog slots into place and the latch gear begins to turn.';
    state.panelNoticeTone = 'good';
    say(state, 'The master cog meshes with the door gear. Gear lock released!', 'good');
    return 'unlock';
  }
  if (action === 'openKeypadFromDoor') {
    state.panel = 'keypad';
    state.panelNotice = state.doorCode
      ? 'The keypad glows green. Code accepted.'
      : 'Four digits. The wall clock and the painting each keep two of them.';
    state.panelNoticeTone = state.doorCode ? 'good' : 'info';
    return 'click';
  }
  if (action === 'openDoor') {
    if (!allLocksOpen(state) || state.doorOpen) {
      state.panelNotice = 'Something still holds the door. Check all three locks.';
      state.panelNoticeTone = 'bad';
      return 'error';
    }
    state.doorOpen = true;
    state.doorCode = true;
    state.panel = null;
    state.phase = 'opening';
    state.doorAnim = 0;
    state.message = 'The last lock gives way. The door swings open onto the dusk...';
    state.messageTone = 'good';
    bump(state);
    return 'door';
  }

  return null;
}

// Deterministic mid-game state for the screenshot mode (?shot=play).
export function createPlayShotState() {
  const s = createState();
  s.phase = 'playing';
  s.panel = 'keypad';
  s.inventory = ['brassKey', 'masterCog'];
  s.drawerSearched = true;
  s.drawerKeyTaken = true;
  s.safeSolved = true;
  s.safeCogTaken = true;
  s.seenClock = true;
  s.seenPainting = true;
  s.seenSafe = true;
  s.seenGears = true;
  s.seenBooks = true;
  s.doorKey = true;
  s.doorCog = true;
  s.doorCode = false;
  s.keypadInput = '62';
  s.moves = 18;
  s.elapsedMs = 168000;
  s.message = 'Two locks are open. The keypad waits for four digits — the clock and the painting keep them.';
  s.messageTone = 'info';
  s.panelNotice = 'Four digits. The wall clock and the painting each keep two of them.';
  s.panelNoticeTone = 'info';
  return s;
}

// Deterministic full-room state for the cover screenshot mode (?shot=room).
export function createRoomShotState() {
  const s = createPlayShotState();
  s.panel = null;
  s.panelNotice = '';
  s.panelNoticeTone = 'info';
  s.doorKey = true;
  s.doorCog = false;
  s.doorCode = false;
  s.keypadInput = '';
  s.moves = 14;
  s.elapsedMs = 114000;
  s.message = 'The deadbolt is open. Two locks remain: the door keypad and the empty gear socket.';
  s.messageTone = 'info';
  return s;
}

// Deterministic won state for ?shot=end.
export function createEndShotState() {
  const s = createPlayShotState();
  s.phase = 'won';
  s.panel = null;
  s.doorOpen = true;
  s.doorAnim = 1;
  s.doorCode = true;
  s.keypadInput = '';
  s.moves = 27;
  s.elapsedMs = 252000;
  s.winElapsedMs = 252000;
  s.winMoves = 27;
  s.message = 'You escaped the Clockmaker\'s Last Hour.';
  s.messageTone = 'good';
  return s;
}
