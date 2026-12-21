// Large furniture: the workbench with its drawers, tools and gears, and the exit door.
import {
  rr, lin, rad, circle, ellipse, text, roundRectPath,
  drawGear, drawBrassKey, drawLoreNote, easeOutCubic,
} from './render.js';

export function drawWorkbench(ctx, state, t) {
  ellipse(ctx, 656, 618, 232, 20, 'rgba(0,0,0,0.45)');

  // legs
  const legGrad = lin(ctx, 0, 466, 0, 614, [[0, '#5a3620'], [0.6, '#402515'], [1, '#22130b']]);
  rr(ctx, 454, 466, 26, 148, 3, legGrad, '#150c08', 2.5);
  rr(ctx, 838, 466, 26, 148, 3, legGrad, '#150c08', 2.5);
  rr(ctx, 448, 600, 38, 12, 2, '#2a180e', '#120a06', 2);
  rr(ctx, 832, 600, 38, 12, 2, '#2a180e', '#120a06', 2);
  rr(ctx, 486, 560, 14, 46, 2, '#2a180e', '#120a06', 1.5);
  rr(ctx, 818, 560, 14, 46, 2, '#2a180e', '#120a06', 1.5);
  rr(ctx, 470, 588, 380, 13, 3, lin(ctx, 0, 588, 0, 601, [[0, '#6b4326'], [1, '#33200f']]), '#150c08', 2);

  // apron
  rr(ctx, 470, 466, 382, 104, 4, lin(ctx, 0, 466, 0, 570, [[0, '#5d3a21'], [0.5, '#472a17'], [1, '#2c190e']]), '#170d08', 2.5);
  ctx.strokeStyle = 'rgba(20,10,6,0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(476, 480 + i * 15);
    ctx.bezierCurveTo(560, 474 + i * 15, 720, 486 + i * 15, 846, 478 + i * 15);
    ctx.stroke();
  }

  // right drawer (tools)
  rr(ctx, 668, 476, 168, 88, 5, lin(ctx, 668, 476, 668, 564, [[0, '#7a4f2e'], [0.45, '#603a21'], [1, '#3c2414']]), '#1a0f09', 2.5);
  rr(ctx, 674, 482, 156, 76, 4, null, 'rgba(255,215,160,0.2)', 1.5);
  rr(ctx, 674, 482, 156, 76, 4, null, 'rgba(15,8,5,0.35)', 1);
  circle(ctx, 752, 520, 9, lin(ctx, 743, 511, 761, 529, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3a240c', 1.5);
  circle(ctx, 752, 520, 3.5, '#6b4712');
  rr(ctx, 722, 500, 60, 15, 3, lin(ctx, 0, 500, 0, 515, [[0, '#f0d07d'], [0.5, '#b98a34'], [1, '#6b4712']]), '#3a240c', 1.2);
  text(ctx, 'TOOLS', 752, 508, 'bold 9px Georgia', '#2a180c', 'center', 'middle');
  drawGear(ctx, 696, 502, 6, 8, 0.3, { light: '#f5d98f', mid: '#c2913c', dark: '#6b4712' }, { depth: 1.7, hole: 1.5 });
  drawGear(ctx, 812, 540, 6, 8, 0.1, { light: '#f5d98f', mid: '#c2913c', dark: '#6b4712' }, { depth: 1.7, hole: 1.5 });

  // left drawer — the clue drawer
  if (!state.drawerSearched) {
    rr(ctx, 486, 476, 170, 88, 5, lin(ctx, 486, 476, 486, 564, [[0, '#7a4f2e'], [0.45, '#603a21'], [1, '#3c2414']]), '#1a0f09', 2.5);
    rr(ctx, 492, 482, 158, 76, 4, null, 'rgba(255,215,160,0.2)', 1.5);
    rr(ctx, 492, 482, 158, 76, 4, null, 'rgba(15,8,5,0.35)', 1);
    circle(ctx, 571, 520, 9, lin(ctx, 562, 511, 580, 529, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3a240c', 1.5);
    circle(ctx, 571, 520, 3.5, '#6b4712');
    rr(ctx, 539, 497, 64, 16, 3, lin(ctx, 0, 497, 0, 513, [[0, '#f0d07d'], [0.5, '#b98a34'], [1, '#6b4712']]), '#3a240c', 1.2);
    text(ctx, 'GEARS', 571, 506, 'bold 9px Georgia', '#2a180c', 'center', 'middle');
    drawGear(ctx, 508, 502, 6, 8, 0.3, { light: '#f5d98f', mid: '#c2913c', dark: '#6b4712' }, { depth: 1.7, hole: 1.5 });
    drawGear(ctx, 634, 502, 6, 8, 0.1, { light: '#f5d98f', mid: '#c2913c', dark: '#6b4712' }, { depth: 1.7, hole: 1.5 });
  } else {
    // dark opening
    rr(ctx, 488, 478, 166, 32, 4, '#120b07', '#1a0f09', 2);
    ctx.save();
    rr(ctx, 488, 478, 166, 32, 4);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,190,110,0.12)';
    ctx.fillRect(488, 478, 166, 32);
    ctx.strokeStyle = 'rgba(200,180,140,0.55)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(504 + i * 8, 499, 4, 0, Math.PI);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(230,205,150,0.4)';
    ctx.beginPath();
    ctx.moveTo(620, 493);
    ctx.bezierCurveTo(630, 487, 640, 499, 648, 491);
    ctx.stroke();
    if (!state.drawerKeyTaken) {
      drawBrassKey(ctx, 566, 491, 0.85, -0.12);
    }
    ctx.restore();
    // pulled-out drawer front
    rr(ctx, 482, 506, 174, 60, 5, lin(ctx, 482, 506, 482, 566, [[0, '#8a5a32'], [0.45, '#6a4226'], [1, '#422715']]), '#1a0f09', 2.5);
    rr(ctx, 490, 512, 158, 46, 4, null, 'rgba(255,215,160,0.24)', 1.5);
    circle(ctx, 569, 535, 8, lin(ctx, 561, 527, 577, 543, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3a240c', 1.5);
    circle(ctx, 569, 535, 3, '#6b4712');
    rr(ctx, 538, 518, 62, 13, 3, lin(ctx, 0, 518, 0, 531, [[0, '#f0d07d'], [0.5, '#b98a34'], [1, '#6b4712']]), '#3a240c', 1.1);
    text(ctx, 'GEARS', 569, 525, 'bold 8px Georgia', '#2a180c', 'center', 'middle');
  }

  // bench top slab
  ctx.beginPath();
  ctx.moveTo(456, 442);
  ctx.lineTo(862, 442);
  ctx.lineTo(882, 466);
  ctx.lineTo(434, 466);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, 442, 0, 466, [[0, '#a0703f'], [0.55, '#805128'], [1, '#5c381c']]);
  ctx.fill();
  ctx.strokeStyle = '#22130b';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,170,0.22)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(462, 447 + i * 4.5);
    ctx.bezierCurveTo(560, 444 + i * 4.5, 720, 451 + i * 4.5, 858, 447 + i * 4.5);
    ctx.stroke();
  }

  // warm lamp glow over the bench (with a gentle deterministic flicker)
  const flicker = 0.88 + 0.08 * Math.sin(t * 11.7) + 0.04 * Math.sin(t * 27.3 + 1.4);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.max(0.35, Math.min(1, flicker));
  ctx.fillStyle = rad(ctx, 786, 408, 8, 200, [
    [0, 'rgba(255,196,110,0.36)'],
    [0.4, 'rgba(255,160,80,0.13)'],
    [1, 'rgba(255,150,70,0)'],
  ]);
  ctx.fillRect(560, 300, 440, 260);
  ctx.restore();

  // ---- objects on the bench (bottoms around y=452)
  // three colored gears on a stand: crimson (small, I), teal (medium, II), gold (large, III)
  rr(ctx, 496, 448, 144, 8, 3, lin(ctx, 0, 448, 0, 456, [[0, '#7a4f2c'], [1, '#33200f']]), '#1a0f09', 1.5);
  ellipse(ctx, 560, 452, 62, 5, 'rgba(20,10,6,0.35)');
  drawGear(ctx, 606, 421, 27, 12, t * 0.12 + 0.3, { light: '#ffe9a8', mid: '#d9a441', dark: '#7a5418' }, { depth: 5.5, hole: 6, spokes: 5 });
  drawGear(ctx, 564, 428, 21, 10, t * -0.16 + 0.5, { light: '#8ff0e6', mid: '#23a39c', dark: '#0d5551' }, { depth: 4.5, hole: 5, spokes: 4 });
  drawGear(ctx, 526, 434, 15, 9, t * 0.22 + 0.1, { light: '#ff9d8c', mid: '#c43b3b', dark: '#6f1a1a' }, { depth: 3.5, hole: 4 });
  for (const [tx, ty, label] of [[526, 449, 'I'], [564, 448, 'II'], [606, 447, 'III']]) {
    rr(ctx, tx - 8, ty - 6, 16, 11, 2, 'rgba(24,14,9,0.9)', 'rgba(240,205,120,0.6)', 1);
    text(ctx, label, tx, ty, 'bold 8px Georgia', '#ffe9b0', 'center', 'middle');
  }

  // half-built clock movement
  ctx.save();
  ctx.translate(712, 430);
  ellipse(ctx, 0, 22, 38, 6, 'rgba(20,10,6,0.35)');
  circle(ctx, 0, 0, 30, lin(ctx, -30, -30, 30, 30, [[0, '#8a6a3b'], [0.5, '#5b431f'], [1, '#2e2110']]), '#1a0f09', 2.5);
  circle(ctx, 0, 0, 25, '#e6cf9f', '#5b431f', 2);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = '#4a3318';
    ctx.lineWidth = i % 3 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 22, Math.sin(a) * 22);
    ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
    ctx.stroke();
  }
  drawGear(ctx, -6, 3, 10, 8, t * 0.5, { light: '#ffe9a8', mid: '#d9a441', dark: '#7a5418' }, { depth: 2.5, hole: 2.5 });
  drawGear(ctx, 8, -6, 6, 7, -t * 0.7, { light: '#f0d190', mid: '#b98a34', dark: '#5b3a10' }, { depth: 1.6, hole: 1.5 });
  ctx.restore();

  // screwdriver, pliers, loose screws
  ctx.save();
  ctx.translate(650, 448);
  ctx.rotate(-0.25);
  rr(ctx, 0, -3, 24, 6, 3, lin(ctx, 0, -3, 0, 3, [[0, '#d47a3a'], [1, '#7a3a16']]), '#2f1508', 1.2);
  rr(ctx, 24, -1.5, 22, 3, 1, '#c9d0d8', '#4a5058', 1);
  ctx.restore();
  ctx.save();
  ctx.translate(764, 446);
  ctx.rotate(0.35);
  ctx.strokeStyle = '#aab2ba';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(26, -4);
  ctx.moveTo(0, 0);
  ctx.lineTo(26, 6);
  ctx.stroke();
  ctx.strokeStyle = '#c43b3b';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-12, -2);
  ctx.moveTo(0, 0);
  ctx.lineTo(-12, 4);
  ctx.stroke();
  ctx.restore();
  for (const [sx, sy] of [[688, 448], [698, 450], [742, 450], [676, 444]]) {
    circle(ctx, sx, sy, 2, '#c9d0d8', '#4a5058', 0.8);
  }
  // clockmaker's note
  ctx.save();
  if (state && !state.noteTaken) {
    const np = 0.72 + 0.28 * Math.sin(t * 3.2);
    ctx.fillStyle = rad(ctx, 806, 442, 4, 44, [[0, `rgba(255,228,160,${0.22 * np})`], [1, 'rgba(255,220,140,0)']]);
    ctx.fillRect(770, 416, 76, 56);
    drawLoreNote(ctx, 806, 442, 0.9, -0.08);
  } else {
    rr(ctx, 786, 441, 40, 10, 2, 'rgba(90,70,45,0.45)', 'rgba(40,28,18,0.5)', 1);
  }
  ctx.restore();

  // desk lamp
  ellipse(ctx, 830, 452, 28, 7, lin(ctx, 802, 445, 858, 459, [[0, '#ffe9a8'], [0.5, '#b98a34'], [1, '#5b3a10']]), '#2f1c08', 2);
  ctx.strokeStyle = lin(ctx, 812, 380, 848, 452, [[0, '#ffe9a8'], [0.5, '#b98a34'], [1, '#5b3a10']]);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(832, 446);
  ctx.lineTo(846, 412);
  ctx.lineTo(814, 386);
  ctx.stroke();
  ctx.lineCap = 'butt';
  circle(ctx, 846, 412, 5.5, '#d9a441', '#3a240c', 1.5);
  ctx.save();
  ctx.translate(806, 386);
  ctx.rotate(-0.55);
  ctx.beginPath();
  ctx.moveTo(-8, -10);
  ctx.lineTo(10, -22);
  ctx.lineTo(26, 8);
  ctx.lineTo(-4, 22);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, -8, -10, 26, 22, [[0, '#e8c07a'], [0.5, '#9a6a2c'], [1, '#4a2e10']]);
  ctx.fill();
  ctx.strokeStyle = '#2f1c08';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.max(0.35, Math.min(1, flicker));
  circle(ctx, 10, 14, 26, rad(ctx, 10, 14, 1, 28, [[0, 'rgba(255,220,150,0.85)'], [1, 'rgba(255,180,90,0)']]));
  ctx.restore();
  ctx.restore();

  // front lip of the bench top (in front of object bases)
  rr(ctx, 434, 464, 448, 16, 2, lin(ctx, 0, 464, 0, 480, [[0, '#a87443'], [0.35, '#7a4e2a'], [1, '#3b2313']]), '#1c0f09', 2.5);
  ctx.fillStyle = 'rgba(255,230,180,0.35)';
  ctx.fillRect(438, 466, 440, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(436, 480, 444, 4);
}

export function drawDoor(ctx, state, t) {
  const open = easeOutCubic(state.doorAnim || 0);
  const ox = 1094;
  const oy = 96;
  const ow = 164;
  const oh = 506;

  // shadow behind casing
  rr(ctx, 1080, 86, 200, 540, 8, 'rgba(0,0,0,0.45)');

  // casing (outer frame)
  rr(ctx, 1076, 72, 202, 544, 7, lin(ctx, 1076, 72, 1278, 616, [
    [0, '#6b4427'],
    [0.35, '#4a2c19'],
    [0.75, '#35200f'],
    [1, '#1c100a'],
  ]), '#150c08', 4);
  rr(ctx, 1082, 78, 190, 532, 4, null, 'rgba(255,210,150,0.24)', 1.5);

  // doorway
  ctx.save();
  roundRectPath(ctx, ox, oy, ow, oh, 4);
  ctx.clip();
  if (open > 0.001) {
    // dusk street beyond the door
    ctx.fillStyle = lin(ctx, 0, oy, 0, oy + oh, [
      [0, '#1a1e44'],
      [0.32, '#3d3a6b'],
      [0.58, '#a85a63'],
      [0.78, '#ee9a58'],
      [1, '#ffd48a'],
    ]);
    ctx.fillRect(ox, oy, ow, oh);
    // low sun
    ctx.save();
    ctx.shadowColor = 'rgba(255,220,150,0.9)';
    ctx.shadowBlur = 40;
    circle(ctx, ox + 92, oy + 356, 34, '#ffe4a8');
    ctx.restore();
    // warm horizon haze
    ctx.fillStyle = lin(ctx, 0, oy + 300, 0, oy + 430, [[0, 'rgba(255,190,110,0)'], [1, 'rgba(255,170,90,0.5)']]);
    ctx.fillRect(ox, oy + 300, ow, 130);
    // rooftops outside
    ctx.fillStyle = '#231a2d';
    for (const [rx, rw, rh] of [[ox - 6, 34, 62], [ox + 28, 30, 44], [ox + 58, 42, 76], [ox + 100, 30, 52], [ox + 132, 40, 68]]) {
      ctx.fillRect(rx, oy + oh - rh, rw, rh);
      ctx.beginPath();
      ctx.moveTo(rx - 3, oy + oh - rh);
      ctx.lineTo(rx + rw / 2, oy + oh - rh - 18);
      ctx.lineTo(rx + rw + 3, oy + oh - rh);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,205,110,0.95)';
    for (const [wx, wy] of [[ox + 16, oy + oh - 42], [ox + 72, oy + oh - 58], [ox + 80, oy + oh - 40], [ox + 114, oy + oh - 36], [ox + 146, oy + oh - 46]]) {
      ctx.fillRect(wx, wy, 5, 6);
    }
    // cobbled step
    ctx.fillStyle = '#3a2a34';
    ctx.fillRect(ox, oy + oh - 20, ow, 20);
    ctx.fillStyle = rad(ctx, ox + 92, oy + 360, 20, 260, [[0, 'rgba(255,215,140,0.45)'], [1, 'rgba(255,190,110,0)']]);
    ctx.fillRect(ox, oy, ow, oh);
  } else {
    ctx.fillStyle = '#0c0907';
    ctx.fillRect(ox, oy, ow, oh);
  }
  ctx.restore();

  // door leaf, hinged on the right (x = 1258)
  const hingeX = 1258;
  const sx = Math.max(0.1, 1 - 0.9 * open);
  ctx.save();
  ctx.translate(hingeX, 0);
  ctx.scale(sx, 1);
  ctx.translate(-hingeX, 0);

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = open > 0.01 ? 26 : 12;
  ctx.shadowOffsetX = open > 0.01 ? -14 : 0;
  rr(ctx, 1094, 96, 164, 506, 3, lin(ctx, 1094, 96, 1258, 602, [
    [0, '#6b4326'],
    [0.25, '#5a3620'],
    [0.6, '#472a17'],
    [1, '#2e1b0e'],
  ]), '#1a0f09', 3);
  ctx.restore();

  // wood grain
  ctx.save();
  rr(ctx, 1094, 96, 164, 506, 3);
  ctx.clip();
  ctx.strokeStyle = 'rgba(20,10,6,0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 13; i++) {
    ctx.beginPath();
    ctx.moveTo(1098 + i * 13, 96);
    ctx.bezierCurveTo(1112 + i * 12, 220, 1090 + i * 14, 420, 1110 + i * 13, 602);
    ctx.stroke();
  }
  ctx.restore();

  // inset panels: 2 columns x 3 rows
  const panels = [
    [1108, 148, 58, 106], [1176, 148, 68, 106],
    [1108, 268, 58, 122], [1176, 268, 68, 122],
    [1108, 404, 58, 156], [1176, 404, 68, 156],
  ];
  for (const [px, py, pw, ph] of panels) {
    rr(ctx, px, py, pw, ph, 5, lin(ctx, px, py, px + pw, py + ph, [[0, '#513019'], [0.5, '#3c2313'], [1, '#2a180d']]), '#1a0e08', 2.5);
    rr(ctx, px + 3, py + 3, pw - 6, ph - 6, 4, null, 'rgba(255,210,150,0.16)', 1.5);
    rr(ctx, px + 5, py + 5, pw - 10, ph - 10, 3, null, 'rgba(0,0,0,0.28)', 2);
  }
  // inner stile highlight
  ctx.fillStyle = 'rgba(255,215,160,0.18)';
  ctx.fillRect(1098, 104, 2, 490);

  // lock-status plaque near the top
  rr(ctx, 1138, 108, 84, 26, 5, lin(ctx, 0, 108, 0, 134, [[0, '#f0d07d'], [0.5, '#b98a34'], [1, '#6b4712']]), '#3a240c', 1.5);
  const leds = [
    { x: 1156, label: 'K', on: state.doorKey },
    { x: 1180, label: '#', on: state.doorCode },
    { x: 1204, label: 'G', on: state.doorCog },
  ];
  for (const led of leds) {
    ctx.save();
    if (led.on) {
      ctx.shadowColor = 'rgba(120,255,150,0.9)';
      ctx.shadowBlur = 10;
    }
    circle(ctx, led.x, 121, 8, led.on ? '#2fa85a' : '#5a2a20', '#2a180c', 1.5);
    ctx.restore();
    text(ctx, led.label, led.x, 121.5, 'bold 8px Verdana', led.on ? '#eafff0' : '#e0b9a0', 'center', 'middle');
  }

  // handle plate, lever and keyhole
  rr(ctx, 1104, 336, 22, 64, 6, lin(ctx, 1104, 336, 1126, 400, [[0, '#ffe9a8'], [0.3, '#d9a441'], [0.7, '#946422'], [1, '#5b3a10']]), '#3a240c', 2);
  circle(ctx, 1115, 358, 11, lin(ctx, 1104, 347, 1126, 369, [[0, '#fff0b8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3a240c', 2);
  // lever to the right
  rr(ctx, 1115, 354, 34, 8, 4, lin(ctx, 0, 354, 0, 362, [[0, '#ffe9a8'], [0.5, '#c9963e'], [1, '#6b4712']]), '#3a240c', 2);
  circle(ctx, 1115, 358, 4, '#6b4712');
  // keyhole
  circle(ctx, 1115, 386, 7, '#180f09', '#e0b05a', 1.5);
  ctx.fillStyle = '#180f09';
  ctx.beginPath();
  ctx.moveTo(1112.5, 385);
  ctx.lineTo(1117.5, 385);
  ctx.lineTo(1119, 394);
  ctx.lineTo(1111, 394);
  ctx.closePath();
  ctx.fill();
  if (state.doorKey) {
    // little inserted key head
    circle(ctx, 1111, 384, 5, lin(ctx, 1106, 379, 1116, 389, [[0, '#fff0b8'], [1, '#b98a34']]), '#3a240c', 1.2);
    rr(ctx, 1114, 383, 12, 4, 2, '#e8b34a', '#3a240c', 1);
  }

  // hinges (on the right side)
  for (const hy of [170, 346, 520]) {
    rr(ctx, 1246, hy, 12, 34, 3, lin(ctx, 1246, hy, 1258, hy + 34, [[0, '#f0d07d'], [0.5, '#b98a34'], [1, '#5b3a10']]), '#3a240c', 1.5);
    circle(ctx, 1252, hy + 8, 2, '#4a3110');
    circle(ctx, 1252, hy + 26, 2, '#4a3110');
  }
  ctx.restore();

  // inner bevel of the casing on top of the leaf edge
  rr(ctx, 1086, 82, 4, 526, 2, 'rgba(255,220,170,0.28)');
  rr(ctx, 1264, 82, 4, 526, 2, 'rgba(0,0,0,0.4)');
  rr(ctx, 1080, 74, 194, 5, 2, 'rgba(255,220,170,0.28)');

  // threshold
  rr(ctx, 1068, 600, 220, 16, 4, lin(ctx, 0, 600, 0, 616, [[0, '#8a5a32'], [0.45, '#5a3620'], [1, '#2a180e']]), '#150c08', 2.5);
  ctx.fillStyle = 'rgba(255,225,175,0.28)';
  ctx.fillRect(1074, 602, 208, 2);

  // light pouring out onto the floor when open
  if (open > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.55 * open;
    ctx.fillStyle = lin(ctx, 1100, 600, 700, 672, [
      [0, 'rgba(255,224,160,0.85)'],
      [0.5, 'rgba(255,180,100,0.4)'],
      [1, 'rgba(255,160,90,0)'],
    ]);
    ctx.beginPath();
    ctx.moveTo(1098, 604);
    ctx.lineTo(1258, 604);
    ctx.lineTo(1020, 672);
    ctx.lineTo(640, 672);
    ctx.closePath();
    ctx.fill();
    // warm bloom at the doorway
    ctx.globalAlpha = 0.6 * open;
    ctx.fillStyle = rad(ctx, 1176, 360, 10, 260, [[0, 'rgba(255,225,160,0.7)'], [1, 'rgba(255,190,110,0)']]);
    ctx.fillRect(940, 100, 340, 570);
    ctx.restore();
  }

  // subtle moving glint in the keyhole plate
  if (state.doorCog) {
    ctx.save();
    ctx.translate(1190, 200);
    ctx.rotate(t * 0.4);
    ctx.globalAlpha = 0.9;
    drawGear(ctx, 0, 0, 13, 10, 0, { light: '#ffe9a8', mid: '#d9a441', dark: '#7a5418' }, { depth: 3, hole: 3, spokes: 4 });
    ctx.restore();
  }
}
