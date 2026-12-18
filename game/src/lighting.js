// Exact 2D raycasting for wall-, pillar-, stained-glass-, and steam-cloud-occluded vision cones.
import { clamp, wrapAngle } from './random.js';

/**
 * Extracts boundary segments from all sight-blocking solid boxes (walls, pillars, stained glass, furnaces).
 */
export function buildOccluderSegments(level) {
  const segments = [];
  const pushBox = (box) => {
    segments.push({ x1: box.x0, y1: box.y0, x2: box.x1, y2: box.y0 });
    segments.push({ x1: box.x1, y1: box.y0, x2: box.x1, y2: box.y1 });
    segments.push({ x1: box.x1, y1: box.y1, x2: box.x0, y2: box.y1 });
    segments.push({ x1: box.x0, y1: box.y1, x2: box.x0, y2: box.y0 });
  };

  for (const wall of level.walls) {
    if (wall.blocksSight !== false) pushBox(wall);
  }
  for (const pillar of level.pillars) pushBox(pillar);
  for (const glass of level.stainedGlass) pushBox(glass);
  for (const furnace of level.furnaces) pushBox(furnace);

  return segments;
}

function intersectRaySegment(ox, oy, dx, dy, seg) {
  const sx = seg.x2 - seg.x1;
  const sy = seg.y2 - seg.y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-9) return Infinity;
  const qpx = seg.x1 - ox;
  const qpy = seg.y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  if (t < 0) return Infinity;
  const u = (qpx * dy - qpy * dx) / denom;
  if (u < -1e-6 || u > 1 + 1e-6) return Infinity;
  return t;
}

function intersectRayCircle(ox, oy, dx, dy, cx, cy, r) {
  const lx = ox - cx;
  const ly = oy - cy;
  const b = lx * dx + ly * dy;
  const c = lx * lx + ly * ly - r * r;
  if (c <= 0) return 0;
  const disc = b * b - c;
  if (disc < 0) return Infinity;
  const t = -b - Math.sqrt(disc);
  return t >= 0 ? t : Infinity;
}

function castRay(ox, oy, angle, maxRange, segments, steamClouds) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let best = maxRange;

  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    const t = intersectRaySegment(ox, oy, dx, dy, seg);
    if (t < best) best = t;
  }

  for (let i = 0; i < steamClouds.length; i += 1) {
    const cloud = steamClouds[i];
    if (cloud.timer <= 0) continue;
    const t = intersectRayCircle(ox, oy, dx, dy, cloud.x, cloud.y, cloud.radius * 0.92);
    if (t < best) best = t;
  }

  return best;
}

/**
 * Computes an exact raycast polygon for a watchman's vision cone, clipped sharply around
 * walls, limestone pillars, Murano stained-glass screens, and active billowing steam clouds.
 */
export function computeVisionCone(ox, oy, facing, fovRad, range, segments, steamClouds) {
  const half = fovRad * 0.5;
  const relAngles = [-half, half];

  // Uniform fan guarantees smooth arcs and clean steam-cloud curvature slices
  const steps = 48;
  for (let i = 1; i < steps; i += 1) {
    relAngles.push(-half + (i / steps) * fovRad);
  }

  // Exact segment corner angles within reach
  const rangeSq = (range + 0.5) * (range + 0.5);
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    const pts = [
      [seg.x1, seg.y1],
      [seg.x2, seg.y2],
    ];
    for (let p = 0; p < 2; p += 1) {
      const vx = pts[p][0] - ox;
      const vy = pts[p][1] - oy;
      if (vx * vx + vy * vy > rangeSq) continue;
      const rel = wrapAngle(Math.atan2(vy, vx) - facing);
      if (Math.abs(rel) <= half + 0.02) {
        relAngles.push(clamp(rel - 0.0008, -half, half));
        relAngles.push(clamp(rel, -half, half));
        relAngles.push(clamp(rel + 0.0008, -half, half));
      }
    }
  }

  // Tangent & perimeter rays for active steam clouds so cones cleave sharply around steam
  for (let i = 0; i < steamClouds.length; i += 1) {
    const cloud = steamClouds[i];
    if (cloud.timer <= 0) continue;
    const dx = cloud.x - ox;
    const dy = cloud.y - oy;
    const dist = Math.hypot(dx, dy);
    if (dist > range + cloud.radius || dist < 0.05) continue;
    const r = cloud.radius * 0.92;
    const baseRel = wrapAngle(Math.atan2(dy, dx) - facing);
    if (dist > r + 0.02) {
      const tan = Math.asin(clamp(r / dist, 0, 1));
      const candidates = [
        baseRel - tan - 0.002,
        baseRel - tan + 0.002,
        baseRel + tan - 0.002,
        baseRel + tan + 0.002,
      ];
      for (const c of candidates) {
        const w = wrapAngle(c);
        if (Math.abs(w) <= half + 0.01) relAngles.push(clamp(w, -half, half));
      }
    }
  }

  relAngles.sort((a, b) => a - b);

  const vertices = [{ x: ox, y: oy }];
  let prev = -999;
  for (let i = 0; i < relAngles.length; i += 1) {
    const rel = relAngles[i];
    if (rel - prev < 0.00025) continue;
    prev = rel;
    const worldAngle = facing + rel;
    const dist = castRay(ox, oy, worldAngle, range, segments, steamClouds);
    vertices.push({
      x: ox + Math.cos(worldAngle) * dist,
      y: oy + Math.sin(worldAngle) * dist,
    });
  }

  return vertices;
}

/**
 * Checks whether a clear sightline exists between (ox, oy) and (tx, ty) unobstructed by walls or steam.
 */
export function hasLineOfSight(ox, oy, tx, ty, segments, steamClouds) {
  const dx = tx - ox;
  const dy = ty - oy;
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-4) return true;
  const hit = castRay(ox, oy, Math.atan2(dy, dx), dist, segments, steamClouds);
  return hit >= dist - 0.06;
}

/**
 * Returns [0, 1] floor light exposure at (wx, wy): 0 is cool moonlit indigo safe shadow,
 * 1 is brightly lit directly beneath an active warm wall sconce or furnace glow.
 */
export function sampleLightExposure(wx, wy, sconces, furnaces) {
  let light = 0.08;
  for (let i = 0; i < sconces.length; i += 1) {
    const s = sconces[i];
    if (!s.lit) continue;
    const d = Math.hypot(wx - s.x, wy - s.y);
    if (d < s.radius) {
      const k = 1 - d / s.radius;
      light = Math.max(light, 0.2 + k * k * 0.85);
    }
  }
  for (let i = 0; i < furnaces.length; i += 1) {
    const f = furnaces[i];
    const cx = (f.x0 + f.x1) * 0.5;
    const cy = (f.y0 + f.y1) * 0.5;
    const d = Math.hypot(wx - cx, wy - cy);
    if (d < 2.9) {
      const k = 1 - d / 2.9;
      light = Math.max(light, 0.22 + k * 0.65);
    }
  }
  return clamp(light, 0, 1);
}
