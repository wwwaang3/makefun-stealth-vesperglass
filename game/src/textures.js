// Procedural offscreen textures: Venetian diamond marble inlay, canal ripple tiles, and crimson carpet weave.
import { PALETTE } from './config.js';
import { hash2D } from './random.js';

function makeOffscreen(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function createProceduralTextures() {
  const marble = buildMarbleTile();
  const carpet = buildCarpetTile();
  const water = buildCanalWaterTile();
  const masonry = buildMasonryTile();
  return { marble, carpet, water, masonry };
}

function buildMarbleTile() {
  const c = makeOffscreen(128, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = PALETTE.marbleShadow;
  ctx.fillRect(0, 0, 128, 128);

  // Subtle checkerboard Venetian diamond pattern
  ctx.fillStyle = PALETTE.marbleShadowAlt;
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(128, 64);
  ctx.lineTo(64, 128);
  ctx.lineTo(0, 64);
  ctx.closePath();
  ctx.fill();

  // Delicate marble veins
  ctx.strokeStyle = 'rgba(130, 165, 224, 0.07)';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 7; i += 1) {
    const sx = hash2D(i, 3, 19) * 128;
    const sy = hash2D(i, 9, 31) * 128;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(
      sx + 26,
      sy - 14,
      sx + 48,
      sy + 22,
      sx + 80,
      sy + 8,
    );
    ctx.stroke();
  }

  // Gold filigree corner points
  ctx.strokeStyle = 'rgba(207, 162, 77, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(1.5, 1.5, 125, 125);
  return c;
}

function buildCarpetTile() {
  const c = makeOffscreen(96, 96);
  const ctx = c.getContext('2d');
  ctx.fillStyle = PALETTE.carpetCrimson;
  ctx.fillRect(0, 0, 96, 96);

  ctx.fillStyle = 'rgba(148, 30, 50, 0.55)';
  for (let y = 0; y < 96; y += 16) {
    for (let x = 0; x < 96; x += 16) {
      if (((x + y) / 16) % 2 === 0) ctx.fillRect(x, y, 16, 16);
    }
  }

  ctx.strokeStyle = 'rgba(232, 186, 86, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, 10);
  ctx.lineTo(86, 48);
  ctx.lineTo(48, 86);
  ctx.lineTo(10, 48);
  ctx.closePath();
  ctx.stroke();
  return c;
}

function buildCanalWaterTile() {
  const c = makeOffscreen(192, 192);
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 192, 192);
  grad.addColorStop(0, PALETTE.lagoonDeep);
  grad.addColorStop(0.5, PALETTE.lagoonMid);
  grad.addColorStop(1, PALETTE.lagoonDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 192, 192);

  for (let i = 0; i < 24; i += 1) {
    const x = hash2D(i, 11, 77) * 192;
    const y = hash2D(i, 23, 91) * 192;
    const w = 18 + hash2D(i, 37, 13) * 34;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(65, 138, 196, 0.22)' : 'rgba(24, 62, 102, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w * 0.5, y - 3, x + w, y);
    ctx.stroke();
  }
  return c;
}

function buildMasonryTile() {
  const c = makeOffscreen(96, 96);
  const ctx = c.getContext('2d');
  ctx.fillStyle = PALETTE.wallLeft;
  ctx.fillRect(0, 0, 96, 96);
  ctx.strokeStyle = 'rgba(10, 15, 24, 0.45)';
  ctx.lineWidth = 1.5;
  for (let row = 0; row < 4; row += 1) {
    const y = row * 24;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(96, y);
    ctx.stroke();
    const offset = (row % 2) * 24;
    for (let col = 0; col < 3; col += 1) {
      const x = (col * 48 + offset) % 96;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 24);
      ctx.stroke();
    }
  }
  return c;
}
