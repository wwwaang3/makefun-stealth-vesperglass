// Tilted isometric 3D projection, world picking, and architectural geometry primitives.
import { ISO_CAMERA, VIEWPORT } from './config.js';

export function createIsoCamera(width = VIEWPORT.width, height = VIEWPORT.height) {
  return {
    width,
    height,
    halfWidth: ISO_CAMERA.halfWidth,
    halfHeight: ISO_CAMERA.halfHeight,
    zScale: ISO_CAMERA.zScale,
    originX: width * 0.5,
    originY: 96,
    zoom: 1,
    centerWx: 9.5,
    centerWy: 6.5,
    shakeX: 0,
    shakeY: 0,
  };
}

/**
 * Fits the entire palazzo wing + skiff dock cleanly into the viewport while preserving
 * generous lagoon canal framing and uncluttered top/bottom HUD clearance.
 */
export function fitLevelCamera(camera, bounds) {
  const minX = bounds.minX ?? 0;
  const maxX = bounds.maxX ?? 19;
  const minY = bounds.minY ?? 0;
  const maxY = bounds.maxY ?? 13;

  const corners = [
    [minX, minY, 0],
    [maxX, minY, 0],
    [maxX, maxY, 0],
    [minX, maxY, 0],
    [minX, minY, 1.5],
    [maxX, minY, 1.5],
  ];

  let spanMinX = Infinity;
  let spanMaxX = -Infinity;
  let spanMinY = Infinity;
  let spanMaxY = -Infinity;

  for (const [wx, wy, wz] of corners) {
    const px = (wx - wy) * camera.halfWidth;
    const py = (wx + wy) * camera.halfHeight - wz * camera.zScale;
    if (px < spanMinX) spanMinX = px;
    if (px > spanMaxX) spanMaxX = px;
    if (py < spanMinY) spanMinY = py;
    if (py > spanMaxY) spanMaxY = py;
  }

  const availW = camera.width - 110;
  const availH = camera.height - 144;
  const zoomX = availW / Math.max(1, spanMaxX - spanMinX);
  const zoomY = availH / Math.max(1, spanMaxY - spanMinY);
  const zoom = Math.min(1.16, Math.max(0.68, Math.min(zoomX, zoomY)));

  camera.zoom = zoom;
  camera.originX = camera.width * 0.5 - ((spanMinX + spanMaxX) * 0.5) * zoom;
  camera.originY = 58 + (availH - (spanMaxY - spanMinY) * zoom) * 0.5 - spanMinY * zoom;
  camera.centerWx = (minX + maxX) * 0.5;
  camera.centerWy = (minY + maxY) * 0.5;
}

export function projectIso(camera, wx, wy, wz = 0) {
  const z = camera.zoom;
  return {
    x: camera.originX + (wx - wy) * camera.halfWidth * z + camera.shakeX,
    y: camera.originY + ((wx + wy) * camera.halfHeight - wz * camera.zScale) * z + camera.shakeY,
  };
}

export function screenToWorld(camera, sx, sy) {
  const z = camera.zoom;
  const rx = (sx - camera.originX - camera.shakeX) / (camera.halfWidth * z);
  const ry = (sy - camera.originY - camera.shakeY) / (camera.halfHeight * z);
  return {
    wx: (rx + ry) * 0.5,
    wy: (ry - rx) * 0.5,
  };
}

export function traceIsoQuad(ctx, camera, p0, p1, p2, p3) {
  const a = projectIso(camera, p0[0], p0[1], p0[2] ?? 0);
  const b = projectIso(camera, p1[0], p1[1], p1[2] ?? 0);
  const c = projectIso(camera, p2[0], p2[1], p2[2] ?? 0);
  const d = projectIso(camera, p3[0], p3[1], p3[2] ?? 0);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.lineTo(d.x, d.y);
  ctx.closePath();
  return [a, b, c, d];
}

/**
 * Draws an extruded 3D isometric box with shaded top, south-east (+x) right face,
 * and south-west (+y) left face, plus crisp architectural top cornice highlight.
 */
export function drawIsoBox(ctx, camera, box, style) {
  const { x0, y0, x1, y1, z0 = 0, z1 = 1 } = box;
  const t00 = projectIso(camera, x0, y0, z1);
  const t10 = projectIso(camera, x1, y0, z1);
  const t11 = projectIso(camera, x1, y1, z1);
  const t01 = projectIso(camera, x0, y1, z1);
  const b10 = projectIso(camera, x1, y0, z0);
  const b11 = projectIso(camera, x1, y1, z0);
  const b01 = projectIso(camera, x0, y1, z0);

  // South-west face (facing +y, viewer left-bottom)
  ctx.beginPath();
  ctx.moveTo(t01.x, t01.y);
  ctx.lineTo(t11.x, t11.y);
  ctx.lineTo(b11.x, b11.y);
  ctx.lineTo(b01.x, b01.y);
  ctx.closePath();
  ctx.fillStyle = style.left;
  ctx.fill();

  // South-east face (facing +x, viewer right-bottom)
  ctx.beginPath();
  ctx.moveTo(t10.x, t10.y);
  ctx.lineTo(t11.x, t11.y);
  ctx.lineTo(b11.x, b11.y);
  ctx.lineTo(b10.x, b10.y);
  ctx.closePath();
  ctx.fillStyle = style.right;
  ctx.fill();

  // Top face
  ctx.beginPath();
  ctx.moveTo(t00.x, t00.y);
  ctx.lineTo(t10.x, t10.y);
  ctx.lineTo(t11.x, t11.y);
  ctx.lineTo(t01.x, t01.y);
  ctx.closePath();
  ctx.fillStyle = style.top;
  ctx.fill();

  if (style.rim) {
    ctx.strokeStyle = style.rim;
    ctx.lineWidth = style.rimWidth ?? 1.25;
    ctx.stroke();
  }

  if (style.edge) {
    ctx.strokeStyle = style.edge;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(t01.x, t01.y);
    ctx.lineTo(t11.x, t11.y);
    ctx.lineTo(t10.x, t10.y);
    ctx.moveTo(t11.x, t11.y);
    ctx.lineTo(b11.x, b11.y);
    ctx.stroke();
  }
}

/**
 * Draws a carved Venetian limestone column: chamfered plinth, fluted shaft, and capital.
 */
export function drawIsoColumn(ctx, camera, cx, cy, radius, height, style) {
  const r = radius;
  drawIsoBox(ctx, camera, {
    x0: cx - r,
    y0: cy - r,
    x1: cx + r,
    y1: cy + r,
    z0: 0,
    z1: 0.16,
  }, {
    top: style.plinthTop,
    left: style.left,
    right: style.right,
    rim: style.rim,
  });

  const shaftR = r * 0.72;
  drawIsoBox(ctx, camera, {
    x0: cx - shaftR,
    y0: cy - shaftR,
    x1: cx + shaftR,
    y1: cy + shaftR,
    z0: 0.16,
    z1: height - 0.18,
  }, {
    top: style.top,
    left: style.left,
    right: style.right,
    edge: style.edge,
  });

  drawIsoBox(ctx, camera, {
    x0: cx - r * 0.94,
    y0: cy - r * 0.94,
    x1: cx + r * 0.94,
    y1: cy + r * 0.94,
    z0: height - 0.18,
    z1: height,
  }, {
    top: style.capitalTop,
    left: style.left,
    right: style.right,
    rim: style.rim,
  });
}

/**
 * Draws a jewel-toned Murano stained-glass cover partition framed in dark bronze.
 * Visually unmistakable as crouch cover from isometric perspective.
 */
export function drawIsoStainedGlass(ctx, camera, panel, time) {
  const { x0, y0, x1, y1, z1 = 0.88, hue = 'sapphire' } = panel;
  const cx = (x0 + x1) * 0.5;
  const cy = (y0 + y1) * 0.5;
  const horizontal = (x1 - x0) >= (y1 - y0);

  const jewelColors = hue === 'emerald'
    ? ['#10b981', '#22e5a8', '#0ea5e9']
    : hue === 'ruby'
      ? ['#e11d48', '#f59e0b', '#be123c']
      : hue === 'amber'
        ? ['#f59e0b', '#fde047', '#d97706']
        : ['#2563eb', '#38bdf8', '#22d3ee'];

  // Subtle floor jewel spill on safe side
  const f0 = projectIso(camera, x0 - 0.25, y0 - 0.25, 0.01);
  const f1 = projectIso(camera, x1 + 0.25, y0 - 0.25, 0.01);
  const f2 = projectIso(camera, x1 + 0.25, y1 + 0.25, 0.01);
  const f3 = projectIso(camera, x0 - 0.25, y1 + 0.25, 0.01);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(f0.x, f0.y);
  ctx.lineTo(f1.x, f1.y);
  ctx.lineTo(f2.x, f2.y);
  ctx.lineTo(f3.x, f3.y);
  ctx.closePath();
  ctx.fillStyle = jewelColors[1];
  ctx.globalAlpha = 0.14 + 0.03 * Math.sin(time * 2.1 + cx);
  ctx.fill();
  ctx.restore();

  // Dark bronze base sill
  drawIsoBox(ctx, camera, { x0, y0, x1, y1, z0: 0, z1: 0.14 }, {
    top: '#2a3346',
    left: '#151b28',
    right: '#0e131e',
    rim: '#627391',
  });

  // Translucent jewel glass body with leaded pane ribs
  const pulse = 0.78 + 0.12 * Math.sin(time * 2.4 + cx * 0.7 + cy * 0.5);
  ctx.save();
  ctx.globalAlpha = pulse;
  drawIsoBox(ctx, camera, { x0, y0, x1, y1, z0: 0.14, z1: z1 - 0.08 }, {
    top: jewelColors[1],
    left: jewelColors[0],
    right: jewelColors[2],
    rim: '#d6f5ff',
    rimWidth: 1.35,
  });
  ctx.restore();

  // Wrought-iron top rail & vertical mullions
  drawIsoBox(ctx, camera, { x0, y0, x1, y1, z0: z1 - 0.08, z1 }, {
    top: '#34415a',
    left: '#171e2d',
    right: '#101521',
    rim: '#8da4cc',
    rimWidth: 1.1,
  });

  ctx.save();
  ctx.strokeStyle = '#121824';
  ctx.lineWidth = Math.max(1.2, 1.8 * camera.zoom);
  const panes = 3;
  for (let i = 1; i < panes; i += 1) {
    const t = i / panes;
    const mx = horizontal ? x0 + (x1 - x0) * t : x1;
    const my = horizontal ? y1 : y0 + (y1 - y0) * t;
    const bot = projectIso(camera, mx, my, 0.14);
    const top = projectIso(camera, mx, my, z1 - 0.06);
    ctx.beginPath();
    ctx.moveTo(bot.x, bot.y);
    ctx.lineTo(top.x, top.y);
    ctx.stroke();
  }
  ctx.restore();
}
