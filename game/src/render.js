// Layered 3D isometric renderer: moonlit lagoon, raycast vision cones, painter-sorted architecture, and badges.
import {
  drawBell,
  drawCanalSkiff,
  drawLastSeenGhost,
  drawMarble,
  drawRelic,
  drawSconce,
  drawSteamValve,
  drawThief,
  drawWatchman,
} from './actors.js';
import {
  createIsoCamera,
  drawIsoBox,
  drawIsoColumn,
  drawIsoStainedGlass,
  fitLevelCamera,
  projectIso,
} from './camera3d.js';
import { PALETTE, SANS_FONT, VIEWPORT } from './config.js';
import { drawCaughtOverlay, drawHud, drawPauseOverlay, drawTitleOverlay, drawVictoryOverlay } from './hud.js';
import { createProceduralTextures } from './textures.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_VICTORY = 'victory';
export const SCREEN_CAUGHT = 'caught';

function drawIsoCirclePath(ctx, camera, cx, cy, r, wz = 0.02, segments = 28) {
  ctx.beginPath();
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    const p = projectIso(camera, cx + Math.cos(a) * r, cy + Math.sin(a) * r, wz);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
}

function drawWallSegment(ctx, camera, seg, time) {
  drawIsoBox(ctx, camera, seg, {
    top: PALETTE.wallTop,
    left: PALETTE.wallLeft,
    right: PALETTE.wallRight,
    rim: PALETTE.wallCornice,
    rimWidth: 1.25,
    edge: 'rgba(10, 14, 24, 0.55)',
  });

  // Tall back gallery arched windows with subtle warm interior moonlight glow
  if (seg.archWindows && seg.z1 > 1.3) {
    const z = camera.zoom;
    const horiz = (seg.x1 - seg.x0) >= (seg.y1 - seg.y0);
    const wx = horiz ? (seg.x0 + seg.x1) * 0.5 : seg.x1;
    const wy = horiz ? seg.y1 : (seg.y0 + seg.y1) * 0.5;
    const p = projectIso(camera, wx, wy, 0.85);
    const pulse = 0.55 + 0.15 * Math.sin(time * 1.8 + wx + wy);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 7 * z, 11 * z, horiz ? -0.35 : 0.35, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 206, 112, ${pulse})`;
    ctx.fill();
    ctx.strokeStyle = '#6c7e9e';
    ctx.lineWidth = 1.4 * z;
    ctx.stroke();
    ctx.restore();
  }
}

function drawFurnace(ctx, camera, f, time) {
  drawIsoBox(ctx, camera, { x0: f.x0, y0: f.y0, x1: f.x1, y1: f.y1, z0: 0, z1: f.z1 }, {
    top: '#382125',
    left: PALETTE.furnaceBrick,
    right: '#2d1418',
    rim: '#824642',
    rimWidth: 1.3,
  });
  const cx = (f.x0 + f.x1) * 0.5;
  const cy = f.y1;
  const ember = projectIso(camera, cx, cy, 0.45);
  const z = camera.zoom;
  const flicker = 0.85 + 0.15 * Math.sin(time * 11 + cx);
  const glow = ctx.createRadialGradient(ember.x, ember.y, 2 * z, ember.x, ember.y, 16 * z * flicker);
  glow.addColorStop(0, '#fff3b0');
  glow.addColorStop(0.45, PALETTE.furnaceEmber);
  glow.addColorStop(1, 'rgba(255, 100, 30, 0)');
  ctx.save();
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(ember.x, ember.y, 16 * z * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSteamCloud(ctx, camera, cloud, time) {
  const z = camera.zoom;
  const fade = Math.min(1, cloud.timer / 1.4);
  ctx.save();
  ctx.globalAlpha = fade * 0.96;

  // Floor vapor boundary ring showing exact cone-blocking footprint
  drawIsoCirclePath(ctx, camera, cloud.x, cloud.y, cloud.radius * 0.92, 0.03);
  ctx.fillStyle = 'rgba(222, 238, 255, 0.28)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(240, 250, 255, 0.72)';
  ctx.lineWidth = 1.8 * z;
  ctx.setLineDash([5 * z, 4 * z]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Dense billowing layered 3D cream-white & pale-gold steam puffs
  const puffs = 9;
  for (let i = 0; i < puffs; i += 1) {
    const angle = (i / puffs) * Math.PI * 2 + time * 0.45;
    const dist = i === 0 ? 0 : cloud.radius * (i % 2 === 0 ? 0.48 : 0.30);
    const px = cloud.x + Math.cos(angle) * dist;
    const py = cloud.y + Math.sin(angle) * dist;
    const pz = 0.24 + (i % 3) * 0.24 + Math.sin(time * 2.4 + i) * 0.06;
    const pos = projectIso(camera, px, py, pz);
    const rad = (i === 0 ? 31 : 22) * z;
    const grad = ctx.createRadialGradient(pos.x - 4 * z, pos.y - 4 * z, 2 * z, pos.x, pos.y, rad);
    grad.addColorStop(0, 'rgba(255, 252, 240, 0.94)');
    grad.addColorStop(0.55, 'rgba(218, 234, 248, 0.68)');
    grad.addColorStop(1, 'rgba(180, 210, 238, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const camera = createIsoCamera(VIEWPORT.width, VIEWPORT.height);
  const textures = createProceduralTextures();
  let lastWingId = -1;

  function resizeIfNeeded() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = VIEWPORT.width * dpr;
    const targetH = VIEWPORT.height * dpr;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    return dpr;
  }

  function drawLagoonWater(time, state) {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEWPORT.height);
    grad.addColorStop(0, '#07162a');
    grad.addColorStop(0.5, '#0c233c');
    grad.addColorStop(1, '#061324');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEWPORT.width, VIEWPORT.height);

    // Moonlit shimmer corridor across the Venetian lagoon
    const moon = ctx.createRadialGradient(250, 140, 20, 250, 140, 480);
    moon.addColorStop(0, 'rgba(98, 168, 236, 0.24)');
    moon.addColorStop(0.5, 'rgba(42, 108, 168, 0.12)');
    moon.addColorStop(1, 'rgba(12, 34, 62, 0)');
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, VIEWPORT.width, VIEWPORT.height);

    const lowerGlow = ctx.createRadialGradient(960, 560, 20, 960, 560, 360);
    lowerGlow.addColorStop(0, 'rgba(34, 212, 168, 0.12)');
    lowerGlow.addColorStop(1, 'rgba(10, 30, 50, 0)');
    ctx.fillStyle = lowerGlow;
    ctx.fillRect(0, 0, VIEWPORT.width, VIEWPORT.height);

    // Shimmering Venetian canal ripple arcs across the entire lagoon
    ctx.save();
    for (let i = 0; i < 64; i += 1) {
      const seed = (i + 1) * 47.31;
      const rx = ((seed * 137.5 + time * (6 + (i % 4) * 2.5)) % (VIEWPORT.width + 120)) - 60;
      const ry = ((seed * 89.7) % (VIEWPORT.height - 60)) + 30;
      const w = 26 + (i % 5) * 16;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(116, 198, 246, 0.22)' : 'rgba(54, 128, 184, 0.24)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + w * 0.5, ry - 2.6 * Math.sin(time * 1.4 + i), rx + w, ry);
      ctx.stroke();
    }

    // Venetian wooden canal mooring posts (bricole) in surrounding lagoon water
    const lvl = state.level;
    const pilings = [
      [-1.5, 4.5],
      [-1.5, 10.2],
      [6.5, lvl.rows + 1.4],
      [13.5, lvl.rows + 1.4],
      [lvl.cols + 1.6, 4.5],
    ];
    const z = camera.zoom;
    for (let i = 0; i < pilings.length; i += 1) {
      const [wx, wy] = pilings[i];
      const base = projectIso(camera, wx, wy, -0.15);
      const top = projectIso(camera, wx, wy, 0.65);

      // Waterline ripple ring around piling
      drawIsoCirclePath(ctx, camera, wx, wy, 0.42 + Math.sin(time * 1.8 + i) * 0.05, -0.14, 18);
      ctx.strokeStyle = 'rgba(98, 184, 232, 0.28)';
      ctx.lineWidth = 1.2 * z;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.lineTo(top.x, top.y);
      ctx.strokeStyle = '#3b291e';
      ctx.lineWidth = 6 * z;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = '#cfa04c';
      ctx.lineWidth = 1.5 * z;
      ctx.beginPath();
      ctx.moveTo(top.x - 3 * z, top.y + 4 * z);
      ctx.lineTo(top.x + 3 * z, top.y + 4 * z);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPalazzoFoundationAndFloor(state) {
    const lvl = state.level;

    // Submerged canal stone plinth under the palazzo island
    drawIsoBox(ctx, camera, { x0: 0, y0: 0, x1: lvl.cols, y1: lvl.rows, z0: -0.45, z1: 0 }, {
      top: PALETTE.marbleShadow,
      left: '#18243a',
      right: '#101929',
      rim: '#415a82',
      rimWidth: 1.8,
    });

    // Marble checkerboard tiles & gold Venetian diamond grid
    const p00 = projectIso(camera, 0, 0, 0);
    const p10 = projectIso(camera, lvl.cols, 0, 0);
    const p11 = projectIso(camera, lvl.cols, lvl.rows, 0);
    const p01 = projectIso(camera, 0, lvl.rows, 0);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p00.x, p00.y);
    ctx.lineTo(p10.x, p10.y);
    ctx.lineTo(p11.x, p11.y);
    ctx.lineTo(p01.x, p01.y);
    ctx.closePath();
    ctx.clip();

    // Subtle procedural marble tile pattern overlay
    const pattern = ctx.createPattern(textures.marble, 'repeat');
    if (pattern) {
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = pattern;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Alternating faint marble tile diamonds for spatial depth
    for (let gx = 0; gx < lvl.cols; gx += 1) {
      for (let gy = 0; gy < lvl.rows; gy += 1) {
        if ((gx + gy) % 2 === 0) continue;
        const a = projectIso(camera, gx, gy, 0);
        const b = projectIso(camera, gx + 1, gy, 0);
        const c = projectIso(camera, gx + 1, gy + 1, 0);
        const d = projectIso(camera, gx, gy + 1, 0);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.closePath();
        ctx.fillStyle = 'rgba(32, 48, 82, 0.34)';
        ctx.fill();
      }
    }

    // Floor grid seams
    ctx.strokeStyle = 'rgba(116, 152, 212, 0.14)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= lvl.cols; gx += 1) {
      const a = projectIso(camera, gx, 0, 0);
      const b = projectIso(camera, gx, lvl.rows, 0);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (let gy = 0; gy <= lvl.rows; gy += 1) {
      const a = projectIso(camera, 0, gy, 0);
      const b = projectIso(camera, lvl.cols, gy, 0);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Crimson Venetian carpet runners with gold borders
    for (const cp of lvl.carpets) {
      const a = projectIso(camera, cp.x0, cp.y0, 0.005);
      const b = projectIso(camera, cp.x1, cp.y0, 0.005);
      const c = projectIso(camera, cp.x1, cp.y1, 0.005);
      const d = projectIso(camera, cp.x0, cp.y1, 0.005);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.lineTo(d.x, d.y);
      ctx.closePath();
      ctx.fillStyle = PALETTE.carpetCrimson;
      ctx.fill();
      ctx.strokeStyle = PALETTE.carpetGoldTrim;
      ctx.lineWidth = 1.6 * camera.zoom;
      ctx.stroke();
    }

    // Warm sconce & furnace floor light pools (High-contrast Light vs Safe Shadow!)
    for (const s of state.sconces) {
      if (!s.lit) continue;
      const center = projectIso(camera, s.x, s.y, 0.01);
      const rx = s.radius * camera.halfWidth * 1.40 * camera.zoom;
      const ry = s.radius * camera.halfHeight * 1.40 * camera.zoom;
      ctx.save();
      ctx.translate(center.x, center.y);
      ctx.scale(1, ry / Math.max(1, rx));
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
      g.addColorStop(0, 'rgba(255, 222, 118, 0.50)');
      g.addColorStop(0.52, 'rgba(252, 186, 64, 0.22)');
      g.addColorStop(1, 'rgba(248, 176, 56, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const f of lvl.furnaces) {
      const cx = (f.x0 + f.x1) * 0.5;
      const cy = (f.y0 + f.y1) * 0.5;
      const center = projectIso(camera, cx, cy, 0.01);
      const rx = 2.9 * camera.halfWidth * 1.3 * camera.zoom;
      const ry = 2.9 * camera.halfHeight * 1.3 * camera.zoom;
      ctx.save();
      ctx.translate(center.x, center.y);
      ctx.scale(1, ry / Math.max(1, rx));
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
      g.addColorStop(0, 'rgba(255, 130, 56, 0.35)');
      g.addColorStop(1, 'rgba(255, 110, 40, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Snuffed sconce cool indigo ring indicator
    for (const s of state.sconces) {
      if (s.lit) continue;
      drawIsoCirclePath(ctx, camera, s.x, s.y, 1.3, 0.01);
      ctx.strokeStyle = 'rgba(84, 175, 240, 0.25)';
      ctx.lineWidth = 1.2 * camera.zoom;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  function drawVisionCones(state) {
    const z = camera.zoom;
    for (const g of state.guards) {
      if (!g.cone || g.cone.length < 3) continue;
      const isAlert = g.suspicion >= 72 || g.aiState === 'ALERTED';
      const isWary = !isAlert && (g.suspicion >= 30 || g.aiState === 'LURED' || g.aiState === 'RELIGHT' || g.aiState === 'SEARCH');

      const fill = isAlert
        ? PALETTE.coneAlertFill
        : isWary
          ? PALETTE.coneWaryFill
          : PALETTE.coneQuietFill;
      const edge = isAlert
        ? PALETTE.coneAlertEdge
        : isWary
          ? PALETTE.coneWaryEdge
          : PALETTE.coneQuietEdge;

      const origin = projectIso(camera, g.x, g.y, 0.03);
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < g.cone.length; i += 1) {
        const pt = projectIso(camera, g.cone[i].x, g.cone[i].y, 0.03);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();

      // Radial light falloff inside exact raycast silhouette
      const outerR = g.range * camera.halfWidth * 1.45 * z;
      const grad = ctx.createRadialGradient(origin.x, origin.y, 4 * z, origin.x, origin.y, outerR);
      grad.addColorStop(0, isAlert ? 'rgba(255, 92, 103, 0.56)' : isWary ? 'rgba(255, 148, 52, 0.48)' : 'rgba(255, 206, 84, 0.42)');
      grad.addColorStop(0.75, fill);
      grad.addColorStop(1, isAlert ? 'rgba(239, 58, 68, 0.18)' : 'rgba(246, 186, 62, 0.12)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Crisp luminous clipped edge boundary (highlights pillar & steam slices!)
      ctx.strokeStyle = edge;
      ctx.lineWidth = (isAlert ? 2.2 : 1.7) * z;
      ctx.stroke();

      // Subtle inner scan arc ribs for depth
      ctx.clip();
      ctx.strokeStyle = isAlert ? 'rgba(255, 160, 165, 0.25)' : 'rgba(255, 232, 160, 0.20)';
      ctx.lineWidth = 1.0 * z;
      for (const ringR of [2.1, 4.0]) {
        drawIsoCirclePath(ctx, camera, g.x, g.y, ringR, 0.03);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawAcousticWaves(state) {
    const z = camera.zoom;
    ctx.save();
    for (const r of state.ripples) {
      drawIsoCirclePath(ctx, camera, r.x, r.y, r.radius, 0.04);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = r.alpha * (r.kind === 'guardStep' ? 0.68 : 0.86);
      ctx.lineWidth = (r.kind === 'bell' ? 3.2 : r.kind === 'marble' ? 2.4 : 1.8) * z;
      ctx.stroke();

      // Second inner concentric ripple for unmistakable acoustic feedback
      if (r.radius > 0.45 && (r.kind === 'guardStep' || r.kind === 'marble' || r.kind === 'bell')) {
        drawIsoCirclePath(ctx, camera, r.x, r.y, r.radius * 0.62, 0.04);
        ctx.globalAlpha = r.alpha * 0.42;
        ctx.lineWidth = 1.2 * z;
        ctx.stroke();
      }
    }

    if (state.lastBellPulse) {
      const b = state.lastBellPulse;
      drawIsoCirclePath(ctx, camera, b.x, b.y, b.radius, 0.06, 36);
      ctx.globalAlpha = b.alpha * 0.65;
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 4.2 * z;
      ctx.stroke();
    }
    if (state.bellMaskTimer > 0 && state.bells.length > 0) {
      for (const bell of state.bells) {
        const waveR = 1.4 + ((state.time * 2.8) % 4.2);
        const fade = 1 - (waveR - 1.4) / 4.2;
        drawIsoCirclePath(ctx, camera, bell.x, bell.y, waveR, 0.05, 36);
        ctx.globalAlpha = fade * 0.68;
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 3.0 * z;
        ctx.stroke();

        drawIsoCirclePath(ctx, camera, bell.x, bell.y, waveR * 0.65, 0.05, 32);
        ctx.globalAlpha = fade * 0.45;
        ctx.strokeStyle = PALETTE.thiefRim;
        ctx.lineWidth = 2.0 * z;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawDepthSortedEntities(state) {
    const lvl = state.level;
    const drawList = [];

    // Split long walls into ~2.0 tile segments so painter's sort around corners is exact
    for (const w of lvl.walls) {
      const dx = w.x1 - w.x0;
      const dy = w.y1 - w.y0;
      const steps = Math.max(1, Math.ceil(Math.max(dx, dy) / 2.2));
      for (let i = 0; i < steps; i += 1) {
        const sx0 = dx >= dy ? w.x0 + (dx * i) / steps : w.x0;
        const sx1 = dx >= dy ? w.x0 + (dx * (i + 1)) / steps : w.x1;
        const sy0 = dy > dx ? w.y0 + (dy * i) / steps : w.y0;
        const sy1 = dy > dx ? w.y0 + (dy * (i + 1)) / steps : w.y1;
        const seg = {
          x0: sx0,
          y0: sy0,
          x1: sx1,
          y1: sy1,
          z0: 0,
          z1: w.z1,
          archWindows: w.archWindows && i % 2 === 1,
        };
        const depth = (sx0 + sx1) * 0.5 + (sy0 + sy1) * 0.5;
        drawList.push({ depth, fn: () => drawWallSegment(ctx, camera, seg, state.time) });
      }
    }

    for (const p of lvl.pillars) {
      const depth = p.cx + p.cy;
      drawList.push({
        depth,
        fn: () => drawIsoColumn(ctx, camera, p.cx, p.cy, p.r, p.z1, {
          top: PALETTE.pillarTop,
          plinthTop: '#3e4e6e',
          capitalTop: '#4c5f85',
          left: PALETTE.pillarLeft,
          right: PALETTE.pillarRight,
          rim: '#697fa8',
          edge: 'rgba(10, 14, 24, 0.5)',
        }),
      });
    }

    for (const g of lvl.stainedGlass) {
      const depth = (g.x0 + g.x1) * 0.5 + (g.y0 + g.y1) * 0.5;
      drawList.push({ depth, fn: () => drawIsoStainedGlass(ctx, camera, g, state.time) });
    }

    for (const f of lvl.furnaces) {
      const depth = (f.x0 + f.x1) * 0.5 + (f.y0 + f.y1) * 0.5;
      drawList.push({ depth, fn: () => drawFurnace(ctx, camera, f, state.time) });
    }

    for (const s of state.sconces) {
      drawList.push({ depth: s.x + s.y + 0.05, fn: () => drawSconce(ctx, camera, s, state.time) });
    }

    for (const v of state.steamValves) {
      drawList.push({ depth: v.x + v.y + 0.05, fn: () => drawSteamValve(ctx, camera, v, state.time) });
    }

    for (const b of state.bells) {
      drawList.push({ depth: b.x + b.y + 0.05, fn: () => drawBell(ctx, camera, b, state.time) });
    }

    for (const r of state.relics) {
      drawList.push({ depth: r.x + r.y + 0.04, fn: () => drawRelic(ctx, camera, r, state.time) });
    }

    if (state.lastSeen) {
      drawList.push({
        depth: state.lastSeen.x + state.lastSeen.y + 0.08,
        fn: () => drawLastSeenGhost(ctx, camera, state.lastSeen, state.time),
      });
    }

    for (const m of state.marbles) {
      drawList.push({ depth: m.x + m.y + 0.1, fn: () => drawMarble(ctx, camera, m) });
    }

    for (const g of state.guards) {
      drawList.push({ depth: g.x + g.y + 0.12, fn: () => drawWatchman(ctx, camera, g, state.time) });
    }

    drawList.push({
      depth: state.player.x + state.player.y + 0.12,
      fn: () => drawThief(ctx, camera, state.player, state.time),
    });

    for (const cloud of state.steamClouds) {
      drawList.push({
        depth: cloud.x + cloud.y + 0.38,
        fn: () => drawSteamCloud(ctx, camera, cloud, state.time),
      });
    }

    const allRelics = state.relics.every((r) => r.collected);
    drawList.push({
      depth: lvl.skiffExit.skiffX + lvl.skiffExit.skiffY + 0.1,
      fn: () => drawCanalSkiff(ctx, camera, lvl.skiffExit, allRelics, state.time),
    });

    drawList.sort((a, b) => a.depth - b.depth);
    for (let i = 0; i < drawList.length; i += 1) drawList[i].fn();
  }

  function drawDiegeticBadges(state, screen) {
    if (screen === SCREEN_TITLE) return;
    const z = camera.zoom;
    const badges = [];

    if (screen === SCREEN_VICTORY) {
      const skiffPt = projectIso(camera, state.level.skiffExit.skiffX, state.level.skiffExit.skiffY, 0.65);
      badges.push({
        ax: skiffPt.x,
        ay: skiffPt.y - 26 * z,
        x: skiffPt.x,
        y: skiffPt.y - 26 * z,
        text: 'CANAL EXIT · EXTRACTED',
        bg: 'rgba(10, 52, 40, 0.94)',
        border: PALETTE.skiffLantern,
        color: '#b8ffea',
        priority: 4,
      });
    } else {
      // Thief cover badge anchored cleanly BELOW player footprint so it never clashes with overhead alerts
      if (state.player.inCover) {
        const pt = projectIso(camera, state.player.x, state.player.y, 0);
        badges.push({
          ax: pt.x,
          ay: pt.y + 24 * z,
          x: pt.x,
          y: pt.y + 24 * z,
          text: 'HIDDEN · COVER',
          bg: 'rgba(10, 38, 46, 0.92)',
          border: PALETTE.thiefRim,
          color: '#a8fff7',
          priority: 5,
        });
      }

      // Guard alertness & AI badges anchored cleanly ABOVE each distinct watchman
      for (const g of state.guards) {
        const pt = projectIso(camera, g.x, g.y, 0.95);
        const baseY = pt.y - 26 * z;
        if (g.suspicion >= 72 || g.aiState === 'ALERTED') {
          const pct = Math.min(99, Math.round(g.suspicion));
          badges.push({
            ax: pt.x,
            ay: baseY,
            x: pt.x,
            y: baseY,
            text: `${pct}% ALERTED ↓`,
            bg: 'rgba(66, 12, 18, 0.94)',
            border: PALETTE.crimson,
            color: '#ffd5d8',
            priority: 6,
          });
        } else if (g.suspicion >= 30) {
          const pct = Math.round(g.suspicion);
          badges.push({
            ax: pt.x,
            ay: baseY,
            x: pt.x,
            y: baseY,
            text: `${pct}% WARY ?`,
            bg: 'rgba(54, 28, 8, 0.92)',
            border: PALETTE.gold,
            color: '#ffe8a8',
            priority: 5,
          });
        } else if (g.aiState === 'RELIGHT') {
          badges.push({
            ax: pt.x,
            ay: baseY,
            x: pt.x,
            y: baseY,
            text: 'RELIGHT',
            bg: 'rgba(42, 28, 12, 0.92)',
            border: '#fbbf24',
            color: '#fde68a',
            priority: 4,
          });
        } else if (g.aiState === 'LURED') {
          badges.push({
            ax: pt.x,
            ay: baseY,
            x: pt.x,
            y: baseY,
            text: 'LURED ?',
            bg: 'rgba(18, 36, 54, 0.92)',
            border: '#54f0e8',
            color: '#bdf9ff',
            priority: 3,
          });
        }
      }

      if (state.lastSeen) {
        const pt = projectIso(camera, state.lastSeen.x, state.lastSeen.y, 0.85);
        badges.push({
          ax: pt.x,
          ay: pt.y - 24 * z,
          x: pt.x,
          y: pt.y - 24 * z,
          text: 'LAST SEEN',
          bg: 'rgba(11, 34, 42, 0.90)',
          border: PALETTE.ghostTeal,
          color: '#a8fff7',
          priority: 4,
        });
      }

      if (state.bellMaskTimer > 0 && state.bells.length > 0) {
        const b = state.bells[0];
        const pt = projectIso(camera, b.x, b.y, 0.95);
        badges.push({
          ax: pt.x,
          ay: pt.y - 24 * z,
          x: pt.x,
          y: pt.y - 24 * z,
          text: 'BELL MASK',
          bg: 'rgba(44, 34, 12, 0.92)',
          border: PALETTE.gold,
          color: '#ffefba',
          priority: 3,
        });
      }

      // Emerald Canal Skiff Exit beacon
      const allRelics = state.relics.every((r) => r.collected);
      const skiffPt = projectIso(camera, state.level.skiffExit.skiffX, state.level.skiffExit.skiffY, 0.65);
      badges.push({
        ax: skiffPt.x,
        ay: skiffPt.y - 28 * z,
        x: skiffPt.x,
        y: skiffPt.y - 28 * z,
        text: allRelics ? 'CANAL EXIT · OPEN' : 'CANAL EXIT',
        bg: allRelics ? 'rgba(10, 52, 40, 0.95)' : 'rgba(10, 32, 34, 0.90)',
        border: PALETTE.skiffLantern,
        color: '#b8ffea',
        priority: 4,
      });
    }

    // 2D bounding-box pill repulsion solver so zero badges ever touch or overlap
    ctx.save();
    ctx.font = `700 11px ${SANS_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const h = 21;
    const padX = 10;
    const padY = 8;
    for (const badge of badges) {
      badge.w = ctx.measureText(badge.text).width + 16;
      badge.x = Math.max(badge.w * 0.5 + 14, Math.min(VIEWPORT.width - badge.w * 0.5 - 14, badge.x));
      badge.y = Math.max(66, Math.min(VIEWPORT.height - 74, badge.y));
    }

    badges.sort((a, b) => b.priority - a.priority);
    for (let iter = 0; iter < 12; iter += 1) {
      for (let i = 0; i < badges.length; i += 1) {
        for (let j = i + 1; j < badges.length; j += 1) {
          const a = badges[i];
          const b = badges[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const ox = (a.w + b.w) * 0.5 + padX - Math.abs(dx);
          const oy = h + padY - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            if (oy <= ox * 0.85) {
              const dirY = dy >= 0 ? 1 : -1;
              a.y -= dirY * oy * 0.25;
              b.y += dirY * oy * 0.75;
            } else {
              const dirX = dx >= 0 ? 1 : -1;
              a.x -= dirX * ox * 0.25;
              b.x += dirX * ox * 0.75;
            }
          }
        }
      }
      for (const b of badges) {
        b.x = Math.max(b.w * 0.5 + 14, Math.min(VIEWPORT.width - b.w * 0.5 - 14, b.x));
        b.y = Math.max(66, Math.min(VIEWPORT.height - 74, b.y));
      }
    }

    for (const badge of badges) {
      const disp = Math.hypot(badge.x - badge.ax, badge.y - badge.ay);
      if (disp > 18) {
        ctx.beginPath();
        ctx.moveTo(badge.ax, badge.ay);
        ctx.lineTo(badge.x, badge.y);
        ctx.strokeStyle = badge.border;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.beginPath();
      ctx.roundRect(badge.x - badge.w * 0.5, badge.y - h * 0.5, badge.w, h, 10);
      ctx.fillStyle = badge.bg;
      ctx.fill();
      ctx.strokeStyle = badge.border;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = badge.color;
      ctx.fillText(badge.text, badge.x, badge.y + 0.5);
    }
    ctx.restore();
  }

  function drawVignette() {
    const vig = ctx.createRadialGradient(
      VIEWPORT.width * 0.5,
      VIEWPORT.height * 0.48,
      VIEWPORT.width * 0.34,
      VIEWPORT.width * 0.5,
      VIEWPORT.height * 0.5,
      VIEWPORT.width * 0.72,
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(2, 5, 12, 0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIEWPORT.width, VIEWPORT.height);
  }

  function draw(state, screen, uiMeta = {}) {
    const dpr = resizeIfNeeded();
    if (state.level.id !== lastWingId) {
      fitLevelCamera(camera, {
        minX: 0,
        maxX: state.level.cols + 1.5,
        minY: 0,
        maxY: state.level.rows + 0.25,
      });
      lastWingId = state.level.id;
    }

    const baseOriginX = camera.originX;
    if (screen === SCREEN_TITLE) {
      camera.originX = baseOriginX + 108;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    drawLagoonWater(state.time, state);
    drawPalazzoFoundationAndFloor(state);
    drawVisionCones(state);
    drawAcousticWaves(state);
    drawDepthSortedEntities(state);
    drawDiegeticBadges(state, screen);
    drawVignette();

    let hitRegions = {};
    if (screen === SCREEN_TITLE) {
      hitRegions = drawTitleOverlay(ctx, state, uiMeta);
    } else if (screen === SCREEN_PLAY) {
      drawHud(ctx, state, uiMeta);
    } else if (screen === SCREEN_PAUSED) {
      drawHud(ctx, state, uiMeta);
      hitRegions = drawPauseOverlay(ctx, state);
    } else if (screen === SCREEN_VICTORY) {
      drawHud(ctx, state, uiMeta);
      hitRegions = drawVictoryOverlay(ctx, state, uiMeta);
    } else if (screen === SCREEN_CAUGHT) {
      drawHud(ctx, state, uiMeta);
      hitRegions = drawCaughtOverlay(ctx, state);
    }

    ctx.restore();
    camera.originX = baseOriginX;
    return { camera, hitRegions };
  }

  return {
    draw,
    getCamera: () => camera,
  };
}
