// Composes every layer of the single-room scene, back to front.
import {
  W, SCENE_H, drawWall, drawFloor, drawRug, drawWindow, drawDust, drawVignette, drawHover,
} from './render.js';
import {
  drawBookshelf, drawClock, drawPainting, drawPegboard, drawSafe, drawKeypad,
} from './fixtures.js';
import { drawWorkbench, drawDoor } from './furniture.js';

export function drawRoom(ctx, state, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, SCENE_H);
  ctx.clip();

  drawWall(ctx);
  drawWindow(ctx, t);
  drawFloor(ctx);
  drawRug(ctx);
  drawBookshelf(ctx, state);
  drawClock(ctx, t);
  drawPainting(ctx);
  drawPegboard(ctx);
  drawSafe(ctx, state, t);
  drawKeypad(ctx, state);
  drawWorkbench(ctx, state, t);
  drawDoor(ctx, state, t);
  drawDust(ctx, t);
  drawVignette(ctx);

  ctx.restore();
}

export function drawRoomHover(ctx, spot, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, SCENE_H);
  ctx.clip();
  drawHover(ctx, spot, t);
  ctx.restore();
}
