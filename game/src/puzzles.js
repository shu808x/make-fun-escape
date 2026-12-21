// Puzzle logic, state and hidden solutions for The Clockmaker's Last Hour.

export const CODE = '6243';
export const SAFE_SEQUENCE = ['crimson', 'teal', 'gold'];
export const SAFE_BUTTONS = [
  { id: 'teal', label: 'TEAL', hex: '#2fa7a0', light: '#7ee6dc', dark: '#145e5b' },
  { id: 'gold', label: 'GOLD', hex: '#e0a52e', light: '#ffe08a', dark: '#8a5c10' },
  { id: 'crimson', label: 'CRIMSON', hex: '#c43b3b', light: '#ff8f7a', dark: '#6f1a1a' },
];

export const ALIGN_TARGET = 6;
export const ALIGN_START = 10;
export const STALL_HINT_MS = 45000;

export const ITEMS = {
  brassKey: {
    id: 'brassKey',
    name: 'Small Brass Key',
    short: 'Brass Key',
    desc: 'A small brass key from the workbench drawer. It fits the little lock on the bookshelf compartment — and the door deadbolt.',
    color: '#e8b34a',
  },
  magnifier: {
    id: 'magnifier',
    name: 'Brass Magnifying Glass',
    short: 'Magnifier',
    desc: 'A brass magnifying glass from the locked bookshelf compartment. It should reveal tiny marks on the painting.',
    color: '#b8dbe0',
  },
  masterCog: {
    id: 'masterCog',
    name: "Clockmaker's Master Cog",
    short: 'Master Cog',
    desc: 'A heavy brass cog from the dial safe. Fit it to the door’s gear socket and align the drive pin.',
    color: '#f0c25b',
  },
  loreNote: {
    id: 'loreNote',
    name: 'Clockmaker’s Note',
    short: 'Lore Note',
    desc: 'A folded note from the workbench: the clockmaker’s last thoughts about the great clock and the door.',
    color: '#e9d8b4',
  },
};

export const HOTSPOTS = [
  { id: 'keypad', label: 'Door Keypad', x: 1000, y: 282, w: 70, h: 86, radius: 8 },
  { id: 'gears', label: 'Colored Gears', x: 492, y: 390, w: 150, h: 64, radius: 10 },
  { id: 'drawer', label: 'Workbench Drawer', x: 486, y: 470, w: 170, h: 100, radius: 8 },
  { id: 'note', label: 'Clockmaker’s Note', x: 780, y: 428, w: 56, h: 30, radius: 6 },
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
    panel: null, // clock | painting | drawer | bookshelf | safe | keypad | door | alignment | note
    inventory: [],
    drawerSearched: false,
    drawerKeyTaken: false,
    compartmentUnlocked: false,
    magnifierTaken: false,
    noteTaken: false,
    paintingInscriptionRead: false,
    safePowered: false,
    safeSolved: false,
    safeCogTaken: false,
    safeInput: [],
    keypadInput: '',
    doorKey: false,
    doorCode: false,
    doorCog: false,
    doorOpen: false,
    doorAnim: 0,
    alignIndex: ALIGN_START,
    alignSolved: false,
    seenClock: false,
    seenPainting: false,
    seenSafe: false,
    seenGears: false,
    seenBooks: false,
    seenCompartment: false,
    moves: 0,
    elapsedMs: 0,
    winElapsedMs: 0,
    winMoves: 0,
    hintsUsed: 0,
    sinceProgressMs: 0,
    hintLevel: 0,
    usedLevel3Hint: false,
    pickup: null,
    celebrate: null,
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
  state.hintsUsed = 0;
  state.sinceProgressMs = 0;
  state.hintLevel = 0;
  state.usedLevel3Hint = false;
  state.pickup = null;
  state.celebrate = null;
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

function markProgress(state) {
  state.sinceProgressMs = 0;
  state.hintLevel = 0;
}

function pickup(state, item) {
  state.pickup = { item, progress: 0 };
}

function celebrate(state, kind = 'lock') {
  state.celebrate = { t: 0, kind };
}

export function allLocksOpen(state) {
  return state.doorKey && state.doorCode && state.doorCog;
}

function clockHourLabel(index) {
  return index === 0 ? '12' : String(index);
}

function stageHints(state) {
  if (!state.drawerSearched) {
    return [
      'The workbench has two drawers. The left one beneath the colored gears looks well used.',
      'Inspect the left workbench drawer — the one labeled GEARS.',
      'Click the GEARS drawer (the left drawer under the workbench) to pull it open.',
    ];
  }
  if (!state.drawerKeyTaken) {
    return [
      'Something small glinted inside the opened drawer.',
      'Take the small brass key lying among the springs in the workbench drawer.',
      'Click the brass key inside the open drawer to put it in your inventory.',
    ];
  }
  if (!state.compartmentUnlocked) {
    return [
      'That small brass key must fit a lock somewhere in the workshop.',
      'Look at the bookshelf — a small brass lock guards a narrow compartment.',
      'Open the bookshelf and use the brass key on the locked compartment.',
    ];
  }
  if (!state.magnifierTaken) {
    return [
      'The bookshelf compartment is open now. Something glassy is inside.',
      'Take the brass magnifying glass from the bookshelf compartment.',
      'Click the magnifying glass inside the open bookshelf compartment.',
    ];
  }
  if (!state.paintingInscriptionRead) {
    return [
      'A magnifying glass is useful for writing that is too small to read.',
      'Inspect the painting while carrying the magnifying glass to read the tiny inscription.',
      'Open the framed painting and look through the magnifier at the inscription under the tower clock.',
    ];
  }
  if (!state.doorCode) {
    if (!state.seenClock) {
      return [
        'The wall clock stopped with its hands on two numbers.',
        'Inspect the wall clock: read the hour hand first, then the minute hand.',
        'The wall clock reads 6 and 2. The painting inscription reads 4 and 3. Enter 6243 on the door keypad.',
      ];
    }
    return [
      'Both clocks keep two digits: the wall clock and the tower clock in the painting.',
      'Read the hour hand then the minute hand on each clock. Enter the four digits on the door keypad.',
      'Wall clock: 6 then 2. Painting: 4 then 3. Enter 6243 on the door keypad and press OK.',
    ];
  }
  if (!state.safeSolved) {
    if (!state.seenGears || !state.seenBooks) {
      return [
        'The powered safe dial wants a color order. The workbench gears and shelf books share colors.',
        'Look at the three colored gears on the bench and the numbered books on the shelf.',
        'Gears from smallest to largest are crimson I, teal II, gold III. The shelf books match. Enter CRIMSON, TEAL, GOLD on the safe.',
      ];
    }
    return [
      'The dial safe follows the gears and the numbered books from smallest to largest.',
      'Match each gear’s size to its color and book number to find the order.',
      'Smallest to largest: CRIMSON (I), then TEAL (II), then GOLD (III).',
    ];
  }
  if (!state.safeCogTaken) {
    return [
      'The safe is open. Something heavy and brass waits inside.',
      'Take the master cog from the open dial safe.',
      'Click the master cog inside the open safe to add it to your inventory.',
    ];
  }
  if (!state.doorCog) {
    if (state.panel === 'alignment') {
      return [
        'The gear socket is open. Turn the cog until its marker lines up with the notch.',
        'The notch sits at the hour the great clock stopped. Use the clock face to find that hour.',
        'The wall clock stopped at 6:10, so turn the cog marker to 6 o’clock — straight down. Click the cog or use the arrow keys.',
      ];
    }
    return [
      'The master cog belongs in the empty gear socket on the workshop door.',
      'Open the door, fit the master cog, then align its drive pin with the notch.',
      'Open the workshop door and click FIT MASTER COG to begin aligning the cog.',
    ];
  }
  if (!state.doorKey) {
    return [
      'One lock remains at the door: the brass deadbolt.',
      'Use the small brass key on the deadbolt below the door handle.',
      'Open the workshop door and click USE BRASS KEY to release the deadbolt.',
    ];
  }
  if (!state.doorOpen) {
    return [
      'All three locks are open — the door can finally move.',
      'Open the door panel and click OPEN THE DOOR.',
      'Click OPEN THE DOOR and step into the dusk.',
    ];
  }
  return [
    'You escaped! Press RESTART to play again.',
    'You escaped! Press RESTART to play again.',
    'You escaped! Press RESTART to play again.',
  ];
}

export function getStagedHints(state) {
  return stageHints(state);
}

export function getHint(state) {
  if (state.phase === 'title') return 'Press START (or the Enter key) to step into the workshop.';
  if (state.phase === 'won') return 'You escaped! Press RESTART to play again.';
  if (state.phase === 'opening') return 'The door is swinging open — step through!';
  return stageHints(state)[2];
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
    if (state.phase === 'title') {
      say(state, 'Press START to step into the workshop.', 'info');
      return 'click';
    }
    if (state.phase === 'won') return 'click';
    if (state.phase === 'opening') return 'click';
    if (state.sinceProgressMs < STALL_HINT_MS) {
      const wait = Math.max(1, Math.ceil((STALL_HINT_MS - state.sinceProgressMs) / 1000));
      say(state, `Keep looking — real hints unlock after 45 seconds without progress (${wait}s).`, 'hint');
      return 'click';
    }
    const hints = stageHints(state);
    const level = Math.min(3, (state.hintLevel || 0) + 1);
    state.hintLevel = level;
    state.hintsUsed++;
    if (level === 3) state.usedLevel3Hint = true;
    say(state, `Hint ${level}/3: ${hints[level - 1]}`, 'hint');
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
      if (!state.seenClock) markProgress(state);
      state.seenClock = true;
      state.panelNotice = 'Stopped at ten past six. The hour hand rests on 6, the minute hand on 2.';
      state.panelNoticeTone = 'info';
      bump(state);
    } else if (which === 'painting') {
      state.panel = 'painting';
      state.seenPainting = true;
      if (hasItem(state, 'magnifier')) {
        if (!state.paintingInscriptionRead) markProgress(state);
        state.paintingInscriptionRead = true;
        state.panelNotice = 'Through the magnifier: “My tower keeps hour four, minute three.” The wall clock keeps 6 and 2.';
        state.panelNoticeTone = 'good';
      } else {
        state.panelNotice = 'A line of tiny writing under the tower clock is too small to read. A magnifying glass would help.';
        state.panelNoticeTone = 'warn';
      }
      bump(state);
    } else if (which === 'drawer') {
      state.panel = 'drawer';
      if (!state.drawerSearched) markProgress(state);
      state.drawerSearched = true;
      state.panelNotice = state.drawerKeyTaken
        ? 'The drawer is empty now, apart from a few bent springs.'
        : 'Something small and brass glints among the springs and shavings.';
      state.panelNoticeTone = 'info';
      bump(state);
    } else if (which === 'bookshelf') {
      state.panel = 'bookshelf';
      state.seenBooks = true;
      if (!state.seenCompartment) markProgress(state);
      state.seenCompartment = true;
      state.panelNotice = state.compartmentUnlocked
        ? (state.magnifierTaken ? 'The little compartment hangs open and empty. The clue books remain on the shelf.' : 'The compartment lock is open. A brass magnifying glass waits inside.')
        : 'A narrow compartment beside the clue books is secured with a small brass lock.';
      state.panelNoticeTone = state.compartmentUnlocked ? 'good' : 'info';
      bump(state);
    } else if (which === 'note') {
      state.panel = 'note';
      if (!state.noteTaken) {
        state.noteTaken = true;
        if (!hasItem(state, 'loreNote')) state.inventory.push('loreNote');
        pickup(state, 'loreNote');
        markProgress(state);
        state.panelNotice = 'A sealed page — the clockmaker’s last entry. Read it, then keep it safe in your inventory.';
        state.panelNoticeTone = 'good';
        bump(state);
        say(state, 'Found: Clockmaker’s Note. Read his last thoughts, then check the bookshelf compartment.', 'good');
        return 'unlock';
      }
      state.panelNotice = 'The clockmaker’s note is already folded in your pocket.';
      state.panelNoticeTone = 'info';
      return 'click';
    } else if (which === 'safe') {
      state.panel = 'safe';
      state.seenSafe = true;
      if (state.safeSolved) {
        state.panelNotice = 'The safe door is open.';
        state.panelNoticeTone = 'good';
      } else if (!state.safePowered) {
        state.panelNotice = 'The dial is dead. A cable runs from the safe toward the door keypad.';
        state.panelNoticeTone = 'warn';
      } else {
        state.panelNotice = 'Power hums through the dial. Three colored buttons and three empty slots wait.';
        state.panelNoticeTone = 'info';
      }
      bump(state);
    } else if (which === 'keypad') {
      state.panel = 'keypad';
      state.panelNotice = state.doorCode
        ? 'The keypad glows green. Code accepted — the safe dial is awake.'
        : (state.paintingInscriptionRead
          ? 'Four digits. The wall clock and the painting inscription each keep two.'
          : 'Four digits. The wall clock and the painting each keep two — if you can read them.');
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
    if (!state.seenBooks) markProgress(state);
    state.seenBooks = true;
    say(state, 'Three tall books are numbered on their spines: I is crimson, II is teal, III is gold. Their heights match the three gears on the bench.', 'info');
    return 'click';
  }
  if (action === 'observe:gears') {
    if (!state.seenGears) markProgress(state);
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
    pickup(state, 'brassKey');
    bump(state);
    markProgress(state);
    state.panelNotice = 'You pocket the small brass key. It looks sized for the little lock on the bookshelf.';
    state.panelNoticeTone = 'good';
    say(state, 'Found: Small Brass Key. A small lock on the bookshelf compartment may take it.', 'good');
    return 'unlock';
  }

  if (action === 'useKeyOnShelf') {
    if (state.compartmentUnlocked || !hasItem(state, 'brassKey')) return null;
    state.compartmentUnlocked = true;
    state.panel = 'bookshelf';
    bump(state);
    markProgress(state);
    celebrate(state, 'compartment');
    state.panelNotice = 'The little brass lock clicks open. A magnifying glass rests inside the compartment.';
    state.panelNoticeTone = 'good';
    say(state, 'The bookshelf compartment clicks open. A brass magnifying glass waits inside.', 'good');
    return 'celebrate';
  }

  if (action === 'takeMagnifier') {
    if (!state.compartmentUnlocked || state.magnifierTaken) return null;
    state.magnifierTaken = true;
    state.inventory.push('magnifier');
    pickup(state, 'magnifier');
    bump(state);
    markProgress(state);
    state.panelNotice = 'You lift the brass magnifying glass from the little compartment.';
    state.panelNoticeTone = 'good';
    say(state, 'Found: Brass Magnifying Glass. Tiny writing on the painting might now be readable.', 'good');
    return 'unlock';
  }

  if (action === 'takeCog') {
    if (!state.safeSolved || state.safeCogTaken) return null;
    state.safeCogTaken = true;
    state.inventory.push('masterCog');
    pickup(state, 'masterCog');
    bump(state);
    markProgress(state);
    state.panelNotice = 'You lift the heavy master cog from the safe.';
    state.panelNoticeTone = 'good';
    say(state, 'Found: Clockmaker’s Master Cog. Fit it to the door’s gear socket and align its drive pin to the stopped hour.', 'good');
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
      state.safePowered = true;
      markProgress(state);
      celebrate(state, 'lock');
      state.panelNotice = '6243 — accepted. A bolt slides back, and across the room the safe dial hums to life.';
      state.panelNoticeTone = 'good';
      say(state, 'The keypad glows green. The safe dial wakes up — one lock released!', 'good');
      if (allLocksOpen(state)) say(state, 'The keypad glows green and the safe dial wakes. All three locks are ready — open the door!', 'good');
      return 'celebrate';
    }
    state.keypadInput = '';
    state.panelNotice = 'The keypad flashes red and resets. That code is wrong.';
    state.panelNoticeTone = 'bad';
    say(state, 'The keypad buzzes. That four-digit code is not right.', 'warn');
    return 'error';
  }

  if (action.startsWith('safeColor:')) {
    if (state.panel !== 'safe' || state.safeSolved) return null;
    if (!state.safePowered) {
      state.panelNotice = 'The dial is dead. The keypad must send power to the safe first.';
      state.panelNoticeTone = 'warn';
      return 'error';
    }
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
        markProgress(state);
        celebrate(state, 'lock');
        state.panelNotice = 'Three clicks, then a deep thunk. The safe door swings open!';
        state.panelNoticeTone = 'good';
        say(state, 'The dial safe unlocks. Something brass waits inside.', 'good');
        return 'celebrate';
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
    markProgress(state);
    celebrate(state, 'lock');
    state.panelNotice = 'The brass key turns with a satisfying clack. Deadbolt released.';
    state.panelNoticeTone = 'good';
    say(state, 'The deadbolt slides back. Brass key lock released!', 'good');
    return 'celebrate';
  }
  if (action === 'useCog') {
    if (state.doorCog || !hasItem(state, 'masterCog')) return null;
    state.panel = 'alignment';
    state.alignIndex = ALIGN_START;
    bump(state);
    markProgress(state);
    state.panelNotice = 'The master cog seats in the socket. Turn its drive pin to the notch at the hour the clock stopped.';
    state.panelNoticeTone = 'info';
    say(state, 'The master cog seats in the door socket. Align its brass marker with the notch at the stopped hour.', 'info');
    return 'dial';
  }
  if (action.startsWith('alignStep:')) {
    if (state.panel !== 'alignment' || state.doorCog) return null;
    const delta = Number(action.slice('alignStep:'.length));
    if (!Number.isFinite(delta) || delta === 0) return null;
    state.alignIndex = ((state.alignIndex + Math.trunc(delta)) % 12 + 12) % 12;
    bump(state);
    if (state.alignIndex === ALIGN_TARGET) {
      state.doorCog = true;
      state.alignSolved = true;
      markProgress(state);
      celebrate(state, 'lock');
      state.panelNotice = 'The drive pin drops into the six-o’clock notch. The gear lock releases!';
      state.panelNoticeTone = 'good';
      say(state, 'The cog marker lines up with the stopped hour. Gear lock released!', 'good');
      return 'celebrate';
    }
    state.panelNotice = `The drive pin is pointing at ${clockHourLabel(state.alignIndex)}. Turn it toward the notch.`;
    state.panelNoticeTone = 'info';
    return 'dial';
  }
  if (action === 'openKeypadFromDoor') {
    state.panel = 'keypad';
    state.panelNotice = state.doorCode
      ? 'The keypad glows green. Code accepted — the safe dial is awake.'
      : 'Four digits. The wall clock and the painting each keep two — the magnifier helps.';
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

// Deterministic keypad close-up for ?shot=play.
export function createPlayShotState() {
  const s = createState();
  s.phase = 'playing';
  s.panel = 'keypad';
  s.inventory = ['brassKey', 'magnifier'];
  s.drawerSearched = true;
  s.drawerKeyTaken = true;
  s.compartmentUnlocked = true;
  s.magnifierTaken = true;
  s.seenCompartment = true;
  s.paintingInscriptionRead = true;
  s.safePowered = false;
  s.safeSolved = false;
  s.safeCogTaken = false;
  s.seenClock = true;
  s.seenPainting = true;
  s.seenSafe = false;
  s.seenGears = true;
  s.seenBooks = true;
  s.doorKey = true;
  s.doorCog = false;
  s.doorCode = false;
  s.keypadInput = '62';
  s.moves = 12;
  s.elapsedMs = 96000;
  s.message = 'The deadbolt is open. Enter the code from the two clocks to wake the safe dial.';
  s.messageTone = 'info';
  s.panelNotice = 'Four digits. Read each clock’s hour hand, then its minute hand.';
  s.panelNoticeTone = 'info';
  return s;
}

// Deterministic full-room mid-game state for ?shot=room.
export function createRoomShotState() {
  const s = createPlayShotState();
  s.panel = null;
  s.panelNotice = '';
  s.panelNoticeTone = 'info';
  s.seenSafe = false;
  s.doorKey = true;
  s.doorCog = false;
  s.doorCode = false;
  s.keypadInput = '';
  s.moves = 15;
  s.elapsedMs = 132000;
  s.message = 'The deadbolt is open. The keypad, the dead safe dial and the empty gear socket still wait.';
  s.messageTone = 'info';
  return s;
}

// Deterministic won state for ?shot=end.
export function createEndShotState() {
  const s = createPlayShotState();
  s.phase = 'won';
  s.panel = null;
  s.inventory = ['brassKey', 'magnifier', 'masterCog', 'loreNote'];
  s.noteTaken = true;
  s.safePowered = true;
  s.safeSolved = true;
  s.safeCogTaken = true;
  s.seenSafe = true;
  s.doorKey = true;
  s.doorCode = true;
  s.doorCog = true;
  s.doorOpen = true;
  s.doorAnim = 1;
  s.alignIndex = ALIGN_TARGET;
  s.alignSolved = true;
  s.keypadInput = '';
  s.hintsUsed = 3;
  s.usedLevel3Hint = true;
  s.hintLevel = 3;
  s.sinceProgressMs = 0;
  s.pickup = null;
  s.celebrate = null;
  s.moves = 32;
  s.elapsedMs = 318000;
  s.winElapsedMs = 318000;
  s.winMoves = 32;
  s.message = 'You escaped the Clockmaker’s Last Hour.';
  s.messageTone = 'good';
  return s;
}
