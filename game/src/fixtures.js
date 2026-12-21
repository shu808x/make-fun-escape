// Wall fixtures: bookshelf, pendulum clock, painting, pegboard, safe and keypad.
import {
  rr, lin, rad, circle, ellipse, text, roundRectPath,
  drawGear, drawMasterCog, drawBrassKey, drawMagnifier,
} from './render.js';

const PALETTE = [
  { light: '#6d7ea6', mid: '#46557c', dark: '#232d47' },
  { light: '#9d6a4f', mid: '#744630', dark: '#3e2215' },
  { light: '#7d9468', mid: '#526b45', dark: '#2a3a22' },
  { light: '#9a6a8e', mid: '#6f4467', dark: '#3b2136' },
  { light: '#b08a55', mid: '#836235', dark: '#4a3318' },
  { light: '#8a6f5e', mid: '#5f4638', dark: '#33231a' },
  { light: '#7b8a8f', mid: '#4f6067', dark: '#28343a' },
];
const CRIMSON = { light: '#d45a4a', mid: '#a52f2f', dark: '#651919' };
const TEAL = { light: '#4fc7bf', mid: '#1f8f8a', dark: '#0f5552' };
const GOLD = { light: '#f0bd55', mid: '#c98a1e', dark: '#7a4d0d' };

export function drawBookshelf(ctx, state) {
  rr(ctx, 276, 122, 172, 440, 8, 'rgba(0,0,0,0.4)');
  rr(ctx, 270, 118, 168, 430, 4, '#1a100b');

  const sideGrad = lin(ctx, 0, 118, 0, 548, [[0, '#6a4226'], [0.5, '#4a2c19'], [1, '#2c190e']]);
  rr(ctx, 266, 112, 18, 436, 4, sideGrad, '#1a0f09', 2);
  rr(ctx, 424, 112, 18, 436, 4, sideGrad, '#1a0f09', 2);
  rr(ctx, 254, 100, 200, 20, 5, lin(ctx, 0, 100, 0, 120, [[0, '#8a5a32'], [0.45, '#5a3620'], [1, '#2c190e']]), '#1a0f09', 2);
  ctx.fillStyle = 'rgba(255,220,170,0.25)';
  ctx.fillRect(260, 103, 188, 2);
  rr(ctx, 256, 540, 196, 14, 4, lin(ctx, 0, 540, 0, 554, [[0, '#5a3620'], [1, '#24140c']]), '#150c08', 2);

  for (const y of [190, 282, 372, 464]) {
    rr(ctx, 282, y, 144, 8, 2, lin(ctx, 0, y, 0, y + 8, [[0, '#8a5a32'], [0.4, '#5d3a21'], [1, '#2a180e']]), '#170d08', 1.5);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(284, y + 8, 140, 4);
  }

  const spine = (x, y, w, h, c, label, opts = {}) => {
    const g = lin(ctx, x, y, x + w, y, [[0, c.light], [0.35, c.mid], [1, c.dark]]);
    rr(ctx, x, y, w, h, 2, g, 'rgba(15,8,5,0.8)', 1.2);
    ctx.fillStyle = 'rgba(255,235,190,0.55)';
    ctx.fillRect(x + 2, y + 2, 1.5, h - 4);
    if (opts.bands) {
      ctx.fillStyle = opts.bandColor || 'rgba(240,205,120,0.8)';
      ctx.fillRect(x + 1, y + 7, w - 2, 3);
      ctx.fillRect(x + 1, y + h - 11, w - 2, 3);
    }
    if (label) {
      text(ctx, label, x + w / 2, y + h / 2 + 3, opts.font || 'bold 14px Georgia', '#fff2d2', 'center', 'middle');
    }
    ctx.fillStyle = 'rgba(245,230,200,0.55)';
    ctx.fillRect(x + 2, y + 1, w - 4, 2);
  };
  const book = (x, y, w, h, idx, label) => spine(x, y, w, h, PALETTE[Math.abs(idx) % PALETTE.length], label, { bands: Math.abs(idx) % 2 === 0 });

  // shelf 1 — horizontal stack and a little dome clock
  spine(288, 168, 15, 20, PALETTE[0]);
  ctx.save();
  ctx.translate(323, 188);
  let sy = -14;
  for (const b of [{ w: 58, h: 11, c: PALETTE[2] }, { w: 50, h: 10, c: PALETTE[1] }, { w: 44, h: 10, c: PALETTE[4] }]) {
    rr(ctx, -b.w / 2, sy, b.w, b.h, 2, lin(ctx, 0, sy, 0, sy + b.h, [[0, b.c.light], [1, b.c.dark]]), 'rgba(15,8,5,0.7)', 1);
    ctx.fillStyle = 'rgba(245,230,200,0.5)';
    ctx.fillRect(-b.w / 2 + 3, sy + b.h - 2, b.w - 6, 2);
    sy -= b.h;
  }
  ctx.restore();
  circle(ctx, 392, 176, 16, lin(ctx, 376, 160, 408, 192, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3c250c', 2);
  circle(ctx, 392, 176, 12, '#f7e9c9', '#6b4712', 1.5);
  ctx.strokeStyle = '#2a1a10';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(392, 176);
  ctx.lineTo(392, 168);
  ctx.moveTo(392, 176);
  ctx.lineTo(398, 178);
  ctx.stroke();
  rr(ctx, 382, 190, 20, 4, 2, '#8a5a32', '#2a180e', 1);

  // shelf 2 — clue books I (crimson), II (teal), III (gold)
  spine(286, 218, 26, 62, CRIMSON, 'I', { bands: true, font: 'bold 15px Georgia', bandColor: '#f0d28a' });
  spine(316, 208, 26, 72, TEAL, 'II', { bands: true, font: 'bold 15px Georgia', bandColor: '#f0d28a' });
  spine(346, 198, 26, 82, GOLD, 'III', { bands: true, font: 'bold 15px Georgia', bandColor: '#5b3a10' });
  drawGear(ctx, 299, 233, 5, 7, 0, { light: '#ffe9bd', mid: '#e0b76e', dark: '#8a5a28' }, { depth: 1.4, hole: 1.4 });
  drawGear(ctx, 329, 223, 5, 7, 0.3, { light: '#ffe9bd', mid: '#e0b76e', dark: '#8a5a28' }, { depth: 1.4, hole: 1.4 });
  drawGear(ctx, 359, 213, 5, 7, 0.6, { light: '#ffe9bd', mid: '#e0b76e', dark: '#8a5a28' }, { depth: 1.4, hole: 1.4 });
  book(378, 212, 14, 68, 5);
  book(393, 220, 12, 60, 3);
  book(406, 230, 12, 50, 4);

  // shelf 3
  for (const [x, w, h, i] of [[286, 16, 76, 0], [304, 12, 64, 2], [318, 18, 82, 1], [338, 10, 58, 3], [350, 15, 70, 4], [367, 13, 62, 6], [382, 16, 74, 0], [400, 15, 56, 5]]) {
    book(x, 370 - h, w, h, i);
  }
  drawGear(ctx, 412, 360, 8, 8, 0.2, { light: '#ffe9a8', mid: '#d9a441', dark: '#7a5418' }, { depth: 2.2, hole: 2 });

  // shelf 4
  for (const [x, w, h, i] of [[286, 14, 60, 3], [302, 17, 74, 1], [321, 12, 66, 5], [335, 16, 78, 0], [353, 11, 54, 2], [366, 14, 68, 4], [382, 18, 72, 6], [402, 14, 58, 1]]) {
    book(x, 462 - h, w, h, i);
  }

  // shelf 5 — locked compartment, scrolls and a jar of gears
  const unlocked = !!(state && state.compartmentUnlocked);
  if (unlocked) {
    rr(ctx, 288, 498, 62, 40, 3, '#120b07', '#1b0f09', 2);
    ctx.save();
    rr(ctx, 288, 498, 62, 40, 3);
    ctx.clip();
    if (!(state && state.magnifierTaken)) {
      ctx.fillStyle = rad(ctx, 321, 518, 4, 34, [[0, 'rgba(190,235,240,0.32)'], [1, 'rgba(190,235,240,0)']]);
      ctx.fillRect(288, 498, 62, 40);
      drawMagnifier(ctx, 320, 518, 0.62, 0.1);
    } else {
      text(ctx, 'empty', 320, 520, 'italic 9px Georgia', 'rgba(220,200,160,0.45)', 'center', 'middle');
    }
    ctx.restore();
    rr(ctx, 276, 496, 16, 44, 2, lin(ctx, 0, 496, 0, 540, [[0, '#7a4f2c'], [1, '#3c2413']]), '#1b0f09', 1.5);
  } else {
    rr(ctx, 290, 498, 58, 40, 3, lin(ctx, 0, 498, 0, 538, [[0, '#7a4f2c'], [0.5, '#5a3620'], [1, '#3c2413']]), '#1b0f09', 2);
    rr(ctx, 295, 503, 48, 30, 2, null, 'rgba(255,215,160,0.18)', 1.2);
    rr(ctx, 312, 509, 14, 18, 2, lin(ctx, 0, 509, 0, 527, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3a240c', 1.2);
    circle(ctx, 319, 522, 2.2, '#2a180c');
    ctx.fillStyle = '#2a180c';
    ctx.fillRect(318.2, 522, 1.6, 4);
    rr(ctx, 306, 507, 26, 7, 2, 'rgba(20,12,8,0.75)', 'rgba(240,205,120,0.45)', 0.8);
    text(ctx, 'LOCK', 319, 511, 'bold 5.5px Verdana', '#ffe9b0', 'center', 'middle');
  }
  for (const [sx, sh] of [[364, 40], [378, 44], [392, 36]]) {
    rr(ctx, sx, 538 - sh, 11, sh, 3, lin(ctx, sx, 0, sx + 11, 0, [[0, '#f0deb8'], [0.5, '#cbb181'], [1, '#8a7550']]), '#4d3c25', 1.2);
    ellipse(ctx, sx + 5.5, 538 - sh, 5.5, 3, '#e8d4ab', '#4d3c25', 1.2);
  }
  rr(ctx, 405, 510, 18, 28, 5, 'rgba(170,205,200,0.35)', 'rgba(220,240,235,0.6)', 1.5);
  for (const [gx, gy] of [[411, 528], [418, 522], [414, 517]]) {
    drawGear(ctx, gx, gy, 4, 7, 0, { light: '#ffe9a8', mid: '#d9a441', dark: '#7a5418' }, { depth: 1.2, hole: 1 });
  }
  rr(ctx, 404, 506, 20, 6, 2, '#8a5a32', '#2a180e', 1);

  // vase on the crown
  ellipse(ctx, 318, 94, 11, 8, lin(ctx, 307, 86, 329, 102, [[0, '#3e7f86'], [1, '#174247']]), '#0d2528', 1.5);
  ellipse(ctx, 318, 86, 5, 3, '#2b6067', '#0d2528', 1.2);
}

export function drawClock(ctx, t) {
  const cx = 585;
  const cy = 170;
  const faceR = 92;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  rr(ctx, 470, 64, 230, 366, 24, '#3a2213');
  ctx.restore();

  // pediment
  ctx.beginPath();
  ctx.moveTo(472, 92);
  ctx.quadraticCurveTo(500, 50, 585, 38);
  ctx.quadraticCurveTo(670, 50, 698, 92);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, 585, 38, 585, 96, [[0, '#7a4e2c'], [1, '#3a2113']]);
  ctx.fill();
  ctx.strokeStyle = '#1d100a';
  ctx.lineWidth = 3;
  ctx.stroke();
  circle(ctx, 585, 36, 9, lin(ctx, 576, 27, 594, 45, [[0, '#ffe9a8'], [0.5, '#d9a441'], [1, '#7a5418']]), '#4d3110', 2);
  ctx.strokeStyle = 'rgba(255,220,160,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(500, 84);
  ctx.quadraticCurveTo(530, 56, 585, 46);
  ctx.stroke();

  // case body
  rr(ctx, 470, 64, 230, 366, 24, lin(ctx, 470, 64, 700, 430, [
    [0, '#6e4627'],
    [0.3, '#55331c'],
    [0.72, '#422616'],
    [1, '#2a180e'],
  ]), '#1b0f09', 4);
  rr(ctx, 480, 74, 210, 346, 18, null, 'rgba(255,210,150,0.22)', 2);
  rr(ctx, 486, 80, 198, 334, 14, null, 'rgba(20,10,6,0.4)', 2);

  ctx.save();
  roundRectPath(ctx, 470, 64, 230, 366, 24);
  ctx.clip();
  ctx.strokeStyle = 'rgba(25,12,6,0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(474 + i * 10, 70);
    ctx.bezierCurveTo(492 + i * 9, 160, 462 + i * 12, 300, 488 + i * 8, 426);
    ctx.stroke();
  }
  ctx.restore();

  // carved corner bosses
  for (const [bx, by] of [[488, 90], [682, 90], [488, 408], [682, 408]]) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.PI / 4);
    rr(ctx, -6, -6, 12, 12, 2, '#7a4e2c', '#2a180e', 1.5);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
  }

  // brass bezel and face
  circle(ctx, cx, cy, 106, lin(ctx, cx - 106, cy - 106, cx + 106, cy + 106, [
    [0, '#ffe9a8'],
    [0.3, '#d9a441'],
    [0.65, '#9a6a22'],
    [1, '#5b3a10'],
  ]), '#3a240c', 3);
  circle(ctx, cx, cy, 100, null, 'rgba(60,35,10,0.55)', 2);
  circle(ctx, cx, cy, faceR + 7, '#3a240c');
  circle(ctx, cx, cy, faceR, rad(ctx, cx - 20, cy - 24, 8, 120, [
    [0, '#fff6de'],
    [0.55, '#f1ddb4'],
    [1, '#cfae78'],
  ]), '#6b4712', 2.5);
  circle(ctx, cx, cy, faceR - 5, null, 'rgba(120,85,40,0.4)', 1.5);

  // minute ticks
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    ctx.strokeStyle = major ? '#3b2515' : 'rgba(80,55,28,0.75)';
    ctx.lineWidth = major ? 2.6 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 85, cy + Math.sin(a) * 85);
    ctx.lineTo(cx + Math.cos(a) * (major ? 78 : 81), cy + Math.sin(a) * (major ? 78 : 81));
    ctx.stroke();
  }

  // numerals
  for (let n = 1; n <= 12; n++) {
    const a = (n * Math.PI) / 6 - Math.PI / 2;
    text(ctx, String(n), cx + Math.cos(a) * 65, cy + Math.sin(a) * 65 + 1, 'bold 21px Georgia', '#3b2515', 'center', 'middle');
  }
  text(ctx, 'TEMPUS', cx, cy + 48, 'bold 8px Georgia', 'rgba(90,62,30,0.75)', 'center', 'middle');
  text(ctx, 'FUGIT', cx, cy + 58, 'bold 8px Georgia', 'rgba(90,62,30,0.75)', 'center', 'middle');

  // hands — stopped at 6:10 (hour on 6, minute on 2)
  const drawHand = (angle, len, w, tail) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 3;
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(w * 0.55, -len * 0.7);
    ctx.lineTo(w, -len * 0.3);
    ctx.lineTo(w * 0.7, 0);
    ctx.lineTo(w * 0.6, tail);
    ctx.lineTo(-w * 0.6, tail);
    ctx.lineTo(-w * 0.7, 0);
    ctx.lineTo(-w, -len * 0.3);
    ctx.lineTo(-w * 0.55, -len * 0.7);
    ctx.closePath();
    ctx.fillStyle = lin(ctx, -w, 0, w, 0, [[0, '#4a3220'], [0.5, '#22140c'], [1, '#0e0805']]);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(240,200,120,0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    circle(ctx, 0, 0, w * 0.9, '#22140c', 'rgba(240,200,120,0.55)', 1);
    ctx.restore();
  };
  drawHand(Math.PI, 52, 7, 10);
  drawHand(Math.PI / 3, 76, 5, 12);
  circle(ctx, cx, cy, 9, lin(ctx, cx - 9, cy - 9, cx + 9, cy + 9, [[0, '#ffe9a8'], [0.5, '#d9a441'], [1, '#7a5418']]), '#3a240c', 1.5);
  circle(ctx, cx, cy, 3.5, '#3a240c');

  // glass glint
  ctx.beginPath();
  ctx.arc(cx, cy, faceR - 2, Math.PI * 1.08, Math.PI * 1.42);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineCap = 'butt';

  // plaque
  rr(ctx, 532, 279, 106, 17, 3, lin(ctx, 0, 279, 0, 296, [[0, '#f0d07d'], [0.5, '#b98a34'], [1, '#6b4712']]), '#3a240c', 1.5);
  text(ctx, 'STOPPED · 6:10', cx, 288, 'bold 10px Georgia', '#2a180c', 'center', 'middle');

  // pendulum chamber
  rr(ctx, 512, 300, 146, 112, 8, lin(ctx, 0, 300, 0, 412, [[0, '#170e0a'], [1, '#0c0705']]), '#7a4e2c', 3);
  rr(ctx, 516, 304, 138, 104, 6, null, 'rgba(255,205,140,0.22)', 1.5);
  ctx.save();
  roundRectPath(ctx, 514, 302, 142, 108, 7);
  ctx.clip();
  ctx.fillStyle = 'rgba(90,55,30,0.25)';
  ctx.fillRect(514, 302, 142, 108);

  ctx.save();
  ctx.translate(cx, 314);
  ctx.rotate(t * 0.7);
  drawGear(ctx, 0, 0, 12, 10, 0, { light: '#f5d98f', mid: '#c2913c', dark: '#6b4712' }, { depth: 3, hole: 2.5 });
  ctx.restore();

  const swing = Math.sin(t * 1.9) * 0.17;
  const bobX = cx + Math.sin(swing) * 82;
  const bobY = 316 + Math.cos(swing) * 82;
  ctx.strokeStyle = lin(ctx, cx - 3, 316, cx + 3, 316, [[0, '#8a6524'], [0.5, '#f0cf7a'], [1, '#8a6524']]);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 316);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  circle(ctx, bobX, bobY, 16, rad(ctx, bobX - 5, bobY - 6, 2, 18, [
    [0, '#fff0b8'],
    [0.45, '#e0aa45'],
    [1, '#7a5418'],
  ]), '#3a240c', 2);
  ctx.restore();
  circle(ctx, bobX, bobY, 9, null, 'rgba(70,42,12,0.55)', 1.5);
  circle(ctx, bobX - 4, bobY - 5, 3, 'rgba(255,250,220,0.6)');

  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(530, 302);
  ctx.lineTo(560, 302);
  ctx.lineTo(536, 410);
  ctx.lineTo(518, 410);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  rr(ctx, 500, 408, 170, 12, 4, lin(ctx, 0, 408, 0, 420, [[0, '#8a5a32'], [1, '#3a2113']]), '#1b0f09', 2);
}

// Painted at 174 x 186, scaled into any rectangle.
export function drawPaintingArt(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 174, h / 186);

  ctx.fillStyle = lin(ctx, 0, 0, 0, 186, [
    [0, '#222a58'],
    [0.3, '#4f3d66'],
    [0.58, '#a65a58'],
    [0.8, '#e39a58'],
    [1, '#f3c57e'],
  ]);
  ctx.fillRect(0, 0, 174, 186);

  for (let i = 0; i < 12; i++) {
    circle(ctx, 10 + ((i * 41 + 7) % 120), 8 + ((i * 29 + 3) % 56), i % 3 ? 0.9 : 1.4, 'rgba(255,240,210,0.75)');
  }
  circle(ctx, 34, 32, 12, '#ffefc4');
  circle(ctx, 38, 28, 10, 'rgba(70,55,100,0.95)');
  ellipse(ctx, 52, 62, 32, 5, 'rgba(240,160,110,0.35)');
  ellipse(ctx, 120, 48, 26, 4, 'rgba(60,45,85,0.55)');

  // distant hills
  ctx.fillStyle = '#3a2b4a';
  ctx.beginPath();
  ctx.moveTo(0, 146);
  ctx.quadraticCurveTo(40, 120, 86, 150);
  ctx.quadraticCurveTo(120, 138, 174, 156);
  ctx.lineTo(174, 186);
  ctx.lineTo(0, 186);
  ctx.closePath();
  ctx.fill();

  // village
  ctx.fillStyle = '#221826';
  for (const [hx, hw, hh] of [[14, 18, 16], [36, 14, 22], [66, 20, 14], [158, 16, 18]]) {
    ctx.fillRect(hx, 186 - 38 - hh, hw, hh + 10);
    ctx.beginPath();
    ctx.moveTo(hx - 3, 186 - 38 - hh);
    ctx.lineTo(hx + hw / 2, 186 - 48 - hh);
    ctx.lineTo(hx + hw + 3, 186 - 38 - hh);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(20, 154, 5, 6);
  ctx.fillRect(42, 146, 4, 6);
  ctx.fillRect(72, 156, 5, 6);

  ctx.fillStyle = lin(ctx, 0, 160, 0, 186, [[0, '#2c2036'], [1, '#17111f']]);
  ctx.fillRect(0, 160, 174, 26);

  // clock tower
  ctx.fillStyle = lin(ctx, 104, 0, 154, 0, [[0, '#8a7365'], [0.5, '#6a564d'], [1, '#3a2d2c']]);
  ctx.fillRect(104, 58, 50, 128);
  ctx.strokeStyle = 'rgba(20,12,14,0.35)';
  ctx.lineWidth = 1;
  for (let yy = 110; yy < 186; yy += 14) {
    ctx.beginPath();
    ctx.moveTo(104, yy);
    ctx.lineTo(154, yy);
    ctx.stroke();
  }
  rr(ctx, 122, 132, 12, 20, 5, '#1a1218');
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(124, 138, 8, 8);
  ctx.fillStyle = '#3b2c33';
  ctx.beginPath();
  ctx.moveTo(96, 62);
  ctx.lineTo(129, 12);
  ctx.lineTo(162, 62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,120,0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(129, 12);
  ctx.lineTo(162, 62);
  ctx.stroke();
  ctx.strokeStyle = '#1a1218';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(129, 12);
  ctx.lineTo(129, 3);
  ctx.moveTo(123, 6);
  ctx.lineTo(135, 6);
  ctx.stroke();

  // clock face in the painting — hands at 4 and 3
  const ccx = 129;
  const ccy = 86;
  circle(ctx, ccx, ccy, 33, lin(ctx, 96, 53, 162, 119, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3a240c', 2);
  circle(ctx, ccx, ccy, 28, rad(ctx, ccx - 6, ccy - 8, 3, 34, [[0, '#fff7e2'], [0.6, '#f0ddb6'], [1, '#c7a670']]), '#6b4712', 1.5);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = '#3b2515';
    ctx.lineWidth = i % 3 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(ccx + Math.cos(a) * 25, ccy + Math.sin(a) * 25);
    ctx.lineTo(ccx + Math.cos(a) * 22, ccy + Math.sin(a) * 22);
    ctx.stroke();
  }
  text(ctx, '12', ccx, ccy - 18, 'bold 6px Georgia', '#3b2515', 'center', 'middle');
  text(ctx, '3', ccx + 18, ccy, 'bold 6px Georgia', '#3b2515', 'center', 'middle');
  text(ctx, '6', ccx, ccy + 18, 'bold 6px Georgia', '#3b2515', 'center', 'middle');
  text(ctx, '9', ccx - 18, ccy, 'bold 6px Georgia', '#3b2515', 'center', 'middle');

  // hour hand → 4 (120°), minute hand → 3 (90°)
  ctx.save();
  ctx.translate(ccx, ccy);
  ctx.rotate((4 * Math.PI) / 6);
  ctx.fillStyle = '#1e130c';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-2.6, -3);
  ctx.lineTo(0, -15);
  ctx.lineTo(2.6, -3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(ccx, ccy);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#1e130c';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-1.8, -4);
  ctx.lineTo(0, -22);
  ctx.lineTo(1.8, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  circle(ctx, ccx, ccy, 3.2, '#d9a441', '#3a240c', 1);

  // trees
  ctx.fillStyle = '#1a1524';
  for (const [tx, th] of [[88, 34], [22, 26], [166, 20]]) {
    ctx.beginPath();
    ctx.moveTo(tx, 186);
    ctx.quadraticCurveTo(tx - 8, 186 - th * 0.5, tx, 186 - th);
    ctx.quadraticCurveTo(tx + 8, 186 - th * 0.5, tx, 186);
    ctx.fill();
  }

  ctx.fillStyle = rad(ctx, 130, 90, 10, 120, [
    [0, 'rgba(255,190,110,0.16)'],
    [1, 'rgba(255,190,110,0)'],
  ]);
  ctx.fillRect(0, 0, 174, 186);
  ctx.restore();
}

export function drawPainting(ctx) {
  rr(ctx, 734, 100, 208, 222, 8, 'rgba(0,0,0,0.45)');
  rr(ctx, 724, 86, 214, 228, 8, lin(ctx, 724, 86, 938, 314, [
    [0, '#ffe3a0'],
    [0.25, '#c9963e'],
    [0.55, '#8a5f22'],
    [0.8, '#d9a441'],
    [1, '#6b4712'],
  ]), '#2f1c08', 3);
  rr(ctx, 732, 94, 198, 212, 5, null, 'rgba(60,35,10,0.55)', 2);
  for (const [ox, oy] of [[736, 98], [926, 98], [736, 302], [926, 302]]) {
    circle(ctx, ox, oy, 5.5, lin(ctx, ox - 5, oy - 5, ox + 5, oy + 5, [[0, '#fff0b8'], [1, '#8a5a14']]), '#4d3110', 1.2);
  }
  rr(ctx, 742, 104, 178, 190, 2, '#1a100c', '#3a240c', 2);

  ctx.save();
  roundRectPath(ctx, 744, 106, 174, 186, 1);
  ctx.clip();
  drawPaintingArt(ctx, 744, 106, 174, 186);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(744, 106);
  ctx.lineTo(792, 106);
  ctx.lineTo(754, 250);
  ctx.lineTo(744, 250);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  rr(ctx, 794, 296, 74, 15, 3, lin(ctx, 0, 296, 0, 311, [[0, '#f0d07d'], [0.5, '#b98a34'], [1, '#6b4712']]), '#3a240c', 1.2);
  text(ctx, 'TEMPUS FUGIT', 831, 304, 'bold 8px Georgia', '#2a180c', 'center', 'middle');
}

export function drawPegboard(ctx) {
  rr(ctx, 946, 102, 136, 154, 5, lin(ctx, 0, 102, 0, 256, [[0, '#4a2e1c'], [1, '#2c1a10']]), '#160d08', 2.5);
  rr(ctx, 950, 106, 128, 146, 3, null, 'rgba(255,205,150,0.16)', 1.5);
  for (let gy = 0; gy < 6; gy++) {
    for (let gx = 0; gx < 5; gx++) {
      circle(ctx, 960 + gx * 27, 118 + gy * 24, 1.8, 'rgba(10,5,3,0.55)');
    }
  }
  // wrench
  const metal = lin(ctx, 966, 120, 980, 190, [[0, '#d9dde2'], [0.5, '#8a9099'], [1, '#4a5058']]);
  rr(ctx, 970, 116, 5, 56, 2, metal, '#262a2e', 1.2);
  ctx.strokeStyle = '#8a9099';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(972.5, 114, 8, Math.PI * 0.25, Math.PI * 1.75);
  ctx.stroke();
  // saw
  ctx.save();
  ctx.translate(1006, 108);
  ctx.rotate(0.12);
  rr(ctx, 0, 6, 26, 11, 2, lin(ctx, 0, 0, 26, 0, [[0, '#c9a05a'], [1, '#6b4712']]), '#3a240c', 1.5);
  ctx.beginPath();
  ctx.moveTo(2, 17);
  ctx.lineTo(26, 17);
  ctx.lineTo(24, 52);
  ctx.lineTo(6, 56);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, 2, 17, 26, 56, [[0, '#eef2f5'], [0.5, '#aab2ba'], [1, '#6a727a']]);
  ctx.fill();
  ctx.strokeStyle = '#3a4048';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
  // calipers
  ctx.strokeStyle = '#c9963e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1042, 118);
  ctx.lineTo(1042, 190);
  ctx.moveTo(1042, 118);
  ctx.lineTo(1064, 172);
  ctx.stroke();
  circle(ctx, 1042, 118, 5, '#e0b05a', '#3a240c', 1.5);
  ctx.lineCap = 'butt';

  // shelf + spool + little pot
  rr(ctx, 942, 252, 144, 9, 3, lin(ctx, 0, 252, 0, 261, [[0, '#8a5a32'], [1, '#3a2113']]), '#1a0f09', 1.5);
  rr(ctx, 956, 236, 16, 16, 2, lin(ctx, 0, 236, 0, 252, [[0, '#c2913c'], [1, '#6b4712']]), '#3a240c', 1.5);
  rr(ctx, 955, 238, 18, 3, 1, '#e8b34a');
  rr(ctx, 1056, 232, 20, 20, 4, lin(ctx, 0, 232, 0, 252, [[0, '#557f86'], [1, '#254249']]), '#12272b', 1.5);
  ellipse(ctx, 1066, 231, 8, 3, '#3b5f66', '#12272b', 1.2);
}

export function drawSafe(ctx, state, t) {
  const powered = !!state.safePowered;
  ellipse(ctx, 1014, 576, 78, 14, 'rgba(0,0,0,0.5)');
  // power cable from the safe up toward the keypad
  ctx.save();
  ctx.strokeStyle = powered ? 'rgba(255,205,110,0.55)' : 'rgba(120,100,75,0.5)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(1014, 418);
  ctx.lineTo(1014, 398);
  ctx.bezierCurveTo(1014, 382, 1034, 386, 1034, 370);
  ctx.stroke();
  ctx.strokeStyle = powered ? 'rgba(255,235,170,0.75)' : 'rgba(60,45,32,0.7)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
  rr(ctx, 958, 568, 20, 12, 2, '#241812', '#0e0906', 1.5);
  rr(ctx, 1052, 568, 20, 12, 2, '#241812', '#0e0906', 1.5);

  rr(ctx, 946, 418, 136, 156, 8, lin(ctx, 946, 418, 1082, 574, [
    [0, '#51665a'],
    [0.35, '#33473d'],
    [0.75, '#22322b'],
    [1, '#131d19'],
  ]), '#0c120f', 3.5);
  rr(ctx, 952, 424, 124, 144, 5, null, 'rgba(220,240,225,0.18)', 1.5);
  for (const [rx, ry] of [[956, 428], [1072, 428], [956, 564], [1072, 564]]) {
    circle(ctx, rx, ry, 3, '#c9963e', '#3a240c', 1);
  }
  rr(ctx, 978, 428, 72, 16, 3, lin(ctx, 0, 428, 0, 444, [[0, '#f0d07d'], [0.5, '#b98a34'], [1, '#6b4712']]), '#3a240c', 1.2);
  text(ctx, 'SAFE', 1014, 437, 'bold 10px Georgia', '#2a180c', 'center', 'middle');

  if (!state.safeSolved) {
    rr(ctx, 962, 448, 104, 110, 4, null, 'rgba(8,12,10,0.55)', 2);
    // dial
    const dialEdge = powered
      ? lin(ctx, 961, 465, 1023, 527, [[0, '#ffe9a8'], [0.3, '#d9a441'], [0.62, '#946422'], [1, '#4d3110']])
      : lin(ctx, 961, 465, 1023, 527, [[0, '#8b918c'], [0.4, '#5a625d'], [1, '#272e2b']]);
    circle(ctx, 992, 496, 31, dialEdge, '#2f1c08', 2.5);
    circle(ctx, 992, 496, 24, rad(ctx, 986, 489, 4, 28, powered ? [[0, '#4b5a50'], [1, '#1c2822']] : [[0, '#2f3633'], [1, '#131816']]), '#6b4712', 2);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(240,215,150,0.7)';
      ctx.lineWidth = i % 4 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(992 + Math.cos(a) * 20, 496 + Math.sin(a) * 20);
      ctx.lineTo(992 + Math.cos(a) * 24, 496 + Math.sin(a) * 24);
      ctx.stroke();
    }
    circle(ctx, 992, 496, 10, lin(ctx, 982, 486, 1002, 506, [[0, '#ffe9a8'], [0.5, '#d9a441'], [1, '#6b4712']]), '#3a240c', 1.5);
    ctx.strokeStyle = '#3a240c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(992, 496);
    ctx.lineTo(999, 487);
    ctx.stroke();
    // colored buttons (crimson, teal, gold from top to bottom)
    const cols = [
      { x: 1044, y: 470, c: CRIMSON },
      { x: 1044, y: 496, c: TEAL },
      { x: 1044, y: 522, c: GOLD },
    ];
    for (const b of cols) {
      circle(ctx, b.x, b.y, 8.5, '#241812', '#0c0705', 1.5);
      ctx.save();
      if (!powered) ctx.globalAlpha = 0.24;
      circle(ctx, b.x, b.y, 6.5, rad(ctx, b.x - 2, b.y - 2, 0.5, 7, [[0, b.c.light], [0.55, b.c.mid], [1, b.c.dark]]), b.c.dark, 1);
      if (powered) circle(ctx, b.x - 2, b.y - 2, 1.8, 'rgba(255,255,255,0.6)');
      ctx.restore();
    }
    ctx.save();
    if (powered) {
      ctx.shadowColor = 'rgba(120,255,150,0.9)';
      ctx.shadowBlur = 8;
    }
    circle(ctx, 992, 463, 3.2, powered ? '#7dff9e' : '#8a2f25', '#0c0705', 1);
    ctx.restore();
    rr(ctx, 978, 536, 34, 8, 4, lin(ctx, 0, 536, 0, 544, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3a240c', 1.5);
    circle(ctx, 980, 540, 6, '#d9a441', '#3a240c', 1.5);
    rr(ctx, 1060, 458, 8, 16, 2, '#b98a34', '#3a240c', 1.2);
    rr(ctx, 1060, 532, 8, 16, 2, '#b98a34', '#3a240c', 1.2);
  } else {
    rr(ctx, 960, 448, 108, 110, 4, lin(ctx, 0, 448, 0, 558, [[0, '#0a0806'], [1, '#1a130c']]), '#0c0907', 2);
    ctx.save();
    rr(ctx, 960, 448, 108, 110, 4);
    ctx.clip();
    ctx.fillStyle = rad(ctx, 1014, 502, 4, 80, [[0, 'rgba(255,200,110,0.45)'], [1, 'rgba(255,200,110,0)']]);
    ctx.fillRect(960, 448, 108, 110);
    if (!state.safeCogTaken) {
      drawMasterCog(ctx, 1014, 504, 26, t * 0.25, true);
    } else {
      text(ctx, 'empty', 1014, 504, 'italic 12px Georgia', 'rgba(230,200,140,0.5)', 'center', 'middle');
    }
    ctx.restore();
    // open leaf swung left
    rr(ctx, 930, 446, 32, 114, 4, lin(ctx, 930, 446, 962, 560, [[0, '#40554a'], [0.5, '#2a3b33'], [1, '#16201c']]), '#0c120f', 2.5);
    rr(ctx, 934, 462, 24, 30, 3, null, 'rgba(210,230,215,0.2)', 1.5);
    rr(ctx, 934, 512, 24, 34, 3, null, 'rgba(210,230,215,0.2)', 1.5);
    circle(ctx, 958, 500, 4, '#d9a441', '#3a240c', 1);
  }
}

export function drawKeypad(ctx, state) {
  rr(ctx, 1004, 288, 72, 86, 8, 'rgba(0,0,0,0.5)');
  rr(ctx, 1000, 284, 68, 84, 7, lin(ctx, 1000, 284, 1068, 368, [
    [0, '#5f5346'],
    [0.4, '#3a3028'],
    [1, '#1c1611'],
  ]), '#0d0907', 3);
  rr(ctx, 1004, 288, 60, 76, 5, null, 'rgba(255,225,170,0.22)', 1.2);

  rr(ctx, 1008, 294, 52, 18, 3, state.doorCode ? '#123a22' : '#0c1b13', '#0a0806', 2);
  const disp = state.doorCode ? 'OPEN' : (state.keypadInput || '').padEnd(4, '·');
  text(ctx, disp, 1034, 304, 'bold 11px "Courier New", monospace', state.doorCode ? '#8dffb0' : '#7fe0a0', 'center', 'middle');

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  for (let i = 0; i < 12; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const kx = 1008 + col * 18;
    const ky = 317 + row * 11.5;
    rr(ctx, kx, ky, 15, 9.5, 2, lin(ctx, 0, ky, 0, ky + 9.5, [[0, '#d8c49a'], [0.5, '#9c8358'], [1, '#5c4a2d']]), '#2a1f12', 1);
    text(ctx, keys[i], kx + 7.5, ky + 5, `bold ${keys[i].length > 1 ? 5 : 7}px Verdana`, '#2a1c10', 'center', 'middle');
  }
  circle(ctx, 1060, 289, 2.5, state.doorCode ? '#7dff9e' : '#ff6a4a');
}
