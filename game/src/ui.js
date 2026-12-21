// HUD, close-up panels, title and win overlays, plus clickable hit regions.
import {
  W, H, SCENE_H, HUD_Y, rr, lin, rad, circle, ellipse, text, roundRectPath,
  drawGear, drawMasterCog, drawBrassKey, drawMagnifier, drawLoreNote,
} from './render.js';
import {
  HOTSPOTS, ITEMS, SAFE_BUTTONS, hasItem, allLocksOpen, formatTime, ALIGN_TARGET, STALL_HINT_MS,
} from './puzzles.js';
import { drawPaintingArt } from './fixtures.js';
import { drawRoom, drawRoomHover } from './room.js';

const HOTSPOT_ACTIONS = {
  keypad: 'open:keypad',
  gears: 'observe:gears',
  drawer: 'open:drawer',
  note: 'open:note',
  lamp: 'observe:lamp',
  clock: 'open:clock',
  painting: 'open:painting',
  bookshelf: 'open:bookshelf',
  safe: 'open:safe',
  door: 'open:door',
  window: 'observe:window',
  rug: 'observe:rug',
};

const TONES = {
  info: '#f0dfc0',
  good: '#bff0b8',
  warn: '#ffcf96',
  bad: '#ff9d8a',
  hint: '#ffe491',
};

const P = { x: 280, y: 84, w: 720, h: 506 };

export function hitTest(regions, x, y) {
  for (let i = regions.length - 1; i >= 0; i--) {
    const r = regions[i];
    if (r.cx !== undefined) {
      const dx = x - r.cx;
      const dy = y - r.cy;
      if (dx * dx + dy * dy <= r.r * r.r) return r;
    } else if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return r;
    }
  }
  return null;
}

function addRegion(view, reg) {
  view.regions.push(reg);
  return reg;
}

function drawWrapped(ctx, str, x, y, maxW, lineH, maxLines, font, fill, align = 'left') {
  if (!str) return;
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  const words = String(str).split(' ');
  let line = '';
  let ly = y;
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      if (count === maxLines - 1) {
        ctx.fillText(line.replace(/[ ,.;:]+$/, '') + '…', x, ly);
        ctx.restore();
        return;
      }
      ctx.fillText(line, x, ly);
      line = words[i];
      ly += lineH;
      count++;
    } else {
      line = test;
    }
  }
  if (line && count < maxLines) ctx.fillText(line, x, ly);
  ctx.restore();
}

function addButton(ctx, view, o) {
  const { x, y, w, h } = o;
  const radius = o.radius ?? 8;
  const hv = !!(view.hover && view.hover.id === o.id && !o.disabled);
  const variant = o.variant || 'secondary';
  const disabled = !!o.disabled;
  let top;
  let bottom;
  let border;
  let txt;
  if (disabled) {
    top = '#3b322c';
    bottom = '#241d19';
    border = '#4c4038';
    txt = '#8d7f70';
  } else if (variant === 'primary') {
    top = hv ? '#ffe9a8' : '#f2c766';
    bottom = hv ? '#e6ac3a' : '#b98024';
    border = hv ? '#fff4cf' : '#ffe2a0';
    txt = '#2b1a08';
  } else if (variant === 'success') {
    top = hv ? '#8ff0c0' : '#57c98f';
    bottom = hv ? '#3da86e' : '#2a7a50';
    border = hv ? '#e2ffe9' : '#bdf0d2';
    txt = '#0d2a1c';
  } else if (variant === 'key') {
    top = hv ? '#6a7a76' : '#4b5855';
    bottom = hv ? '#3d4a47' : '#2b3532';
    border = hv ? '#ffe2a8' : '#849590';
    txt = hv ? '#fff6df' : '#e2ece8';
  } else if (variant === 'cancel') {
    top = hv ? '#a84b3d' : '#7a342b';
    bottom = hv ? '#74302a' : '#4c201b';
    border = hv ? '#ffe2a8' : '#c98c5e';
    txt = hv ? '#fff2e3' : '#f6d9c8';
  } else {
    top = hv ? '#84562f' : '#5f3d23';
    bottom = hv ? '#54321b' : '#34200f';
    border = hv ? '#ffe0a0' : '#a9773a';
    txt = hv ? '#fff4dc' : '#f1ddb8';
  }

  rr(ctx, x, y + 3, w, h, radius, 'rgba(0,0,0,0.45)');
  rr(ctx, x, y, w, h, radius, lin(ctx, 0, y, 0, y + h, [[0, top], [0.55, bottom], [1, bottom]]), border, hv ? 2.5 : 2);
  rr(ctx, x + 3, y + 2, w - 6, Math.max(4, Math.min(9, h * 0.25)), Math.max(1, radius - 2), 'rgba(255,255,255,0.14)');

  if (hv && !disabled) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,210,120,0.8)';
    ctx.shadowBlur = 16;
    rr(ctx, x, y, w, h, radius, null, 'rgba(255,235,185,0.85)', 2);
    ctx.restore();
  }

  const fs = o.fontSize || 14;
  const font = `bold ${fs}px "Trebuchet MS", Verdana, sans-serif`;
  if (o.sublabel) {
    text(ctx, o.label, x + w / 2, y + h / 2 - 7, font, txt, 'center', 'middle');
    text(ctx, o.sublabel, x + w / 2, y + h - 10, `bold ${o.subSize || 9}px "Trebuchet MS", Verdana, sans-serif`, txt, 'center', 'middle');
  } else {
    text(ctx, o.label, x + w / 2, y + h / 2 + 1, font, txt, 'center', 'middle');
  }

  if (!disabled && o.id) {
    addRegion(view, {
      id: o.id,
      action: o.action || o.id,
      label: o.label,
      cursor: 'pointer',
      kind: o.kind || 'button',
      x, y, w, h,
    });
  }
}

function drawPill(ctx, x, y, w, h, label) {
  rr(ctx, x, y + 2, w, h, 8, 'rgba(0,0,0,0.4)');
  rr(ctx, x, y, w, h, 8, lin(ctx, 0, y, 0, y + h, [[0, '#2f5a42'], [1, '#1d3b2a']]), '#79c896', 2);
  text(ctx, label, x + w / 2, y + h / 2 + 1, 'bold 11.5px "Trebuchet MS", Verdana, sans-serif', '#c8f2d4', 'center', 'middle');
}

function drawCheckBadge(ctx, x, y, r = 8) {
  circle(ctx, x, y, r, '#3da86e', '#e2ffe9', 1.5);
  ctx.save();
  ctx.strokeStyle = '#0d2a1c';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.42, y + r * 0.02);
  ctx.lineTo(x - r * 0.08, y + r * 0.36);
  ctx.lineTo(x + r * 0.46, y - r * 0.36);
  ctx.stroke();
  ctx.restore();
}

function drawHUD(ctx, state, view, t) {
  const y0 = HUD_Y;
  ctx.save();
  ctx.fillStyle = lin(ctx, 0, y0, 0, H, [[0, '#2d1c11'], [0.45, '#23150d'], [1, '#140c07']]);
  ctx.fillRect(0, y0, W, H - y0);
  ctx.fillStyle = lin(ctx, 0, 0, W, 0, [
    [0, 'rgba(201,150,62,0)'],
    [0.18, 'rgba(240,200,120,0.55)'],
    [0.5, '#e0bb72'],
    [0.82, 'rgba(240,200,120,0.55)'],
    [1, 'rgba(201,150,62,0)'],
  ]);
  ctx.fillRect(0, y0, W, 2.5);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, y0 + 2.5, W, 4);
  ctx.fillStyle = 'rgba(255,220,160,0.05)';
  ctx.fillRect(0, y0 + 6, W, 1);

  // inventory
  text(ctx, 'INVENTORY', 28, 694, 'bold 11px "Trebuchet MS", Verdana, sans-serif', '#d9a441', 'left', 'alphabetic');
  const slotDefs = [
    { item: 'brassKey', used: state.doorKey },
    { item: 'magnifier', used: state.paintingInscriptionRead },
    { item: 'loreNote', used: state.noteTaken },
    { item: 'masterCog', used: state.doorCog },
  ];
  for (let i = 0; i < 4; i++) {
    const sx = 28 + i * 70;
    const sy = 704;
    const sw = 62;
    const sh = 62;
    const def = slotDefs[i];
    const owned = def && hasItem(state, def.item);
    rr(ctx, sx, sy + 3, sw, sh, 9, 'rgba(0,0,0,0.5)');
    rr(ctx, sx, sy, sw, sh, 9, lin(ctx, 0, sy, 0, sy + sh, [[0, '#3a2618'], [0.5, '#24160e'], [1, '#170d08']]), owned ? '#c9963e' : '#5a4027', owned ? 2 : 1.5);
    rr(ctx, sx + 3, sy + 3, sw - 6, sh - 6, 6, null, owned ? 'rgba(255,225,160,0.22)' : 'rgba(255,215,160,0.06)', 1);
    if (owned) {
      const pkRaw = state.pickup && state.pickup.item === def.item ? state.pickup.progress : null;
      const pk = pkRaw === null ? null : Math.max(0, Math.min(1, pkRaw));
      const pe = pk === null ? 1 : 1 - Math.pow(1 - pk, 3);
      const cy = sy + 32 + (pk === null ? 0 : (1 - pe) * 18);
      const mult = pk === null ? 1 : 0.62 + 0.38 * pe;
      const cx = sx + 31;
      if (pk !== null && pk < 1) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = rad(ctx, cx, cy, 4, 40, [[0, `rgba(255,225,150,${0.7 * (1 - pk)})`], [1, 'rgba(255,210,120,0)']]);
        ctx.fillRect(sx - 12, sy - 12, sw + 24, sh + 24);
        ctx.restore();
      }
      if (def.item === 'brassKey') {
        drawBrassKey(ctx, cx, cy, 1.15 * mult, -0.28);
      } else if (def.item === 'magnifier') {
        drawMagnifier(ctx, cx, cy, 1.05 * mult, -0.12);
      } else if (def.item === 'loreNote') {
        drawLoreNote(ctx, cx, cy, 1.12 * mult, -0.08);
      } else {
        drawMasterCog(ctx, cx, cy, 20 * mult, 0.2, false);
      }
      if (pk !== null && pk < 1) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 5; k++) {
          const a = k * 1.7 - 0.6;
          const rr2 = 24 + pk * 22;
          circle(ctx, cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2, 1.8, `rgba(255,238,180,${0.8 * (1 - pk)})`);
        }
        ctx.restore();
      }
      if (def.used) drawCheckBadge(ctx, sx + sw - 10, sy + 11, 8);
      text(ctx, ITEMS[def.item].short, sx + sw / 2, sy + sh + 15, 'bold 9.5px "Trebuchet MS", Verdana, sans-serif', def.used ? '#9fbf9d' : '#ecd9b4', 'center', 'middle');
    } else {
      ctx.save();
      ctx.setLineDash([3, 4]);
      rr(ctx, sx + 15, sy + 15, sw - 30, sh - 30, 6, null, '#4a3727', 1);
      ctx.restore();
      circle(ctx, sx + sw / 2, sy + sh / 2, 3, '#3a2b1f');
    }
  }

  // divider
  ctx.strokeStyle = 'rgba(201,150,62,0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(318, 688);
  ctx.lineTo(318, 786);
  ctx.stroke();

  // message log
  text(ctx, 'WORKSHOP LOG', 340, 694, 'bold 11px "Trebuchet MS", Verdana, sans-serif', '#d9a441', 'left', 'alphabetic');
  rr(ctx, 338, 702, 590, 68, 8, 'rgba(8,5,3,0.58)', 'rgba(180,140,80,0.3)', 1.5);
  rr(ctx, 342, 706, 582, 60, 6, null, 'rgba(255,215,160,0.06)', 1);
  drawWrapped(ctx, state.message, 354, 726, 558, 21, 2, '15px Georgia, serif', TONES[state.messageTone] || TONES.info);

  // divider
  ctx.strokeStyle = 'rgba(201,150,62,0.25)';
  ctx.beginPath();
  ctx.moveTo(940, 688);
  ctx.lineTo(940, 786);
  ctx.stroke();

  // stats
  const won = state.phase === 'won';
  const shownTime = won ? state.winElapsedMs : state.elapsedMs;
  const shownMoves = won ? state.winMoves : state.moves;
  text(ctx, 'TIME', 956, 706, 'bold 10px "Trebuchet MS", Verdana, sans-serif', '#c39a55', 'left', 'middle');
  text(ctx, formatTime(shownTime), 956, 730, 'bold 18px "Courier New", monospace', '#ffe9c4', 'left', 'middle');
  text(ctx, 'MOVES', 1024, 706, 'bold 10px "Trebuchet MS", Verdana, sans-serif', '#c39a55', 'left', 'middle');
  text(ctx, String(shownMoves), 1024, 730, 'bold 18px "Courier New", monospace', '#ffe9c4', 'left', 'middle');
  ctx.fillStyle = 'rgba(201,150,62,0.18)';
  ctx.fillRect(956, 744, 64, 1.5);
  ctx.fillRect(1024, 744, 50, 1.5);
  text(ctx, 'The Clockmaker\'s Last Hour', 956, 764, 'italic 11px Georgia, serif', '#9c8a6e', 'left', 'middle');

  // hint & restart
  if (state.phase === 'playing') {
    const hintReady = state.sinceProgressMs >= STALL_HINT_MS;
    const hintSub = hintReady ? (state.hintLevel ? `H · ${Math.min(3, state.hintLevel)}/3` : 'H · READY') : 'H';
    addButton(ctx, view, { id: 'hud-hint', action: 'hint', label: 'HINT', sublabel: hintSub, x: 1096, y: 706, w: 76, h: 58, fontSize: 12, subSize: hintReady ? 8 : 9.5, variant: 'primary' });
    addButton(ctx, view, { id: 'hud-restart', action: 'restart', label: 'RESTART', x: 1178, y: 706, w: 78, h: 58, fontSize: 10.5 });
  } else {
    const note = state.phase === 'won'
      ? 'Escaped! Press R or Enter to play again.'
      : (state.phase === 'opening'
        ? 'The door is swinging open...'
        : 'Click a clue to inspect it. Press H for a hint.');
    rr(ctx, 1096, 706, 160, 58, 8, 'rgba(0,0,0,0.28)', 'rgba(160,120,70,0.35)', 1.5);
    drawWrapped(ctx, note, 1176, 735, 140, 15, 2, 'italic 11.5px Georgia, serif', '#c9b18a', 'center');
  }
  ctx.restore();
}

function drawPanelShell(ctx, state, view, title, subtitle) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,5,4,0.74)';
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = rad(ctx, 640, 330, 120, 620, [[0, 'rgba(255,180,90,0.12)'], [1, 'rgba(255,150,70,0)']]);
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.restore();

  addRegion(view, { id: 'panel-dim', action: 'closePanel', label: 'Close panel', cursor: 'pointer', kind: 'dim', x: 0, y: 0, w: W, h: SCENE_H });

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.72)';
  ctx.shadowBlur = 38;
  ctx.shadowOffsetY = 14;
  rr(ctx, P.x, P.y, P.w, P.h, 16, '#1a110c');
  ctx.restore();

  rr(ctx, P.x, P.y, P.w, P.h, 16, lin(ctx, 0, P.y, 0, P.y + P.h, [[0, '#35231a'], [0.35, '#2a1b13'], [1, '#1a110c']]), '#c9963e', 3);
  rr(ctx, P.x + 5, P.y + 5, P.w - 10, P.h - 10, 12, null, 'rgba(255,215,150,0.16)', 1.5);
  rr(ctx, P.x + 3, P.y + 3, P.w - 6, 64, 13, lin(ctx, 0, P.y, 0, P.y + 68, [[0, 'rgba(201,150,62,0.24)'], [1, 'rgba(201,150,62,0)']]));

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  text(ctx, title, P.x + 32, P.y + 44, 'bold 26px Georgia, serif', '#ffe2a4', 'left', 'alphabetic');
  ctx.restore();
  if (subtitle) {
    text(ctx, subtitle, P.x + P.w - 68, P.y + 43, 'italic 13px Georgia, serif', '#c9a97a', 'right', 'alphabetic');
  }
  ctx.strokeStyle = 'rgba(201,150,62,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(P.x + 30, P.y + 62);
  ctx.lineTo(P.x + P.w - 30, P.y + 62);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.save();
  ctx.translate(P.x + 32, P.y + 62);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-3.5, -3.5, 7, 7);
  ctx.restore();

  addRegion(view, { id: 'panel-body', action: 'noop', label: '', cursor: 'default', kind: 'panel', x: P.x, y: P.y, w: P.w, h: P.h });

  // close ×
  const cx = P.x + P.w - 34;
  const cy = P.y + 34;
  const hv = view.hover && view.hover.id === 'panel-close';
  ctx.save();
  if (hv) {
    ctx.shadowColor = 'rgba(255,170,120,0.8)';
    ctx.shadowBlur = 14;
  }
  circle(ctx, cx, cy, 16, hv ? '#b34a36' : '#6a2c20', hv ? '#ffe2a8' : '#d9a441', 2);
  ctx.restore();
  ctx.strokeStyle = hv ? '#fff2dc' : '#f0d3a4';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy - 5);
  ctx.lineTo(cx + 5, cy + 5);
  ctx.moveTo(cx + 5, cy - 5);
  ctx.lineTo(cx - 5, cy + 5);
  ctx.stroke();
  ctx.lineCap = 'butt';
  addRegion(view, { id: 'panel-close', action: 'closePanel', label: 'Close (Esc)', cursor: 'pointer', kind: 'button', cx, cy, r: 20 });

  // footer notice
  const tone = TONES[state.panelNoticeTone] || TONES.info;
  const fy = P.y + P.h - 60;
  rr(ctx, P.x + 24, fy, P.w - 48, 44, 10, 'rgba(10,6,4,0.58)', 'rgba(201,150,62,0.28)', 1.5);
  circle(ctx, P.x + 42, fy + 22, 4, tone);
  drawWrapped(ctx, state.panelNotice || '', P.x + 56, fy + 19, P.w - 108, 17, 2, 'italic 13.5px Georgia, serif', tone);
}

function overline(ctx, label, x, y) {
  text(ctx, label, x, y, 'bold 11px "Trebuchet MS", Verdana, sans-serif', '#d9a441', 'left', 'alphabetic');
}

function drawNumberCard(ctx, x, y, w, h, label, numeral, sub) {
  rr(ctx, x, y + 3, w, h, 10, 'rgba(0,0,0,0.4)');
  rr(ctx, x, y, w, h, 10, lin(ctx, 0, y, 0, y + h, [[0, '#3b281a'], [0.5, '#2a1b12'], [1, '#1a100b']]), '#c9963e', 2);
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 7, null, 'rgba(255,220,160,0.14)', 1);
  text(ctx, label, x + w / 2, y + 19, 'bold 10px "Trebuchet MS", Verdana, sans-serif', '#d9a441', 'center', 'middle');
  text(ctx, numeral, x + w / 2, y + h / 2 + 5, 'bold 42px Georgia, serif', '#ffe9b0', 'center', 'middle');
  text(ctx, sub, x + w / 2, y + h - 15, 'italic 12px Georgia, serif', '#bda582', 'center', 'middle');
}

function drawBigClock(ctx, cx, cy, R) {
  // wood surround
  circle(ctx, cx, cy + 4, R + 30, 'rgba(0,0,0,0.5)');
  circle(ctx, cx, cy, R + 26, lin(ctx, cx - R, cy - R, cx + R, cy + R, [[0, '#7a4c29'], [0.4, '#5a351c'], [0.75, '#3d2413'], [1, '#26160c']]), '#1a0e08', 3);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    circle(ctx, cx + Math.cos(a) * (R + 16), cy + Math.sin(a) * (R + 16), 3.5, '#c9963e', '#4a3110', 1);
  }
  circle(ctx, cx, cy, R + 10, lin(ctx, cx - R, cy - R, cx + R, cy + R, [[0, '#ffe9a8'], [0.3, '#d9a441'], [0.65, '#946422'], [1, '#5b3a10']]), '#3a240c', 2.5);
  circle(ctx, cx, cy, R, rad(ctx, cx - R * 0.3, cy - R * 0.35, 8, R * 1.15, [[0, '#fff7e4'], [0.55, '#f1dfb8'], [1, '#c9a873']]), '#6b4712', 3);

  // minute ticks
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    ctx.strokeStyle = major ? '#3b2515' : 'rgba(70,45,22,0.55)';
    ctx.lineWidth = major ? 3 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * (R - 6), cy - Math.cos(a) * (R - 6));
    ctx.lineTo(cx + Math.sin(a) * (R - (major ? 18 : 12)), cy - Math.cos(a) * (R - (major ? 18 : 12)));
    ctx.stroke();
  }
  // numerals
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2;
    text(ctx, String(n), cx + Math.sin(a) * (R - 36), cy - Math.cos(a) * (R - 36), 'bold 22px Georgia, serif', '#33200f', 'center', 'middle');
  }
  // hands: hour on 6 (+10 min), minute on 2
  const hourA = ((6 + 10 / 60) / 12) * Math.PI * 2;
  const minA = (2 / 12) * Math.PI * 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 3;
  ctx.rotate(hourA);
  ctx.fillStyle = '#1e130c';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-8, -8);
  ctx.lineTo(-6, -R * 0.5);
  ctx.lineTo(0, -R * 0.62);
  ctx.lineTo(6, -R * 0.5);
  ctx.lineTo(8, -8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 3;
  ctx.rotate(minA);
  ctx.fillStyle = '#20140d';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-5.5, -8);
  ctx.lineTo(-3.5, -R * 0.78);
  ctx.lineTo(0, -R * 0.92);
  ctx.lineTo(3.5, -R * 0.78);
  ctx.lineTo(5.5, -8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  circle(ctx, cx, cy, 11, lin(ctx, cx - 11, cy - 11, cx + 11, cy + 11, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3a240c', 2);
  circle(ctx, cx, cy, 4, '#3a240c');
  // glass sheen
  ctx.save();
  circle(ctx, cx, cy, R - 2, rad(ctx, cx - R * 0.35, cy - R * 0.4, 4, R, [[0, 'rgba(255,255,255,0.2)'], [0.4, 'rgba(255,255,255,0.04)'], [1, 'rgba(255,255,255,0)']]));
  ctx.restore();
}

function drawClockPanel(ctx, state, view, t) {
  drawPanelShell(ctx, state, view, 'The Wall Clock', 'Close-up');
  const cx = 456;
  const cy = 326;
  drawBigClock(ctx, cx, cy, 100);
  rr(ctx, cx - 78, cy + 118, 156, 24, 5, lin(ctx, 0, cy + 118, 0, cy + 142, [[0, '#f0d07d'], [0.5, '#b98a34'], [1, '#6b4712']]), '#3a240c', 1.5);
  text(ctx, 'STOPPED · 6:10', cx, cy + 130, 'bold 10px Georgia, serif', '#2a180c', 'center', 'middle');

  const rx = 622;
  overline(ctx, 'OBSERVATION', rx, 190);
  drawWrapped(ctx, 'The pendulum still swings, but the hands have not moved in years.', rx, 222, 336, 22, 2, '16px Georgia, serif', '#ecdcc0');

  drawNumberCard(ctx, rx, 278, 152, 100, 'HOUR HAND', '6', 'resting on the 6');
  drawNumberCard(ctx, rx + 18 + 152, 278, 152, 100, 'MINUTE HAND', '2', 'pointing at the 2');

  drawWrapped(ctx, 'Read them in order — the hour, then the minute. The painting across the room keeps the other two digits.', rx, 410, 336, 21, 3, 'italic 14.5px Georgia, serif', '#cdb691');

  addButton(ctx, view, { id: 'clock-close', action: 'closePanel', label: 'CLOSE', x: rx + 214, y: 470, w: 122, h: 36, fontSize: 12 });
}

function drawPaintingPanel(ctx, state, view, t) {
  drawPanelShell(ctx, state, view, 'The Clockmaker\'s Tower', 'Close-up');
  const read = !!state.paintingInscriptionRead;
  const hasGlass = hasItem(state, 'magnifier');

  const fx = 328;
  const fy = 166;
  const fw = 292;
  const fh = 338;
  rr(ctx, fx + 6, fy + 8, fw, fh, 8, 'rgba(0,0,0,0.5)');
  rr(ctx, fx, fy, fw, fh, 8, lin(ctx, fx, fy, fx + fw, fy + fh, [[0, '#ffe3a0'], [0.25, '#c9963e'], [0.55, '#8a5f22'], [0.8, '#d9a441'], [1, '#6b4712']]), '#2f1c08', 3);
  rr(ctx, fx + 8, fy + 8, fw - 16, fh - 16, 5, null, 'rgba(60,35,10,0.55)', 2);
  for (const [ox, oy] of [[fx + 12, fy + 12], [fx + fw - 12, fy + 12], [fx + 12, fy + fh - 12], [fx + fw - 12, fy + fh - 12]]) {
    circle(ctx, ox, oy, 5, lin(ctx, ox - 4, oy - 4, ox + 4, oy + 4, [[0, '#fff0b8'], [1, '#8a5a14']]), '#4d3110', 1.2);
  }
  rr(ctx, fx + 14, fy + 14, fw - 28, fh - 28, 3, '#1a100c', '#3a240c', 2);
  const ax = fx + 18;
  const ay = fy + 18;
  const aw = fw - 36;
  const ah = fh - 36;
  ctx.save();
  roundRectPath(ctx, ax, ay, aw, ah, 1);
  ctx.clip();
  drawPaintingArt(ctx, ax, ay, aw, ah);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(ax + aw * 0.28, ay);
  ctx.lineTo(ax + aw * 0.06, ay + ah * 0.8);
  ctx.lineTo(ax, ay + ah * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  rr(ctx, fx + 14, fy + 14, fw - 28, fh - 28, 3, null, '#3a240c', 2);
  rr(ctx, fx + fw / 2 - 58, fy + fh - 34, 116, 22, 4, lin(ctx, 0, fy + fh - 34, 0, fy + fh - 12, [[0, '#f0d07d'], [0.5, '#b98a34'], [1, '#6b4712']]), '#3a240c', 1.2);
  text(ctx, 'TEMPUS FUGIT', fx + fw / 2, fy + fh - 23, 'bold 10px Georgia, serif', '#2a180c', 'center', 'middle');

  if (read) {
    // magnified inscription inset
    const ix = fx + fw - 132;
    const iy = fy + fh - 98;
    circle(ctx, ix + 56, iy + 30, 38, 'rgba(10,7,5,0.34)', 'rgba(255,225,160,0.35)', 2);
    rr(ctx, ix, iy, 112, 60, 8, lin(ctx, 0, iy, 0, iy + 60, [[0, '#f7e7bf'], [0.6, '#dfc58f'], [1, '#b99a62']]), '#6b4712', 2);
    ctx.save();
    ctx.beginPath();
    ctx.arc(ix + 56, iy + 30, 34, 0, Math.PI * 2);
    ctx.clip();
    text(ctx, 'hour 4 · minute 3', ix + 56, iy + 26, 'bold 13px Georgia, serif', '#3a2410', 'center', 'middle');
    text(ctx, 'tower clock', ix + 56, iy + 42, 'italic 10px Georgia, serif', 'rgba(70,45,20,0.8)', 'center', 'middle');
    ctx.restore();
    circle(ctx, ix + 56, iy + 30, 34, null, '#d9a441', 5);
    ctx.save();
    ctx.strokeStyle = '#7a4a18';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ix + 80, iy + 54);
    ctx.lineTo(ix + 102, iy + 78);
    ctx.stroke();
    ctx.strokeStyle = '#e8b34a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ix + 80, iy + 54);
    ctx.lineTo(ix + 102, iy + 78);
    ctx.stroke();
    ctx.restore();
  }

  const rx = 654;
  if (read) {
    overline(ctx, 'INSCRIPTION READ', rx, 190);
    drawWrapped(ctx, 'Behind the old clockmaker, the tower clock keeps its own time. The magnifier reveals a tiny scratched line beneath it:', rx, 222, 330, 21, 3, '16px Georgia, serif', '#ecdcc0');

    drawNumberCard(ctx, rx, 286, 156, 96, 'HOUR HAND', '4', 'tower keeps hour 4');
    drawNumberCard(ctx, rx + 18 + 156, 286, 156, 96, 'MINUTE HAND', '3', 'minute hand on 3');

    drawWrapped(ctx, 'Read the hour hand first, then the minute hand. The wall clock keeps the first pair: 6 and 2.', rx, 416, 330, 20, 2, 'italic 14.5px Georgia, serif', '#cdb691');
    drawWrapped(ctx, 'Together with the painting this makes the four-digit door code.', rx, 462, 330, 19, 1, 'italic 13.5px Georgia, serif', '#d9a441');
  } else {
    overline(ctx, 'THE INSCRIPTION', rx, 190);
    drawWrapped(ctx, 'Behind the old clockmaker, the tower clock keeps its own time. Beneath it, a line of tiny writing is scratched into the paint.', rx, 222, 330, 22, 3, '16px Georgia, serif', '#ecdcc0');

    rr(ctx, rx, 286, 330, 98, 10, lin(ctx, 0, 286, 0, 384, [[0, '#30231a'], [1, '#1a110d']]), 'rgba(201,150,62,0.35)', 2);
    rr(ctx, rx + 4, 290, 322, 90, 8, null, 'rgba(255,220,160,0.08)', 1);
    circle(ctx, rx + 214, 335, 26, 'rgba(20,14,10,0.55)', 'rgba(201,150,62,0.45)', 2);
    text(ctx, '? ?', rx + 214, 336, 'bold 23px Georgia, serif', 'rgba(230,200,150,0.55)', 'center', 'middle');
    drawWrapped(ctx, 'TOO SMALL TO READ', rx + 24, 322, 170, 20, 2, 'bold 14px "Trebuchet MS", Verdana, sans-serif', '#e8c98f');
    drawWrapped(ctx, 'The tower clock is plain, but its hidden inscription needs a closer look.', rx + 24, 356, 170, 16, 2, '12.5px Georgia, serif', '#bca57e');

    drawWrapped(ctx, hasGlass
      ? 'A magnifying glass would bring the tiny inscription into focus. Inspect it again while carrying the glass.'
      : 'A magnifying glass would bring the tiny inscription into focus. Search the workshop for one.', rx, 410, 330, 21, 3, 'italic 14.5px Georgia, serif', '#cdb691');
    drawWrapped(ctx, 'The wall clock keeps the first pair of digits: 6 and 2.', rx, 472, 330, 19, 1, 'italic 13.5px Georgia, serif', '#d9a441');
  }

  addButton(ctx, view, { id: 'painting-close', action: 'closePanel', label: 'CLOSE', x: rx + 212, y: 478, w: 112, h: 34, fontSize: 11.5 });
}

function drawDrawerPanel(ctx, state, view, t) {
  drawPanelShell(ctx, state, view, 'Workbench Drawer', 'Close-up');
  const keyPresent = !state.drawerKeyTaken;

  // drawer illustration
  const bx = 330;
  const by = 190;
  const bw = 296;
  const bh = 322;
  rr(ctx, bx + 6, by + 8, bw, bh, 12, 'rgba(0,0,0,0.5)');
  rr(ctx, bx, by, bw, bh, 12, lin(ctx, bx, by, bx + bw, by + bh, [[0, '#8a5a32'], [0.4, '#6a4226'], [0.8, '#452a16'], [1, '#2e1b0e']]), '#170d08', 3);
  rr(ctx, bx + 8, by + 8, bw - 16, bh - 16, 8, null, 'rgba(255,220,170,0.22)', 2);
  // interior cavity
  rr(ctx, bx + 22, by + 44, bw - 44, 190, 8, lin(ctx, 0, by + 44, 0, by + 234, [[0, '#1a110c'], [0.4, '#2a1a11'], [1, '#120b07']]), '#0e0805', 3);
  ctx.save();
  roundRectPath(ctx, bx + 22, by + 44, bw - 44, 190, 8);
  ctx.clip();
  // wood grain inside
  ctx.strokeStyle = 'rgba(255,205,150,0.06)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(bx + 26, by + 58 + i * 30);
    ctx.bezierCurveTo(bx + 110, by + 50 + i * 30, bx + 190, by + 66 + i * 30, bx + 276, by + 56 + i * 30);
    ctx.stroke();
  }
  // coiled springs and shavings
  ctx.strokeStyle = 'rgba(210,185,135,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(bx + 46 + i * 9, by + 66, 5, 0, Math.PI);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(230,205,150,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(bx + 38 + i * 24, by + 206);
    ctx.bezierCurveTo(bx + 48 + i * 24, by + 194, bx + 56 + i * 24, by + 214, bx + 68 + i * 24, by + 202);
    ctx.stroke();
  }
  if (keyPresent) {
    const pulse = 0.7 + 0.3 * Math.sin(t * 3.4);
    ctx.fillStyle = rad(ctx, bx + bw / 2, by + 148, 8, 120, [[0, `rgba(255,220,130,${0.35 * pulse})`], [1, 'rgba(255,200,110,0)']]);
    ctx.fillRect(bx + 22, by + 44, bw - 44, 190);
    drawBrassKey(ctx, bx + bw / 2, by + 148, 2.5, -0.22);
  } else {
    text(ctx, 'only springs remain', bx + bw / 2, by + 152, 'italic 15px Georgia, serif', 'rgba(210,185,140,0.55)', 'center', 'middle');
  }
  ctx.restore();
  // front lip + knob
  rr(ctx, bx + 16, by + bh - 64, bw - 32, 40, 8, lin(ctx, 0, by + bh - 64, 0, by + bh - 24, [[0, '#a06b3c'], [0.4, '#7a4c29'], [1, '#422715']]), '#1a0f09', 2.5);
  circle(ctx, bx + bw / 2, by + bh - 44, 12, lin(ctx, bx + bw / 2 - 12, by + bh - 56, bx + bw / 2 + 12, by + bh - 32, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3a240c', 2);
  circle(ctx, bx + bw / 2, by + bh - 44, 4.5, '#6b4712');

  if (keyPresent) {
    const keyHover = view.hover && view.hover.id === 'drawer-key';
    if (keyHover) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,210,120,0.85)';
      ctx.shadowBlur = 18;
      circle(ctx, bx + bw / 2, by + 148, 68, null, 'rgba(255,235,180,0.9)', 2.5);
      ctx.restore();
    }
    addRegion(view, { id: 'drawer-key', action: 'takeKey', label: 'Take Small Brass Key', cursor: 'pointer', kind: 'button', cx: bx + bw / 2, cy: by + 148, r: 72 });
  }

  // right column
  const rx = 664;
  overline(ctx, keyPresent ? 'YOU FOUND SOMETHING' : 'ALREADY SEARCHED', rx, 190);
  if (keyPresent) {
    rr(ctx, rx, 204, 290, 116, 10, lin(ctx, 0, 204, 0, 320, [[0, '#3b281a'], [1, '#21140d']]), '#c9963e', 2);
    rr(ctx, rx + 4, 208, 282, 108, 8, null, 'rgba(255,220,160,0.14)', 1);
    drawBrassKey(ctx, rx + 44, 262, 1.5, -0.25);
    text(ctx, 'Small Brass Key', rx + 88, 246, 'bold 19px Georgia, serif', '#ffe2a4', 'left', 'alphabetic');
    drawWrapped(ctx, 'Fits the deadbolt below the workshop door handle.', rx + 88, 270, 190, 18, 2, '13px Georgia, serif', '#d5c1a0');
    addButton(ctx, view, { id: 'btn-take-key', action: 'takeKey', label: 'TAKE BRASS KEY', x: rx, y: 336, w: 290, h: 50, variant: 'primary', fontSize: 15.5, sublabel: 'Add to inventory', subSize: 9.5 });
    drawWrapped(ctx, 'The drawer was crammed with bent springs and brass shavings. Something small glinted among them.', rx, 418, 286, 20, 3, '14px Georgia, serif', '#cdb691');
  } else {
    rr(ctx, rx, 204, 290, 116, 10, lin(ctx, 0, 204, 0, 320, [[0, '#2b3a2e'], [1, '#18211a']]), '#79c896', 2);
    drawBrassKey(ctx, rx + 44, 262, 1.5, -0.25);
    drawCheckBadge(ctx, rx + 70, 240, 9);
    text(ctx, 'Small Brass Key', rx + 88, 246, 'bold 19px Georgia, serif', '#d9f2dc', 'left', 'alphabetic');
    drawWrapped(ctx, state.doorKey ? 'Already used on the deadbolt.' : 'In your inventory. Use it on the workshop door.', rx + 88, 270, 190, 18, 2, '13px Georgia, serif', '#c2dcc6');
    rr(ctx, rx, 336, 290, 50, 8, 'rgba(10,6,4,0.4)', 'rgba(121,200,150,0.4)', 1.5);
    text(ctx, 'POCKETED', rx + 145, 362, 'bold 14px "Trebuchet MS", Verdana, sans-serif', '#a9e0b8', 'center', 'middle');
    drawWrapped(ctx, 'Nothing else in the drawer but bent springs and brass shavings. The key is safe in your inventory.', rx, 418, 286, 20, 3, '14px Georgia, serif', '#cdb691');
  }
  addButton(ctx, view, { id: 'drawer-close', action: 'closePanel', label: 'CLOSE', x: rx + 186, y: 480, w: 104, h: 32, fontSize: 11 });
}

function drawBookshelfPanel(ctx, state, view, t) {
  drawPanelShell(ctx, state, view, 'The Bookshelf', 'Clue books & little lock');
  const bx = 330;
  const by = 170;
  const bw = 292;
  const bh = 326;

  rr(ctx, bx + 6, by + 8, bw, bh, 10, 'rgba(0,0,0,0.5)');
  rr(ctx, bx, by, bw, bh, 10, lin(ctx, bx, by, bx + bw, by + bh, [[0, '#6a4226'], [0.45, '#4a2c19'], [1, '#2c190e']]), '#1a0f09', 3);
  rr(ctx, bx + 8, by + 8, bw - 16, bh - 16, 7, null, 'rgba(255,215,160,0.18)', 2);
  rr(ctx, bx + 22, by + 30, bw - 44, 118, 5, lin(ctx, 0, by + 30, 0, by + 148, [[0, '#1c120d'], [1, '#2e1c12']]), '#150c08', 2.5);

  const books = [
    { x: bx + 44, w: 54, h: 86, y: by + 56, c: { light: '#e07a68', mid: '#b43636', dark: '#6b1d1d' }, label: 'I', color: 'CRIMSON' },
    { x: bx + 112, w: 56, h: 98, y: by + 44, c: { light: '#6fe0d5', mid: '#219b94', dark: '#0f5552' }, label: 'II', color: 'TEAL' },
    { x: bx + 182, w: 58, h: 108, y: by + 34, c: { light: '#ffd27a', mid: '#d29322', dark: '#7a4d0d' }, label: 'III', color: 'GOLD' },
  ];
  for (const b of books) {
    rr(ctx, b.x, b.y, b.w, b.h, 3, lin(ctx, b.x, b.y, b.x + b.w, b.y, [[0, b.c.light], [0.4, b.c.mid], [1, b.c.dark]]), 'rgba(15,8,5,0.85)', 1.8);
    ctx.fillStyle = 'rgba(255,238,200,0.55)';
    ctx.fillRect(b.x + 3, b.y + 4, 2, b.h - 8);
    rr(ctx, b.x + 3, b.y + 15, b.w - 6, 6, 1, 'rgba(240,205,120,0.72)');
    rr(ctx, b.x + 3, b.y + b.h - 22, b.w - 6, 6, 1, 'rgba(240,205,120,0.72)');
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 4, 'bold 20px Georgia, serif', '#fff3d8', 'center', 'middle');
    text(ctx, b.color, b.x + b.w / 2, b.y + b.h + 14, 'bold 8px "Trebuchet MS", Verdana, sans-serif', b.c.light, 'center', 'middle');
    drawGear(ctx, b.x + b.w / 2, b.y + b.h / 2 - 18, 7, 8, 0.2, { light: '#ffe9bd', mid: '#e0b76e', dark: '#8a5a28' }, { depth: 1.8, hole: 1.8 });
  }

  rr(ctx, bx + 22, by + 178, bw - 44, 118, 6, lin(ctx, 0, by + 178, 0, by + 296, [[0, '#1a110c'], [1, '#2a1a11']]), '#120a07', 2.5);
  const cx = bx + bw / 2;
  const cy = by + 238;
  if (!state.compartmentUnlocked) {
    rr(ctx, cx - 66, cy - 46, 132, 92, 5, lin(ctx, 0, cy - 46, 0, cy + 46, [[0, '#7a4f2c'], [0.5, '#5a3620'], [1, '#3c2413']]), '#1b0f09', 2.5);
    rr(ctx, cx - 59, cy - 39, 118, 78, 3, null, 'rgba(255,215,160,0.2)', 1.5);
    rr(ctx, cx - 24, cy - 25, 48, 54, 5, lin(ctx, 0, cy - 25, 0, cy + 29, [[0, '#ffe9a8'], [0.45, '#c9963e'], [1, '#6b4712']]), '#3a240c', 2);
    circle(ctx, cx, cy + 2, 8, '#2a180c', '#ffe2a0', 1.2);
    ctx.fillStyle = '#2a180c';
    ctx.beginPath();
    ctx.moveTo(cx - 3, cy + 2);
    ctx.lineTo(cx + 3, cy + 2);
    ctx.lineTo(cx + 5, cy + 15);
    ctx.lineTo(cx - 5, cy + 15);
    ctx.closePath();
    ctx.fill();
    rr(ctx, cx - 36, cy - 42, 72, 16, 3, 'rgba(20,12,8,0.82)', 'rgba(240,205,120,0.55)', 1);
    text(ctx, 'LOCKED', cx, cy - 34, 'bold 9px "Trebuchet MS", Verdana, sans-serif', '#ffe9b0', 'center', 'middle');
    if (hasItem(state, 'brassKey')) {
      const hv = view.hover && view.hover.id === 'shelf-lock';
      if (hv) {
        ctx.save();
        ctx.shadowColor = 'rgba(255,220,140,0.9)';
        ctx.shadowBlur = 18;
        rr(ctx, cx - 72, cy - 52, 144, 104, 8, null, 'rgba(255,240,190,0.9)', 2.5);
        ctx.restore();
      }
      addRegion(view, { id: 'shelf-lock', action: 'useKeyOnShelf', label: 'Use Small Brass Key', cursor: 'pointer', kind: 'button', cx, cy, r: 68 });
    }
  } else if (!state.magnifierTaken) {
    rr(ctx, cx - 66, cy - 46, 132, 92, 5, '#0b0806', '#1b0f09', 2.5);
    ctx.save();
    roundRectPath(ctx, cx - 66, cy - 46, 132, 92, 5);
    ctx.clip();
    const pulse = 0.7 + 0.3 * Math.sin(t * 3.4);
    ctx.fillStyle = rad(ctx, cx, cy, 6, 100, [[0, `rgba(185,235,240,${0.34 * pulse})`], [1, 'rgba(185,235,240,0)']]);
    ctx.fillRect(cx - 66, cy - 46, 132, 92);
    drawMagnifier(ctx, cx, cy, 1.55, 0.1);
    ctx.restore();
    const hv = view.hover && view.hover.id === 'shelf-magnifier';
    if (hv) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,220,140,0.9)';
      ctx.shadowBlur = 18;
      circle(ctx, cx, cy, 54, null, 'rgba(255,240,190,0.9)', 2.5);
      ctx.restore();
    }
    addRegion(view, { id: 'shelf-magnifier', action: 'takeMagnifier', label: 'Take Magnifying Glass', cursor: 'pointer', kind: 'button', cx, cy, r: 60 });
  } else {
    rr(ctx, cx - 66, cy - 46, 132, 92, 5, '#0b0806', '#1b0f09', 2.5);
    text(ctx, 'EMPTY', cx, cy, 'bold 14px Georgia, serif', 'rgba(220,200,160,0.35)', 'center', 'middle');
    rr(ctx, cx - 96, cy - 44, 28, 88, 3, lin(ctx, 0, cy - 44, 0, cy + 44, [[0, '#7a4f2c'], [1, '#3c2413']]), '#1b0f09', 2);
  }

  const rx = 658;
  overline(ctx, 'CLUE BOOKS', rx, 190);
  drawWrapped(ctx, 'Three numbered spines match the three gears on the bench: I is crimson, II is teal, III is gold.', rx, 222, 310, 21, 3, '16px Georgia, serif', '#ecdcc0');

  rr(ctx, rx, 292, 310, 82, 10, lin(ctx, 0, 292, 0, 374, [[0, '#3b281a'], [1, '#21140d']]), state.compartmentUnlocked ? '#79c896' : '#c9963e', 2);
  circle(ctx, rx + 34, 332, 20, lin(ctx, rx + 14, 312, rx + 54, 352, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3a240c', 2);
  if (state.compartmentUnlocked) drawCheckBadge(ctx, rx + 48, 318, 8);
  else {
    circle(ctx, rx + 34, 330, 4, '#2a180c');
    ctx.fillStyle = '#2a180c';
    ctx.fillRect(rx + 32, 330, 4, 10);
  }
  text(ctx, state.compartmentUnlocked ? 'Compartment Open' : 'Locked Compartment', rx + 68, 326, 'bold 17px Georgia, serif', state.compartmentUnlocked ? '#d3f2d8' : '#ffe2a4', 'left', 'middle');
  drawWrapped(ctx, state.compartmentUnlocked
    ? (state.magnifierTaken ? 'The little compartment is empty now.' : 'The brass lock is open. A magnifying glass rests inside.')
    : 'A small brass keyhole sits below a narrow door in the shelf.', rx + 68, 350, 226, 17, 2, '12.5px Georgia, serif', '#d0bd9e');

  if (!state.compartmentUnlocked) {
    const can = hasItem(state, 'brassKey');
    addButton(ctx, view, { id: 'btn-shelf-key', action: 'useKeyOnShelf', label: can ? 'USE BRASS KEY' : 'NEEDS SMALL KEY', x: rx, y: 390, w: 310, h: 50, variant: can ? 'primary' : 'secondary', fontSize: 15, sublabel: can ? 'Unlock the little compartment' : 'Find a key in the workbench drawer', subSize: 9, disabled: !can });
    drawWrapped(ctx, 'The steel lock plate is about the size of the small brass key from the drawer.', rx, 462, 310, 19, 2, 'italic 13.5px Georgia, serif', '#cdb691');
  } else if (!state.magnifierTaken) {
    addButton(ctx, view, { id: 'btn-take-magnifier', action: 'takeMagnifier', label: 'TAKE MAGNIFIER', x: rx, y: 390, w: 310, h: 50, variant: 'primary', fontSize: 15, sublabel: 'Add to inventory', subSize: 9 });
    drawWrapped(ctx, 'A brass magnifying glass — perfect for tiny writing or hidden marks.', rx, 462, 310, 19, 2, 'italic 13.5px Georgia, serif', '#cdb691');
  } else {
    rr(ctx, rx, 390, 310, 50, 8, 'rgba(10,6,4,0.4)', 'rgba(121,200,150,0.4)', 1.5);
    text(ctx, 'MAGNIFIER POCKETED', rx + 155, 416, 'bold 13.5px "Trebuchet MS", Verdana, sans-serif', '#a9e0b8', 'center', 'middle');
    drawWrapped(ctx, 'The compartment is empty. Carry the magnifier to the painting to read what the tower hides.', rx, 462, 310, 19, 2, 'italic 13.5px Georgia, serif', '#cdb691');
  }
  addButton(ctx, view, { id: 'bookshelf-close', action: 'closePanel', label: 'CLOSE', x: rx + 198, y: 492, w: 112, h: 28, fontSize: 10.5 });
}

function drawNotePanel(ctx, state, view, t) {
  drawPanelShell(ctx, state, view, 'Clockmaker’s Note', 'Workbench page');

  const px = 330;
  const py = 166;
  const pw = 620;
  const ph = 318;
  ctx.save();
  ctx.translate(px + pw / 2, py + ph / 2);
  ctx.rotate(-0.018);
  ctx.translate(-(px + pw / 2), -(py + ph / 2));
  rr(ctx, px + 7, py + 9, pw, ph, 8, 'rgba(0,0,0,0.48)');
  rr(ctx, px, py, pw, ph, 8, lin(ctx, px, py, px + pw, py + ph, [[0, '#f7e8c4'], [0.5, '#e5d0a2'], [1, '#c5a873']]), '#6b4d2a', 2.5);
  rr(ctx, px + 8, py + 8, pw - 16, ph - 16, 5, null, 'rgba(120,85,45,0.22)', 1.5);
  ctx.strokeStyle = 'rgba(140,100,55,0.28)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(px + 44, py + 104 + i * 26);
    ctx.lineTo(px + pw - 44, py + 104 + i * 26);
    ctx.stroke();
  }
  text(ctx, 'A. HORLOGER · LAST ENTRY', px + 46, py + 42, 'bold 11px "Trebuchet MS", Verdana, sans-serif', '#8a5a24', 'left', 'middle');
  text(ctx, 'To whoever winds the works after me —', px + 46, py + 74, 'italic bold 17px Georgia, serif', '#3d2914', 'left', 'middle');

  drawWrapped(ctx, 'The great clock stopped at ten past six, and I have left its hour on the door. The little key in the workbench drawer opens the compartment where I keep my glass.', px + 46, py + 120, pw - 92, 22, 3, '15px Georgia, serif', '#3d2914');
  drawWrapped(ctx, 'Read what the tower hides in the painting. The dial safe sleeps until the door keypad wakes it; its colors follow the gears from smallest to largest, as the numbered books remember.', px + 46, py + 194, pw - 92, 22, 3, '15px Georgia, serif', '#3d2914');
  drawWrapped(ctx, 'Wind it true, and do not let the hour go unanswered.', px + 46, py + 266, pw - 160, 21, 2, 'italic bold 15px Georgia, serif', '#3d2914');
  text(ctx, '— A. Horloger', px + pw - 108, py + ph - 26, 'italic bold 17px Georgia, serif', '#6b3a20', 'right', 'middle');
  circle(ctx, px + pw - 66, py + ph - 46, 18, 'rgba(179,58,46,0.88)', '#6b1a14', 1.5);
  text(ctx, 'AH', px + pw - 66, py + ph - 45, 'bold 12px Georgia, serif', '#ffe5d0', 'center', 'middle');
  ctx.restore();

  rr(ctx, 806, 184, 104, 26, 6, 'rgba(201,150,62,0.32)', 'rgba(255,225,160,0.5)', 1.2);
  drawCheckBadge(ctx, 822, 197, 7);
  text(ctx, 'POCKETED', 878, 198, 'bold 9px "Trebuchet MS", Verdana, sans-serif', '#ffe9bd', 'center', 'middle');
  addButton(ctx, view, { id: 'btn-note-take', action: 'closePanel', label: 'FOLD & CLOSE', x: 658, y: 492, w: 292, h: 30, variant: 'secondary', fontSize: 11.5 });
}

function drawSafePanel(ctx, state, view, t) {
  drawPanelShell(ctx, state, view, 'The Dial Safe', 'Close-up');
  const bx = 342;
  const by = 180;
  const bw = 256;
  const bh = 312;
  const powered = !!state.safePowered;

  rr(ctx, bx + 6, by + 8, bw, bh, 14, 'rgba(0,0,0,0.5)');
  rr(ctx, bx, by, bw, bh, 14, lin(ctx, bx, by, bx + bw, by + bh, [[0, '#46554f'], [0.45, '#2c3a36'], [1, '#151d1b']]), '#0c1210', 3);
  rr(ctx, bx + 7, by + 7, bw - 14, bh - 14, 10, null, 'rgba(220,255,240,0.14)', 2);
  for (const [ox, oy] of [[bx + 16, by + 16], [bx + bw - 16, by + 16], [bx + 16, by + bh - 16], [bx + bw - 16, by + bh - 16]]) {
    circle(ctx, ox, oy, 4.5, lin(ctx, ox - 4, oy - 4, ox + 4, oy + 4, [[0, '#ffe9a8'], [1, '#7a5418']]), '#2f1c08', 1.2);
  }
  text(ctx, 'A. HORLOGER', bx + bw / 2, by + 30, 'bold 9px "Trebuchet MS", Verdana, sans-serif', 'rgba(220,235,225,0.5)', 'center', 'middle');

  if (!state.safeSolved) {
    const dx = 408;
    const dy = 300;
    ctx.save();
    ctx.shadowColor = powered ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    circle(ctx, dx, dy, 64, powered
      ? lin(ctx, dx - 64, dy - 64, dx + 64, dy + 64, [[0, '#ffe9a8'], [0.35, '#d9a441'], [0.7, '#946422'], [1, '#4f3210']])
      : lin(ctx, dx - 64, dy - 64, dx + 64, dy + 64, [[0, '#8c938e'], [0.35, '#5c6560'], [0.7, '#343b37'], [1, '#1b201e']]), '#2f1c08', 3);
    ctx.restore();
    circle(ctx, dx, dy, 48, lin(ctx, dx - 30, dy - 34, dx + 34, dy + 38, [[0, '#4b5552'], [0.5, '#2a3230'], [1, '#141a18']]), '#0c1210', 3);
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(210,230,220,0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(dx + Math.cos(a) * 42, dy + Math.sin(a) * 42);
      ctx.lineTo(dx + Math.cos(a) * 47, dy + Math.sin(a) * 47);
      ctx.stroke();
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.strokeStyle = powered ? (i % 6 === 0 ? '#3b2515' : 'rgba(70,45,22,0.55)') : 'rgba(80,90,86,0.5)';
      ctx.lineWidth = i % 6 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(dx + Math.cos(a) * 58, dy + Math.sin(a) * 58);
      ctx.lineTo(dx + Math.cos(a) * (i % 6 === 0 ? 50 : 53), dy + Math.sin(a) * (i % 6 === 0 ? 50 : 53));
      ctx.stroke();
    }
    if (powered) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = rad(ctx, dx, dy, 30, 90, [[0, 'rgba(255,205,110,0.22)'], [1, 'rgba(255,180,80,0)']]);
      ctx.fillRect(bx, by, bw, bh);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(dx, dy);
    if (powered) ctx.rotate(t * 0.25);
    ctx.fillStyle = powered ? '#ffd77a' : '#6e746f';
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(-4, -33);
    ctx.lineTo(4, -33);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    circle(ctx, dx, dy, 24, powered
      ? lin(ctx, dx - 16, dy - 16, dx + 16, dy + 16, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']])
      : lin(ctx, dx - 16, dy - 16, dx + 16, dy + 16, [[0, '#7c837e'], [0.5, '#5a625d'], [1, '#2d3330']]), '#3a240c', 2);
    circle(ctx, dx, dy, 7, '#3a240c');
    text(ctx, powered ? 'DIAL' : 'NO POWER', dx, dy + 84, 'bold 9px "Trebuchet MS", Verdana, sans-serif', powered ? 'rgba(220,235,225,0.55)' : '#d58c7e', 'center', 'middle');
    if (!powered) {
      ctx.save();
      ctx.strokeStyle = 'rgba(120,70,60,0.75)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(dx + 66, dy + 22);
      ctx.bezierCurveTo(dx + 104, dy + 34, dx + 94, dy + 86, bx + bw - 12, dy + 100);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < SAFE_BUTTONS.length; i++) {
      const btn = SAFE_BUTTONS[i];
      const cy = 244 + i * 68;
      const cx = 536;
      const id = 'safe-color-' + btn.id;
      const hv = powered && view.hover && view.hover.id === id;
      if (!powered) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        circle(ctx, cx, cy, 22, lin(ctx, cx - 18, cy - 18, cx + 18, cy + 18, [[0, btn.light], [0.45, btn.hex], [1, btn.dark]]), '#0c1210', 2.5);
        ctx.restore();
        text(ctx, btn.label, cx, cy + 34, 'bold 8.5px "Trebuchet MS", Verdana, sans-serif', '#7f8c85', 'center', 'middle');
        continue;
      }
      if (hv) {
        ctx.save();
        ctx.shadowColor = btn.light;
        ctx.shadowBlur = 18;
        circle(ctx, cx, cy, 25, null, '#fff0c8', 3);
        ctx.restore();
      }
      circle(ctx, cx, cy, 22, lin(ctx, cx - 18, cy - 18, cx + 18, cy + 18, [[0, btn.light], [0.45, btn.hex], [1, btn.dark]]), hv ? '#fff0c8' : '#0c1210', hv ? 3 : 2.5);
      ctx.save();
      ctx.globalAlpha = 0.5;
      ellipse(ctx, cx - 7, cy - 8, 7, 4, 'rgba(255,255,255,0.75)');
      ctx.restore();
      text(ctx, btn.label, cx, cy + 34, 'bold 8.5px "Trebuchet MS", Verdana, sans-serif', '#d7e6df', 'center', 'middle');
      addRegion(view, { id, action: 'safeColor:' + btn.id, label: 'Turn dial to ' + btn.label, cursor: 'pointer', kind: 'button', cx, cy, r: 29 });
    }
    text(ctx, 'TURN', 536, 224, 'bold 8px "Trebuchet MS", Verdana, sans-serif', powered ? 'rgba(220,235,225,0.5)' : '#6b7770', 'center', 'middle');
  } else {
    rr(ctx, bx + 22, by + 46, bw - 44, bh - 92, 12, lin(ctx, 0, by + 46, 0, by + bh - 46, [[0, '#060a09'], [0.5, '#101815'], [1, '#080c0b']]), '#c9963e', 2.5);
    ctx.save();
    roundRectPath(ctx, bx + 22, by + 46, bw - 44, bh - 92, 12);
    ctx.clip();
    ctx.fillStyle = rad(ctx, bx + bw / 2, by + bh / 2, 8, 150, [[0, 'rgba(255,214,120,0.4)'], [0.55, 'rgba(255,180,80,0.12)'], [1, 'rgba(255,160,70,0)']]);
    ctx.fillRect(bx + 22, by + 46, bw - 44, bh - 92);
    if (!state.safeCogTaken) {
      const pulse = 0.7 + 0.3 * Math.sin(t * 3);
      ctx.save();
      ctx.shadowColor = `rgba(255,214,120,${0.7 * pulse})`;
      ctx.shadowBlur = 26;
      drawMasterCog(ctx, bx + bw / 2, by + bh / 2, 62, t * 0.3, true);
      ctx.restore();
    } else {
      text(ctx, 'EMPTY', bx + bw / 2, by + bh / 2, 'bold 18px Georgia, serif', 'rgba(220,200,160,0.35)', 'center', 'middle');
    }
    ctx.restore();
    text(ctx, 'SAFE OPEN', bx + bw / 2, by + bh - 26, 'bold 10px "Trebuchet MS", Verdana, sans-serif', '#8fe0a8', 'center', 'middle');

    if (!state.safeCogTaken) {
      const id = 'safe-cog-area';
      const hv = view.hover && view.hover.id === id;
      if (hv) {
        ctx.save();
        ctx.shadowColor = 'rgba(255,220,140,0.9)';
        ctx.shadowBlur = 16;
        circle(ctx, bx + bw / 2, by + bh / 2, 74, null, 'rgba(255,240,190,0.85)', 2.5);
        ctx.restore();
      }
      addRegion(view, { id, action: 'takeCog', label: 'Take Master Cog', cursor: 'pointer', kind: 'button', cx: bx + bw / 2, cy: by + bh / 2, r: 78 });
    }
  }

  // right column
  const rx = 636;
  overline(ctx, powered ? 'SAFE DIAL' : 'SAFE DIAL · NO POWER', rx, 188);
  rr(ctx, rx, 202, 336, 56, 8, 'rgba(10,6,4,0.5)', 'rgba(201,150,62,0.35)', 1.5);
  rr(ctx, rx, 202, 5, 56, 2, '#c9963e');
  drawWrapped(ctx, '“As the gears grow, so turn the dial.”', rx + 22, 236, 298, 20, 2, 'italic 16px Georgia, serif', '#f0ddb8');

  if (!powered) {
    text(ctx, 'DIAL OFFLINE', rx, 296, 'bold 10px "Trebuchet MS", Verdana, sans-serif', '#d58c7e', 'left', 'middle');
    rr(ctx, rx, 308, 336, 106, 10, lin(ctx, 0, 308, 0, 414, [[0, '#2c1c16'], [1, '#1a100c']]), 'rgba(213,140,126,0.45)', 2);
    rr(ctx, rx + 4, 312, 328, 98, 8, null, 'rgba(255,190,170,0.08)', 1);
    text(ctx, 'THE DIAL IS DEAD', rx + 18, 338, 'bold 14px Georgia, serif', '#e8b1a2', 'left', 'middle');
    drawWrapped(ctx, 'The color wheels will not turn. A power cable runs from the back of the safe to the door keypad.', rx + 18, 362, 300, 18, 3, '13px Georgia, serif', '#cdb8a3');
    drawWrapped(ctx, 'Enter the correct four-digit code at the keypad to wake the safe dial.', rx, 438, 336, 20, 2, 'italic 14px Georgia, serif', '#d9a441');
    rr(ctx, rx, 484, 336, 44, 8, 'rgba(10,6,4,0.35)', 'rgba(201,150,62,0.28)', 1.5);
    text(ctx, 'WAIT FOR KEYPAD POWER', rx + 168, 507, 'bold 12px "Trebuchet MS", Verdana, sans-serif', '#b9a179', 'center', 'middle');
    return;
  }

  text(ctx, 'COLOR ORDER', rx, 288, 'bold 10px "Trebuchet MS", Verdana, sans-serif', '#d9a441', 'left', 'middle');
  for (let i = 0; i < 3; i++) {
    const sx = rx + i * 106;
    const sy = 300;
    const sw = 96;
    const sh = 52;
    const cid = state.safeInput[i];
    const btn = SAFE_BUTTONS.find((b) => b.id === cid);
    rr(ctx, sx, sy, sw, sh, 8, lin(ctx, 0, sy, 0, sy + sh, [[0, '#2b1c13'], [1, '#180f0a']]), btn ? btn.hex : 'rgba(201,150,62,0.3)', btn ? 2.5 : 1.5);
    if (btn) {
      circle(ctx, sx + 26, sy + 26, 14, lin(ctx, sx + 12, sy + 12, sx + 40, sy + 40, [[0, btn.light], [0.5, btn.hex], [1, btn.dark]]), '#0c1210', 1.5);
      text(ctx, btn.label, sx + 46, sy + 27, 'bold 8.5px "Trebuchet MS", Verdana, sans-serif', '#f0e2c6', 'left', 'middle');
    } else {
      text(ctx, '?', sx + sw / 2, sy + 27, 'bold 22px Georgia, serif', 'rgba(201,170,120,0.5)', 'center', 'middle');
    }
  }

  drawWrapped(ctx, 'Three gears on the workbench are stamped I, II, III from smallest to largest. Numbered books on the shelf wear the same colors.', rx, 388, 336, 20, 3, '14px Georgia, serif', '#cdb691');

  if (state.safeSolved && !state.safeCogTaken) {
    addButton(ctx, view, { id: 'btn-take-cog', action: 'takeCog', label: 'TAKE MASTER COG', x: rx + 124, y: 450, w: 212, h: 44, variant: 'primary', fontSize: 14.5, sublabel: 'Add to inventory', subSize: 9 });
    addButton(ctx, view, { id: 'safe-close', action: 'closePanel', label: 'CLOSE', x: rx, y: 455, w: 112, h: 34, fontSize: 11 });
  } else if (state.safeSolved && state.safeCogTaken) {
    rr(ctx, rx + 124, 450, 212, 44, 8, 'rgba(10,6,4,0.4)', 'rgba(121,200,150,0.4)', 1.5);
    text(ctx, 'MASTER COG TAKEN', rx + 230, 473, 'bold 12.5px "Trebuchet MS", Verdana, sans-serif', '#a9e0b8', 'center', 'middle');
    addButton(ctx, view, { id: 'safe-close', action: 'closePanel', label: 'CLOSE', x: rx, y: 455, w: 112, h: 34, fontSize: 11 });
  } else {
    addButton(ctx, view, { id: 'safe-reset', action: 'safeReset', label: 'RESET', x: rx, y: 450, w: 112, h: 44, fontSize: 12, disabled: state.safeInput.length === 0 });
    rr(ctx, rx + 124, 450, 212, 44, 8, 'rgba(10,6,4,0.35)', 'rgba(201,150,62,0.28)', 1.5);
    text(ctx, 'SET 3 COLORS', rx + 230, 473, 'bold 12px "Trebuchet MS", Verdana, sans-serif', '#b9a179', 'center', 'middle');
  }
  text(ctx, 'The dial resets on a wrong order.', rx, 508, 'italic 12px Georgia, serif', '#a8946f', 'left', 'middle');
}

function drawKeypadPanel(ctx, state, view, t) {
  drawPanelShell(ctx, state, view, 'Door Keypad', 'Close-up');

  // device
  const dx = 336;
  const dy = 162;
  const dw = 260;
  const dh = 350;
  rr(ctx, dx + 6, dy + 8, dw, dh, 16, 'rgba(0,0,0,0.5)');
  rr(ctx, dx, dy, dw, dh, 16, lin(ctx, dx, dy, dx + dw, dy + dh, [[0, '#5d6966'], [0.4, '#3a4441'], [1, '#1c2321']]), '#0c1110', 3);
  rr(ctx, dx + 8, dy + 8, dw - 16, dh - 16, 11, null, 'rgba(225,245,240,0.14)', 2);
  for (const [ox, oy] of [[dx + 16, dy + 16], [dx + dw - 16, dy + 16], [dx + 16, dy + dh - 16], [dx + dw - 16, dy + dh - 16]]) {
    circle(ctx, ox, oy, 4, lin(ctx, ox - 3, oy - 3, ox + 3, oy + 3, [[0, '#ffe9a8'], [1, '#7a5418']]), '#2f1c08', 1.1);
  }

  // screen
  rr(ctx, dx + 22, dy + 22, 216, 62, 8, lin(ctx, 0, dy + 22, 0, dy + 84, [[0, '#08150e'], [0.5, '#0c1f14'], [1, '#06100b']]), '#0a0f0c', 3);
  rr(ctx, dx + 26, dy + 26, 208, 54, 5, null, 'rgba(90,200,130,0.2)', 1);
  const shown = state.doorCode ? '6243' : state.keypadInput;
  const activeSlot = state.doorCode ? -1 : Math.min(shown.length, 3);
  for (let i = 0; i < 4; i++) {
    const bx = dx + 36 + i * 48;
    const active = i === activeSlot && !state.doorCode;
    rr(ctx, bx, dy + 34, 38, 40, 6, active ? 'rgba(90,215,135,0.2)' : 'rgba(60,170,100,0.12)', active ? 'rgba(140,255,180,0.75)' : 'rgba(90,200,130,0.25)', active ? 1.8 : 1);
    if (active) {
      ctx.fillStyle = 'rgba(166,255,194,0.65)';
      ctx.fillRect(bx + 15, dy + 66, 8, 2);
    }
    const ch = shown[i] || '';
    if (ch) {
      ctx.save();
      ctx.shadowColor = state.doorCode ? 'rgba(120,255,160,0.9)' : 'rgba(130,255,180,0.7)';
      ctx.shadowBlur = 10;
      text(ctx, ch, bx + 19, dy + 55, 'bold 27px "Courier New", monospace', state.doorCode ? '#8dffb8' : '#a6ffc2', 'center', 'middle');
      ctx.restore();
    }
  }
  const statusTxt = state.doorCode ? '● CODE ACCEPTED' : (state.keypadInput.length === 4 ? 'PRESS OK TO CONFIRM' : 'ENTER 4 DIGITS');
  text(ctx, statusTxt, dx + dw / 2, dy + 102, 'bold 9px "Trebuchet MS", Verdana, sans-serif', state.doorCode ? '#8fe0a8' : '#9fbfae', 'center', 'middle');

  // key grid
  const keys = [
    { k: '1', action: 'keypadDigit:1' }, { k: '2', action: 'keypadDigit:2' }, { k: '3', action: 'keypadDigit:3' },
    { k: '4', action: 'keypadDigit:4' }, { k: '5', action: 'keypadDigit:5' }, { k: '6', action: 'keypadDigit:6' },
    { k: '7', action: 'keypadDigit:7' }, { k: '8', action: 'keypadDigit:8' }, { k: '9', action: 'keypadDigit:9' },
    { k: 'C', action: 'keypadClear', variant: 'cancel', fontSize: 14 }, { k: '0', action: 'keypadDigit:0' }, { k: 'OK', action: 'keypadEnter', variant: 'success', fontSize: 13 },
  ];
  const gx = dx + 36;
  const gy = dy + 114;
  const kw = 54;
  const kh = 40;
  const gapX = 10;
  const gapY = 10;
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const col = i % 3;
    const row = Math.floor(i / 3);
    addButton(ctx, view, {
      id: 'keypad-key-' + key.action,
      action: key.action,
      label: key.k,
      x: gx + col * (kw + gapX),
      y: gy + row * (kh + gapY),
      w: kw,
      h: kh,
      radius: 7,
      variant: key.variant || 'key',
      fontSize: key.fontSize || 18,
      disabled: state.doorCode,
    });
  }

  // right column
  const rx = 636;
  const clockSeen = !!state.seenClock;
  const paintingRead = !!state.paintingInscriptionRead;
  overline(ctx, 'SECOND LOCK · CODE CLUES', rx, 188);

  const cards = [
    { label: 'WALL CLOCK', digits: clockSeen ? '6 · 2' : '? · ?', sub: clockSeen ? 'hour hand, then minute' : 'inspect the wall clock', ok: clockSeen },
    { label: 'PAINTING', digits: paintingRead ? '4 · 3' : '? · ?', sub: paintingRead ? 'tiny inscription read' : 'inscription too small', ok: paintingRead },
  ];
  for (let i = 0; i < 2; i++) {
    const c = cards[i];
    const cxx = rx + i * 174;
    const cy = 200;
    const cw = 162;
    const ch = 82;
    rr(ctx, cxx, cy + 3, cw, ch, 10, 'rgba(0,0,0,0.4)');
    rr(ctx, cxx, cy, cw, ch, 10, lin(ctx, 0, cy, 0, cy + ch, [[0, '#3b281a'], [0.5, '#2a1b12'], [1, '#1a100b']]), c.ok ? '#d9a441' : 'rgba(201,150,62,0.35)', c.ok ? 2.2 : 1.5);
    rr(ctx, cxx + 4, cy + 4, cw - 8, ch - 8, 7, null, c.ok ? 'rgba(255,225,160,0.14)' : 'rgba(255,220,160,0.06)', 1);
    text(ctx, c.label, cxx + 12, cy + 17, 'bold 9px "Trebuchet MS", Verdana, sans-serif', c.ok ? '#d9a441' : '#9c845f', 'left', 'middle');
    text(ctx, c.digits, cxx + cw / 2, cy + 44, 'bold 28px Georgia, serif', c.ok ? '#ffe9b0' : 'rgba(220,195,150,0.5)', 'center', 'middle');
    text(ctx, c.sub, cxx + cw / 2, cy + 67, 'italic 10.5px Georgia, serif', c.ok ? '#c9b28a' : '#d59b7e', 'center', 'middle');
    if (i === 1 && paintingRead) {
      drawMagnifier(ctx, cxx + cw - 18, cy + 16, 0.36, 0.15);
    } else if (c.ok) {
      drawCheckBadge(ctx, cxx + cw - 16, cy + 16, 7);
    }
  }

  const rows = [
    { k: 'K', label: 'Deadbolt', on: state.doorKey, onText: 'UNLOCKED', offText: 'LOCKED' },
    { k: '#', label: 'Keypad', on: state.doorCode, onText: 'ACCEPTED', offText: '4 DIGITS NEEDED' },
    { k: 'G', label: 'Gear socket', on: state.doorCog, onText: 'FITTED', offText: 'EMPTY' },
  ];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const ry = 292 + i * 31;
    rr(ctx, rx, ry, 336, 27, 7, 'rgba(8,5,3,0.45)', row.on ? 'rgba(121,200,150,0.4)' : 'rgba(201,150,62,0.22)', 1.5);
    circle(ctx, rx + 18, ry + 13.5, 8, row.on ? '#2f8a58' : '#5a2a20', '#1a0f09', 1.5);
    text(ctx, row.k, rx + 18, ry + 14, 'bold 7px Verdana, sans-serif', row.on ? '#eafff0' : '#e0b9a0', 'center', 'middle');
    text(ctx, row.label, rx + 36, ry + 14, 'bold 11.5px "Trebuchet MS", Verdana, sans-serif', '#ecdcc0', 'left', 'middle');
    text(ctx, row.on ? row.onText : row.offText, rx + 322, ry + 14, 'bold 9px "Trebuchet MS", Verdana, sans-serif', row.on ? '#8fe0a8' : '#b0906a', 'right', 'middle');
  }

  drawWrapped(ctx, 'The wall clock gives the first two digits of the door code. Read hour, then minute. The painting gives the last two.', rx, 394, 336, 17, 2, '13px Georgia, serif', '#cdb691');

  if (allLocksOpen(state)) {
    addButton(ctx, view, { id: 'btn-open-door', action: 'openDoor', label: 'OPEN THE DOOR', x: rx, y: 436, w: 336, h: 48, variant: 'primary', fontSize: 16, sublabel: 'All three locks are open', subSize: 9.5 });
  } else {
    addButton(ctx, view, { id: 'btn-open-door', action: 'openDoor', label: 'OPEN THE DOOR', x: rx, y: 436, w: 336, h: 48, variant: 'primary', fontSize: 16, sublabel: 'Satisfy all three locks first', subSize: 9.5, disabled: true });
  }
  text(ctx, 'Type digits on your keyboard · Enter confirms', rx + 168, 506, 'italic 12px Georgia, serif', '#b9a583', 'center', 'middle');
  void t;
}

function drawDoorPanel(ctx, state, view, t) {
  drawPanelShell(ctx, state, view, 'The Workshop Door', 'Three locks');
  const cxLeft = 322;
  const cw = 636;

  const cards = [
    {
      title: 'Brass Deadbolt',
      icon: 'key',
      done: state.doorKey,
      desc: state.doorKey
        ? 'The deadbolt has slid back. Your brass key still turns in the lock.'
        : 'A brass deadbolt guards the door. Its keyhole sits just below the handle.',
      doneLabel: '✓ DEADBOLT OPEN',
      canAct: hasItem(state, 'brassKey'),
      actLabel: hasItem(state, 'brassKey') ? 'USE BRASS KEY' : 'NEEDS SMALL KEY',
      action: 'useKey',
    },
    {
      title: 'Four-Digit Keypad',
      icon: 'keypad',
      done: state.doorCode,
      desc: state.doorCode
        ? 'The keypad glows green. The second bolt is back, and its cable has woken the safe dial.'
        : 'A four-digit keypad guards the second bolt. Two clocks keep its code, and it powers the safe dial.',
      doneLabel: '✓ CODE ACCEPTED',
      canAct: !state.doorCode,
      actLabel: 'OPEN KEYPAD',
      action: 'openKeypadFromDoor',
      keepDisabled: true,
    },
    {
      title: 'Master Gear Socket',
      icon: 'gear',
      done: state.doorCog,
      desc: state.doorCog
        ? 'The master cog sits in the socket, its pin aligned with the stopped-hour notch.'
        : 'A toothed socket waits beside the latch. The heavy cog must be aligned, not merely fitted.',
      doneLabel: '✓ COG ALIGNED',
      canAct: hasItem(state, 'masterCog'),
      actLabel: hasItem(state, 'masterCog') ? 'ALIGN MASTER COG' : 'NEEDS MASTER COG',
      action: 'useCog',
    },
  ];

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const y = 154 + i * 102;
    const h = 92;
    rr(ctx, cxLeft, y + 3, cw, h, 12, 'rgba(0,0,0,0.4)');
    rr(ctx, cxLeft, y, cw, h, 12, lin(ctx, 0, y, 0, y + h, [[0, '#30200f'], [0.5, '#24160d'], [1, '#1a100b']]), card.done ? '#6dbb83' : 'rgba(201,150,62,0.45)', 2.5);
    rr(ctx, cxLeft + 4, y + 4, cw - 8, h - 8, 9, null, card.done ? 'rgba(130,220,160,0.12)' : 'rgba(255,220,160,0.1)', 1);

    const ix = cxLeft + 52;
    const iy = y + h / 2;
    circle(ctx, ix, iy, 30, lin(ctx, ix - 30, iy - 30, ix + 30, iy + 30, [[0, '#4a3320'], [1, '#22150d']]), card.done ? '#79c896' : '#c9963e', 2);
    if (card.icon === 'key') {
      drawBrassKey(ctx, ix - 8, iy + 2, 1.1, -0.35);
    } else if (card.icon === 'keypad') {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          circle(ctx, ix - 13 + c * 13, iy - 13 + r * 13, 3.4, card.done ? '#8fe0a8' : '#e2c48a', '#2a180c', 0.8);
        }
      }
    } else {
      drawGear(ctx, ix, iy, 17, 10, t * 0.3, card.done
        ? { light: '#a8f0c0', mid: '#3da86e', dark: '#1d5a38' }
        : { light: '#ffe9a8', mid: '#d9a441', dark: '#7a5418' }, { depth: 4, hole: 4, spokes: 4 });
    }

    text(ctx, card.title, cxLeft + 96, y + 34, 'bold 19px Georgia, serif', card.done ? '#d3f2d8' : '#ffe2a4', 'left', 'alphabetic');
    drawWrapped(ctx, card.desc, cxLeft + 96, y + 58, 340, 18, 2, '13.5px Georgia, serif', '#d0bd9e');

    const bx = 762;
    const bw = 176;
    if (card.done) {
      drawPill(ctx, bx, iy - 18, bw, 36, card.doneLabel);
    } else {
      const actionable = card.canAct;
      addButton(ctx, view, {
        id: 'door-lock-' + card.action,
        action: card.action,
        label: card.actLabel,
        x: bx,
        y: iy - 20,
        w: bw,
        h: 40,
        variant: actionable ? (card.action === 'openKeypadFromDoor' ? 'secondary' : 'primary') : 'secondary',
        fontSize: 11.5,
        disabled: !actionable,
      });
    }
  }

  // lock chips + open door button
  const chipLabels = [
    { k: 'K', on: state.doorKey },
    { k: '#', on: state.doorCode },
    { k: 'G', on: state.doorCog },
  ];
  for (let i = 0; i < chipLabels.length; i++) {
    const chip = chipLabels[i];
    const cx = 346 + i * 48;
    const cy = 490;
    circle(ctx, cx, cy, 18, chip.on ? '#2f8a58' : '#4a2420', chip.on ? '#a8e6bc' : '#b98a6a', 2);
    text(ctx, chip.k, cx, cy + 1, 'bold 13px Verdana, sans-serif', chip.on ? '#eafff0' : '#e8c0a8', 'center', 'middle');
  }

  if (allLocksOpen(state)) {
    addButton(ctx, view, { id: 'btn-door-open', action: 'openDoor', label: 'OPEN THE DOOR', x: 490, y: 466, w: 300, h: 50, variant: 'primary', fontSize: 18, sublabel: 'All three locks are open', subSize: 9.5 });
  } else {
    const remaining = [state.doorKey, state.doorCode, state.doorCog].filter((v) => !v).length;
    addButton(ctx, view, { id: 'btn-door-open', action: 'openDoor', label: 'OPEN THE DOOR', x: 490, y: 466, w: 300, h: 50, variant: 'primary', fontSize: 18, sublabel: `${remaining} lock${remaining === 1 ? '' : 's'} still holding the door`, subSize: 9.5, disabled: true });
  }
}

function drawAlignmentPanel(ctx, state, view, t) {
  drawPanelShell(ctx, state, view, 'Master Gear Alignment', 'Close-up');
  const solved = !!state.doorCog;
  const cx = 482;
  const cy = 326;
  const R = 100;
  const ang = (idx) => -Math.PI / 2 + idx * (Math.PI / 6);
  const targetA = ang(ALIGN_TARGET);
  const markerA = ang(state.alignIndex);

  // fixed brass door plate
  circle(ctx, cx + 6, cy + 8, R + 50, 'rgba(0,0,0,0.5)');
  circle(ctx, cx, cy, R + 46, lin(ctx, cx - 150, cy - 150, cx + 150, cy + 150, [[0, '#5c4a36'], [0.35, '#3a2c20'], [0.7, '#241a12'], [1, '#14100d']]), '#c9963e', 3.5);
  circle(ctx, cx, cy, R + 36, lin(ctx, cx - 120, cy - 120, cx + 120, cy + 120, [[0, '#2d241b'], [1, '#120d0a']]), '#7a5a2a', 2.5);
  circle(ctx, cx, cy, R + 20, lin(ctx, cx - 110, cy - 110, cx + 110, cy + 110, [[0, '#1c1510'], [1, '#0a0706']]), 'rgba(201,150,62,0.35)', 2);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + Math.PI / 8;
    const ox = cx + Math.cos(a) * (R + 39);
    const oy = cy + Math.sin(a) * (R + 39);
    circle(ctx, ox, oy, 4.5, lin(ctx, ox - 4, oy - 4, ox + 4, oy + 4, [[0, '#ffe9a8'], [1, '#7a5418']]), '#2f1c08', 1.2);
  }

  // 12 hour tick marks on the fixed ring
  for (let i = 0; i < 12; i++) {
    const a = ang(i);
    const major = i % 3 === 0;
    ctx.strokeStyle = i === ALIGN_TARGET ? '#ffe6a0' : (major ? 'rgba(232,196,130,0.75)' : 'rgba(200,164,104,0.4)');
    ctx.lineWidth = i === ALIGN_TARGET ? 3 : (major ? 2.5 : 1.3);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22));
    ctx.lineTo(cx + Math.cos(a) * (R + (major ? 33 : 29)), cy + Math.sin(a) * (R + (major ? 33 : 29)));
    ctx.stroke();
  }

  // notch cut for the stopped hour
  const notchPts = [
    [cx + Math.cos(targetA) * (R + 12), cy + Math.sin(targetA) * (R + 12)],
    [cx + Math.cos(targetA - 0.095) * (R + 44), cy + Math.sin(targetA - 0.095) * (R + 44)],
    [cx + Math.cos(targetA + 0.095) * (R + 44), cy + Math.sin(targetA + 0.095) * (R + 44)],
  ];
  ctx.save();
  ctx.fillStyle = solved ? '#2e6d46' : '#150e09';
  ctx.strokeStyle = solved ? '#a8ffc8' : '#ffe2a0';
  ctx.lineWidth = 3;
  ctx.shadowColor = solved ? 'rgba(120,255,170,0.7)' : 'rgba(255,210,120,0.4)';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(notchPts[0][0], notchPts[0][1]);
  ctx.lineTo(notchPts[1][0], notchPts[1][1]);
  ctx.lineTo(notchPts[2][0], notchPts[2][1]);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  const ntx = cx + Math.cos(targetA) * (R + 58);
  const nty = cy + Math.sin(targetA) * (R + 58);
  ctx.save();
  ctx.translate(ntx, nty);
  ctx.rotate(targetA - Math.PI / 2);
  ctx.fillStyle = solved ? '#a8ffc8' : '#ffe2a0';
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.lineTo(-7, -6);
  ctx.lineTo(7, -6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // rotatable master cog
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(markerA + Math.PI / 2);
  ctx.translate(-cx, -cy);
  ctx.shadowColor = solved ? 'rgba(150,255,180,0.5)' : 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  drawGear(ctx, cx, cy, R, 18, 0, solved
    ? { light: '#c8f7d6', mid: '#69c98f', dark: '#256b43' }
    : { light: '#ffe9a8', mid: '#d9a441', dark: '#7a5418' }, { depth: 15, hole: 26, spokes: 6 });
  ctx.restore();
  circle(ctx, cx, cy, 27, lin(ctx, cx - 20, cy - 20, cx + 20, cy + 20, [[0, '#ffe9a8'], [0.5, '#b98024'], [1, '#4f3210']]), '#2f1c08', 2.5);
  circle(ctx, cx, cy, 10, '#2a180c');

  // bright drive pin on the cog
  const mx = cx + Math.cos(markerA) * 72;
  const my = cy + Math.sin(markerA) * 72;
  ctx.save();
  ctx.strokeStyle = solved ? '#c8ffd8' : '#fff0bf';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.shadowColor = solved ? 'rgba(150,255,180,0.9)' : 'rgba(255,220,130,0.8)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(markerA) * 35, cy + Math.sin(markerA) * 35);
  ctx.lineTo(mx, my);
  ctx.stroke();
  ctx.restore();
  const tipX = cx + Math.cos(markerA) * 90;
  const tipY = cy + Math.sin(markerA) * 90;
  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(markerA + Math.PI / 2);
  ctx.fillStyle = solved ? '#c8ffd8' : '#fff0bf';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(-6.5, -4);
  ctx.lineTo(6.5, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  circle(ctx, mx, my, 12, lin(ctx, mx - 10, my - 10, mx + 10, my + 10, [[0, solved ? '#d8ffe4' : '#fff5d0'], [0.5, solved ? '#69c98f' : '#e2b14e'], [1, solved ? '#256b43' : '#7a5418']]), '#2f1c08', 2);
  circle(ctx, mx - 3, my - 3, 3, 'rgba(255,255,255,0.75)');

  if (solved) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(150,255,190,0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 28 + 4 * Math.sin(t * 2.5), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else {
    const hv = view.hover && view.hover.id === 'align-gear';
    if (hv) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,220,140,0.9)';
      ctx.shadowBlur = 20;
      circle(ctx, cx, cy, R + 6, null, 'rgba(255,240,190,0.9)', 3);
      ctx.restore();
    }
    addRegion(view, { id: 'align-gear', action: 'alignStep:1', label: 'Turn the Master Cog', cursor: 'pointer', kind: 'button', cx, cy, r: R + 8 });
  }
  text(ctx, 'STOPPED-HOUR NOTCH', cx, 500, 'bold 9px "Trebuchet MS", Verdana, sans-serif', solved ? '#a8ffc8' : '#d9a441', 'center', 'middle');

  // right column
  const rx = 660;
  overline(ctx, 'DRIVE PIN', rx, 190);
  rr(ctx, rx, 204, 304, 92, 12, lin(ctx, 0, 204, 0, 296, [[0, '#3b281a'], [0.5, '#2a1b12'], [1, '#1a100b']]), solved ? '#79c896' : '#c9963e', 2.2);
  rr(ctx, rx + 4, 208, 296, 84, 9, null, solved ? 'rgba(130,220,160,0.14)' : 'rgba(255,220,160,0.12)', 1);
  text(ctx, 'CURRENT HOUR', rx + 152, 224, 'bold 10px "Trebuchet MS", Verdana, sans-serif', '#d9a441', 'center', 'middle');
  const hourVal = state.alignIndex === 0 ? '12' : String(state.alignIndex);
  text(ctx, hourVal, rx + 152, 260, 'bold 38px Georgia, serif', solved ? '#c8f2d2' : '#ffe9b0', 'center', 'middle');
  text(ctx, solved ? 'pin seated in the notch' : 'turn the cog to the notch', rx + 152, 283, 'italic 12px Georgia, serif', '#bda582', 'center', 'middle');

  drawWrapped(ctx, 'Turn the gear until the bright drive pin meets the notch cut for the hour the great clock stopped.', rx, 326, 304, 21, 3, '15.5px Georgia, serif', '#ecdcc0');
  drawWrapped(ctx, 'The wall clock keeps that hour. The minute hand does not matter here.', rx, 388, 304, 19, 2, 'italic 13px Georgia, serif', '#cdb691');

  if (solved) {
    drawPill(ctx, rx, 428, 304, 42, 'GEAR ALIGNED · SOCKET OPEN');
    text(ctx, 'The pin sits at the stopped hour. Close this view to open the door.', rx, 518, 'italic 12.5px Georgia, serif', '#bca57e', 'left', 'middle');
  } else {
    addButton(ctx, view, { id: 'align-left', action: 'alignStep:-1', label: '◀ TURN', x: rx, y: 430, w: 145, h: 44, fontSize: 13.5, variant: 'secondary' });
    addButton(ctx, view, { id: 'align-right', action: 'alignStep:1', label: 'TURN ▶', x: rx + 159, y: 430, w: 145, h: 44, fontSize: 13.5, variant: 'primary' });
    text(ctx, 'Click the cog, or use ← / → on your keyboard.', rx, 518, 'italic 12.5px Georgia, serif', '#bca57e', 'left', 'middle');
  }
  addButton(ctx, view, { id: 'align-close', action: 'closePanel', label: 'CLOSE', x: rx + 192, y: 478, w: 112, h: 30, fontSize: 10.5 });
}

function drawPanel(ctx, state, view, t) {
  const p = state.panel;
  if (p === 'clock') drawClockPanel(ctx, state, view, t);
  else if (p === 'painting') drawPaintingPanel(ctx, state, view, t);
  else if (p === 'drawer') drawDrawerPanel(ctx, state, view, t);
  else if (p === 'bookshelf') drawBookshelfPanel(ctx, state, view, t);
  else if (p === 'note') drawNotePanel(ctx, state, view, t);
  else if (p === 'safe') drawSafePanel(ctx, state, view, t);
  else if (p === 'keypad') drawKeypadPanel(ctx, state, view, t);
  else if (p === 'alignment') drawAlignmentPanel(ctx, state, view, t);
  else if (p === 'door') drawDoorPanel(ctx, state, view, t);
}

function drawOrnamentGear(ctx, x, y, r, rot, alpha = 0.7) {
  ctx.save();
  ctx.globalAlpha = alpha;
  drawGear(ctx, x, y, r, 10, rot, { light: '#ffe9a8', mid: '#c9963e', dark: '#5b3a10' }, { depth: r * 0.24, hole: r * 0.26, spokes: 4 });
  ctx.restore();
}

function drawTitleOverlay(ctx, state, view, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,5,4,0.62)';
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = rad(ctx, 640, 330, 140, 760, [[0, 'rgba(255,185,95,0.14)'], [0.5, 'rgba(255,160,80,0.05)'], [1, 'rgba(0,0,0,0.55)']]);
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.restore();

  const cx = 282;
  const cy = 98;
  const cw = 716;
  const ch = 486;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  rr(ctx, cx, cy, cw, ch, 20, '#1a110c');
  ctx.restore();
  rr(ctx, cx, cy, cw, ch, 20, lin(ctx, 0, cy, 0, cy + ch, [[0, 'rgba(40,26,17,0.97)'], [0.5, 'rgba(27,17,11,0.98)'], [1, 'rgba(15,9,6,0.98)']]), '#c9963e', 3);
  rr(ctx, cx + 7, cy + 7, cw - 14, ch - 14, 14, null, 'rgba(255,220,160,0.2)', 1.5);
  rr(ctx, cx + 14, cy + 14, cw - 28, ch - 28, 10, null, 'rgba(255,220,160,0.08)', 1);

  drawOrnamentGear(ctx, cx + 46, cy + 46, 19, t * 0.25, 0.6);
  drawOrnamentGear(ctx, cx + cw - 46, cy + 46, 16, -t * 0.3 + 0.4, 0.55);
  drawOrnamentGear(ctx, cx + 44, cy + ch - 44, 14, -t * 0.2 + 0.9, 0.45);
  drawOrnamentGear(ctx, cx + cw - 44, cy + ch - 44, 17, t * 0.22 + 0.2, 0.5);

  text(ctx, 'A CLOCKWORK ESCAPE ROOM', 640, 158, 'bold 12px "Trebuchet MS", Verdana, sans-serif', '#d9a441', 'center', 'middle');

  ctx.save();
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = lin(ctx, 0, 174, 0, 230, [[0, '#fff6d8'], [0.45, '#ffd77a'], [1, '#b97824']]);
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillText('The Clockmaker\'s', 640, 222);
  ctx.restore();

  ctx.save();
  ctx.font = 'italic bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = lin(ctx, 0, 244, 0, 302, [[0, '#fff6d8'], [0.45, '#ffd77a'], [1, '#c2862c']]);
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillText('Last Hour', 640, 292);
  ctx.restore();

  // divider
  ctx.strokeStyle = 'rgba(201,150,62,0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(402, 320);
  ctx.lineTo(620, 320);
  ctx.moveTo(660, 320);
  ctx.lineTo(878, 320);
  ctx.stroke();
  ctx.save();
  ctx.translate(640, 320);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-5, -5, 10, 10);
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(-2, -2, 4, 4);
  ctx.restore();

  text(ctx, 'The workshop door is locked three ways, and the great clock has stopped.', 640, 356, 'italic 17px Georgia, serif', '#e6d4b4', 'center', 'middle');
  text(ctx, 'Search carefully — the clues are hiding in plain sight.', 640, 382, '15px Georgia, serif', '#c9b18a', 'center', 'middle');

  text(ctx, 'Click to inspect  ·  Type digits on the keypad  ·  H for a hint', 640, 424, 'bold 12px "Trebuchet MS", Verdana, sans-serif', '#b9a583', 'center', 'middle');

  addButton(ctx, view, { id: 'btn-start', action: 'start', label: 'START THE HOUR', sublabel: 'or press Enter', x: 486, y: 450, w: 308, h: 60, variant: 'primary', fontSize: 21, subSize: 10, radius: 10, kind: 'overlay' });

  text(ctx, 'Mouse & keyboard  ·  No downloads  ·  Plays offline', 640, 550, '11px "Trebuchet MS", Verdana, sans-serif', '#8f7a5f', 'center', 'middle');
}

function drawWinOverlay(ctx, state, view, t) {
  ctx.save();
  ctx.fillStyle = lin(ctx, 0, 0, 980, 0, [[0, 'rgba(7,4,3,0.92)'], [0.62, 'rgba(7,4,3,0.72)'], [1, 'rgba(7,4,3,0.08)']]);
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = rad(ctx, 1160, 350, 60, 420, [[0, 'rgba(255,200,120,0.16)'], [1, 'rgba(255,180,100,0)']]);
  ctx.fillRect(700, 0, 580, SCENE_H);
  ctx.restore();

  const cx = 92;
  const cy = 108;
  const cw = 640;
  const ch = 492;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  rr(ctx, cx, cy, cw, ch, 18, '#1a110c');
  ctx.restore();
  rr(ctx, cx, cy, cw, ch, 18, lin(ctx, 0, cy, 0, cy + ch, [[0, 'rgba(40,26,17,0.97)'], [0.5, 'rgba(27,17,11,0.98)'], [1, 'rgba(15,9,6,0.98)']]), '#c9963e', 3);
  rr(ctx, cx + 7, cy + 7, cw - 14, ch - 14, 12, null, 'rgba(255,220,160,0.2)', 1.5);
  rr(ctx, cx + 13, cy + 13, cw - 26, ch - 26, 9, null, 'rgba(255,220,160,0.08)', 1);

  drawOrnamentGear(ctx, cx + 38, cy + 38, 16, t * 0.25, 0.6);
  drawOrnamentGear(ctx, cx + cw - 38, cy + 38, 14, -t * 0.3 + 0.3, 0.55);
  drawOrnamentGear(ctx, cx + 38, cy + ch - 38, 13, -t * 0.22, 0.45);
  drawOrnamentGear(ctx, cx + cw - 38, cy + ch - 38, 15, t * 0.2 + 0.5, 0.5);

  const mid = cx + cw / 2;
  text(ctx, 'THE DOOR SWINGS OPEN', mid, 150, 'bold 11.5px "Trebuchet MS", Verdana, sans-serif', '#d9a441', 'center', 'middle');

  ctx.save();
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = lin(ctx, 0, 176, 0, 234, [[0, '#fff6d8'], [0.45, '#ffd77a'], [1, '#b97824']]);
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillText('You Escaped!', mid, 224);
  ctx.restore();

  text(ctx, 'The Clockmaker\'s Last Hour', mid, 262, 'italic 21px Georgia, serif', '#e6d4b4', 'center', 'middle');

  ctx.strokeStyle = 'rgba(201,150,62,0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(mid - 190, 286);
  ctx.lineTo(mid - 12, 286);
  ctx.moveTo(mid + 12, 286);
  ctx.lineTo(mid + 190, 286);
  ctx.stroke();
  ctx.save();
  ctx.translate(mid, 286);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-4.5, -4.5, 9, 9);
  ctx.restore();

  const stats = [
    { label: 'TIME', value: formatTime(state.winElapsedMs) },
    { label: 'MOVES', value: String(state.winMoves) },
    { label: 'HINTS', value: String(state.hintsUsed || 0) },
  ];
  for (let i = 0; i < stats.length; i++) {
    const sx = mid - 255 + i * 173;
    const sy = 304;
    const sw = 164;
    const sh = 94;
    rr(ctx, sx, sy + 3, sw, sh, 12, 'rgba(0,0,0,0.4)');
    rr(ctx, sx, sy, sw, sh, 12, lin(ctx, 0, sy, 0, sy + sh, [[0, '#3b281a'], [0.5, '#2a1b12'], [1, '#1a100b']]), '#c9963e', 2);
    rr(ctx, sx + 4, sy + 4, sw - 8, sh - 8, 9, null, 'rgba(255,220,160,0.14)', 1);
    text(ctx, stats[i].label, sx + sw / 2, sy + 23, 'bold 11px "Trebuchet MS", Verdana, sans-serif', '#d9a441', 'center', 'middle');
    text(ctx, stats[i].value, sx + sw / 2, sy + 61, 'bold 30px "Courier New", monospace', '#ffe9b0', 'center', 'middle');
  }
  const hintNote = state.usedLevel3Hint
    ? `Hints used: ${state.hintsUsed || 0} · Level-3 hint used`
    : `Hints used: ${state.hintsUsed || 0} · No level-3 hints used`;
  text(ctx, hintNote, mid, 420, 'bold 12px "Trebuchet MS", Verdana, sans-serif', state.usedLevel3Hint ? '#d9a441' : '#9fbf9d', 'center', 'middle');

  text(ctx, 'The workshop falls silent behind you. Somewhere above the rooftops,', mid, 446, 'italic 15.5px Georgia, serif', '#d5c1a0', 'center', 'middle');
  text(ctx, 'the great clock gives one satisfied tick.', mid, 468, 'italic 15.5px Georgia, serif', '#d5c1a0', 'center', 'middle');

  addButton(ctx, view, { id: 'btn-restart-win', action: 'restart', label: 'PLAY AGAIN', sublabel: 'or press Enter', x: mid - 150, y: 484, w: 300, h: 56, variant: 'primary', fontSize: 19, subSize: 9.5, radius: 10, kind: 'overlay' });
  text(ctx, 'Esc closes a close-up  ·  H gives a hint', mid, 568, '11px "Trebuchet MS", Verdana, sans-serif', '#8f7a5f', 'center', 'middle');
}

function drawRipples(ctx, view, t) {
  const ripples = view.ripples || [];
  for (const r of ripples) {
    const age = t - r.start;
    if (age < 0 || age > 0.55) continue;
    const p = Math.min(1, age / 0.55);
    const alpha = 1 - p;
    const radius = 8 + p * 88;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,228,160,${0.75 * alpha})`;
    ctx.lineWidth = 3 * (1 - p) + 0.8;
    ctx.beginPath();
    ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,250,225,${0.5 * alpha})`;
    ctx.lineWidth = 1.6 * (1 - p) + 0.5;
    ctx.beginPath();
    ctx.arc(r.x, r.y, radius * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,236,180,${0.5 * alpha})`;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 3.5 * alpha + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawCelebration(ctx, state) {
  const cel = state.celebrate;
  if (!cel) return;
  const life = 1.25;
  const raw = Math.max(0, cel.t || 0);
  const p = Math.max(0, Math.min(1, raw / life));
  const alpha = 1 - p;
  let cx = 640;
  let cy = 320;
  if (state.panel === 'safe') { cx = 470; cy = 334; }
  else if (state.panel === 'bookshelf') { cx = 476; cy = 408; }
  else if (state.panel === 'alignment') { cx = 482; cy = 326; }
  else if (cel.kind === 'compartment') { cx = 476; cy = 408; }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const glowR = 40 + p * 270;
  ctx.fillStyle = rad(ctx, cx, cy, 6, glowR, [
    [0, `rgba(255,240,190,${0.6 * alpha})`],
    [0.35, `rgba(255,205,120,${0.28 * alpha})`],
    [0.7, `rgba(255,175,80,${0.1 * alpha})`],
    [1, 'rgba(255,160,70,0)'],
  ]);
  ctx.fillRect(cx - 310, cy - 310, 620, 620);

  ctx.strokeStyle = `rgba(255,238,180,${0.85 * alpha})`;
  ctx.lineWidth = 5.5 * alpha + 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 16 + p * 190, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `rgba(255,222,150,${0.7 * alpha})`;
  ctx.lineWidth = 3.5 * alpha + 0.8;
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + p * 0.35;
    const r0 = 22 + p * 46;
    const r1 = 66 + p * 195 + (i % 3) * 14;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + 0.35;
    const dist = 34 + p * 215 + (i % 4) * 16;
    const px = cx + Math.cos(a) * dist;
    const py = cy + Math.sin(a) * dist + p * p * 38;
    const ps = (3.4 - (i % 3) * 0.7) * alpha + 0.7;
    ctx.fillStyle = `rgba(255,232,165,${0.9 * alpha})`;
    ctx.beginPath();
    ctx.arc(px, py, ps, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderGame(ctx, state, view) {
  const t = view.t || 0;
  view.regions.length = 0;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0a0605';
  ctx.fillRect(0, 0, W, H);

  drawRoom(ctx, state, t);

  if (state.phase === 'playing' && !state.panel) {
    for (const spot of HOTSPOTS) {
      addRegion(view, {
        id: 'hs-' + spot.id,
        action: HOTSPOT_ACTIONS[spot.id],
        label: spot.label,
        cursor: 'pointer',
        kind: 'hotspot',
        spot,
        x: spot.x,
        y: spot.y,
        w: spot.w,
        h: spot.h,
      });
    }
    if (view.hover && view.hover.kind === 'hotspot' && view.hover.spot) {
      drawRoomHover(ctx, view.hover.spot, t);
    }
  }

  if (state.phase === 'playing' && state.panel) {
    drawPanel(ctx, state, view, t);
  }

  if (state.phase === 'playing') {
    if (state.celebrate) drawCelebration(ctx, state);
    drawRipples(ctx, view, t);
  }

  drawHUD(ctx, state, view, t);

  if (state.phase === 'title') {
    drawTitleOverlay(ctx, state, view, t);
  } else if (state.phase === 'won') {
    drawWinOverlay(ctx, state, view, t);
  }

}
