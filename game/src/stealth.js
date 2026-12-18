// Fixed-step 1/60s deterministic stealth simulation: thief movement, cover, guard AI, gadgets, and suspicion.
import { GADGET_CONFIG, GUARD_CONFIG, THIEF_CONFIG } from './config.js';
import { getWingById } from './levels.js';
import { buildOccluderSegments, computeVisionCone, hasLineOfSight, sampleLightExposure } from './lighting.js';
import { clamp, lerpAngle, wrapAngle } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_RELIC = 1 << 0;
export const EVENT_MARBLE_CLINK = 1 << 1;
export const EVENT_SNUFF = 1 << 2;
export const EVENT_STEAM = 1 << 3;
export const EVENT_BELL = 1 << 4;
export const EVENT_WARY = 1 << 5;
export const EVENT_ALERT = 1 << 6;
export const EVENT_CAUGHT = 1 << 7;
export const EVENT_VICTORY = 1 << 8;

function resolveCircleBox(pos, radius, box) {
  const cx = clamp(pos.x, box.x0, box.x1);
  const cy = clamp(pos.y, box.y0, box.y1);
  const dx = pos.x - cx;
  const dy = pos.y - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 >= radius * radius) return;
  const d = Math.sqrt(d2);
  if (d > 1e-5) {
    const push = radius - d;
    pos.x += (dx / d) * push;
    pos.y += (dy / d) * push;
  } else {
    const dl = Math.abs(pos.x - box.x0);
    const dr = Math.abs(box.x1 - pos.x);
    const dt = Math.abs(pos.y - box.y0);
    const db = Math.abs(box.y1 - pos.y);
    const m = Math.min(dl, dr, dt, db);
    if (m === dl) pos.x = box.x0 - radius;
    else if (m === dr) pos.x = box.x1 + radius;
    else if (m === dt) pos.y = box.y0 - radius;
    else pos.y = box.y1 + radius;
  }
}

function pointNearBox(px, py, box, margin) {
  const cx = clamp(px, box.x0, box.x1);
  const cy = clamp(py, box.y0, box.y1);
  return Math.hypot(px - cx, py - cy) <= margin;
}

export function createStealthSimulation(rng, wingId = 1) {
  const state = {
    wingId,
    level: null,
    occluders: [],
    time: 0,
    outcome: 'playing', // 'playing' | 'victory' | 'caught'
    rank: 'GHOST',
    peakSuspicion: 0,
    timesAlerted: 0,
    timesWary: 0,
    bellMaskTimer: 0,
    bellCooldown: 0,
    lastBellPulse: null,
    player: null,
    guards: [],
    sconces: [],
    steamValves: [],
    steamClouds: [],
    bells: [],
    relics: [],
    marbles: [],
    ripples: [],
    lastSeen: null,
    events: 0,
  };

  function loadWing(id) {
    const lvl = getWingById(id);
    state.wingId = lvl.id;
    state.level = lvl;
    state.occluders = buildOccluderSegments(lvl);
    state.time = 0;
    state.outcome = 'playing';
    state.rank = 'GHOST';
    state.peakSuspicion = 0;
    state.timesAlerted = 0;
    state.timesWary = 0;
    state.bellMaskTimer = 0;
    state.bellCooldown = 0;
    state.lastBellPulse = null;
    state.lastSeen = null;

    state.player = {
      x: lvl.spawn.x,
      y: lvl.spawn.y,
      facing: lvl.spawn.facing,
      vx: 0,
      vy: 0,
      crouch: false,
      sprinting: false,
      inCover: false,
      coverKind: '',
      lightExposure: 0.1,
      marblesLeft: lvl.marbles ?? THIEF_CONFIG.startingMarbles,
      stridePhase: 0,
      stepCooldown: 0,
      aimTarget: null,
    };

    state.sconces = lvl.sconces.map((s) => ({
      ...s,
      cooldown: 0,
      flare: 1,
    }));

    state.steamValves = lvl.steamValves.map((v) => ({
      ...v,
      cooldown: 0,
      active: false,
    }));

    state.steamClouds = [];

    state.bells = lvl.bells.map((b) => ({
      ...b,
      swing: 0,
    }));

    state.relics = lvl.relics.map((r) => ({
      ...r,
      collected: false,
    }));

    state.marbles = [];
    state.ripples = [];

    state.guards = lvl.guards.map((g) => {
      const fovRad = ((g.fovDeg ?? GUARD_CONFIG.fovDeg) * Math.PI) / 180;
      const range = g.visionRange ?? GUARD_CONFIG.visionRange;
      const guard = {
        id: g.id,
        x: g.x,
        y: g.y,
        facing: g.facing,
        patrolSpeed: g.patrolSpeed ?? GUARD_CONFIG.patrolSpeed,
        fovRad,
        range,
        waypoints: g.waypoints.map((w) => ({ ...w })),
        wpIndex: 0,
        pauseTimer: 0.4,
        aiState: 'PATROL', // 'PATROL' | 'LURED' | 'RELIGHT' | 'SEARCH' | 'ALERTED'
        suspicion: 0,
        targetX: g.x,
        targetY: g.y,
        targetSconceId: null,
        relightTimer: 0,
        searchTimer: 0,
        stridePhase: rng() * Math.PI * 2,
        stepCooldown: rng() * GUARD_CONFIG.footstepInterval,
        cone: [],
        seesPlayer: false,
      };
      guard.cone = computeVisionCone(guard.x, guard.y, guard.facing, guard.fovRad, guard.range, state.occluders, state.steamClouds);
      return guard;
    });
  }

  function resolveCollisions(pos, radius, allowPier = false) {
    const lvl = state.level;
    for (let pass = 0; pass < 2; pass += 1) {
      for (const wall of lvl.walls) resolveCircleBox(pos, radius, wall);
      for (const pillar of lvl.pillars) resolveCircleBox(pos, radius, pillar);
      for (const glass of lvl.stainedGlass) resolveCircleBox(pos, radius, glass);
      for (const furnace of lvl.furnaces) resolveCircleBox(pos, radius, furnace);

      const pier = lvl.skiffExit.pier;
      const onPier = allowPier && pos.y >= pier.y0 + 0.12 && pos.y <= pier.y1 - 0.12 && pos.x >= pier.x0 - 0.4;
      const maxX = onPier ? pier.x1 - 0.25 : lvl.cols - 0.45 - radius;
      pos.x = clamp(pos.x, 0.55 + radius, maxX);
      pos.y = clamp(pos.y, 0.55 + radius, lvl.rows - 0.45 - radius);
    }
  }

  function emitRipple(x, y, maxRadius, color, kind = 'step') {
    state.ripples.push({
      x,
      y,
      radius: 0.12,
      maxRadius,
      alpha: 1,
      color,
      kind,
    });
  }

  function updateCoverAndExposure() {
    const p = state.player;
    const lvl = state.level;
    p.lightExposure = sampleLightExposure(p.x, p.y, state.sconces, lvl.furnaces);

    let nearCover = false;
    let coverKind = '';
    for (const glass of lvl.stainedGlass) {
      if (pointNearBox(p.x, p.y, glass, THIEF_CONFIG.coverSnapDistance)) {
        nearCover = true;
        coverKind = 'STAINED GLASS';
        break;
      }
    }
    if (!nearCover) {
      for (const pillar of lvl.pillars) {
        if (pointNearBox(p.x, p.y, pillar, THIEF_CONFIG.coverSnapDistance)) {
          nearCover = true;
          coverKind = 'PILLAR';
          break;
        }
      }
    }
    if (!nearCover) {
      for (const wall of lvl.walls) {
        if (wall.blocksSight !== false && pointNearBox(p.x, p.y, wall, THIEF_CONFIG.coverSnapDistance)) {
          nearCover = true;
          coverKind = 'MASONRY';
          break;
        }
      }
    }

    p.inCover = p.crouch && nearCover;
    p.coverKind = nearCover ? coverKind : '';
  }

  function throwMarble(tx, ty) {
    const p = state.player;
    if (p.marblesLeft <= 0 || state.outcome !== 'playing') return false;
    let dx = tx - p.x;
    let dy = ty - p.y;
    let dist = Math.hypot(dx, dy);
    if (dist < 0.35) {
      dx = Math.cos(p.facing);
      dy = Math.sin(p.facing);
      dist = 3.2;
    }
    const clampedDist = Math.min(THIEF_CONFIG.marbleRange, dist);
    const dest = {
      x: p.x + (dx / dist) * clampedDist,
      y: p.y + (dy / dist) * clampedDist,
    };
    resolveCollisions(dest, 0.14, false);
    p.marblesLeft -= 1;
    p.facing = Math.atan2(dest.y - p.y, dest.x - p.x);
    state.marbles.push({
      startX: p.x,
      startY: p.y,
      x: p.x,
      y: p.y,
      destX: dest.x,
      destY: dest.y,
      flight: 0,
      flightMax: GADGET_CONFIG.marbleFlightTime,
      landed: false,
      age: 0,
      active: true,
    });
    return true;
  }

  function interactSconceOrBell() {
    const p = state.player;
    if (state.outcome !== 'playing') return false;

    // Prioritize lit sconce within reach
    let bestSconce = null;
    let bestSDist = THIEF_CONFIG.interactDistance;
    for (const s of state.sconces) {
      if (!s.lit) continue;
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < bestSDist) {
        bestSDist = d;
        bestSconce = s;
      }
    }
    if (bestSconce) {
      bestSconce.lit = false;
      bestSconce.flare = 0;
      state.events |= EVENT_SNUFF;
      emitRipple(bestSconce.x, bestSconce.y, 2.2, '#78b8ff', 'snuff');
      return true;
    }

    // Or ring nearby Campanile Bell
    let bestBell = null;
    let bestBDist = THIEF_CONFIG.interactDistance + 0.35;
    for (const b of state.bells) {
      const d = Math.hypot(p.x - b.x, p.y - b.y);
      if (d < bestBDist) {
        bestBDist = d;
        bestBell = b;
      }
    }
    if (bestBell && state.bellCooldown <= 0) {
      bestBell.swing = 1.0;
      state.bellMaskTimer = GADGET_CONFIG.bellMaskDuration;
      state.bellCooldown = GADGET_CONFIG.bellCooldown;
      state.lastBellPulse = { x: bestBell.x, y: bestBell.y, radius: 0.25, alpha: 1 };
      state.events |= EVENT_BELL;
      emitRipple(bestBell.x, bestBell.y, 9.5, '#f2c76b', 'bell');
      return true;
    }
    return false;
  }

  function activateSteamValve() {
    const p = state.player;
    if (state.outcome !== 'playing') return false;
    let bestValve = null;
    let bestDist = THIEF_CONFIG.interactDistance + 0.4;
    for (const v of state.steamValves) {
      if (v.cooldown > 0) continue;
      const d = Math.hypot(p.x - v.x, p.y - v.y);
      if (d < bestDist) {
        bestDist = d;
        bestValve = v;
      }
    }
    if (!bestValve) return false;
    bestValve.cooldown = GADGET_CONFIG.steamCooldown;
    bestValve.active = true;
    state.steamClouds.push({
      valveId: bestValve.id,
      x: bestValve.cloudX,
      y: bestValve.cloudY,
      radius: GADGET_CONFIG.steamRadius,
      timer: GADGET_CONFIG.steamDuration,
      maxTimer: GADGET_CONFIG.steamDuration,
    });
    state.events |= EVENT_STEAM;
    emitRipple(bestValve.cloudX, bestValve.cloudY, 3.4, '#e2effa', 'steam');
    return true;
  }

  function alertGuardsByNoise(nx, ny, noiseRadius, isMarble = false) {
    if (state.bellMaskTimer > 0 && !isMarble) return;
    for (const g of state.guards) {
      if (g.aiState === 'ALERTED') continue;
      const d = Math.hypot(g.x - nx, g.y - ny);
      if (d <= noiseRadius) {
        g.aiState = 'LURED';
        g.targetX = nx;
        g.targetY = ny;
        g.searchTimer = GADGET_CONFIG.marbleLureDuration;
        g.suspicion = Math.max(g.suspicion, isMarble ? 24 : 22);
      }
    }
  }

  function stepPlayer(dt, controls) {
    const p = state.player;
    p.crouch = Boolean(controls.crouch);
    p.sprinting = Boolean(controls.sprint && !p.crouch);

    let mx = controls.moveX || 0;
    let my = controls.moveY || 0;
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }

    const speed = p.crouch
      ? THIEF_CONFIG.crouchSpeed
      : p.sprinting
        ? THIEF_CONFIG.sprintSpeed
        : THIEF_CONFIG.walkSpeed;

    p.vx = mx * speed;
    p.vy = my * speed;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    resolveCollisions(p, THIEF_CONFIG.radius, true);

    if (len > 0.08) {
      const targetAngle = Math.atan2(my, mx);
      p.facing = lerpAngle(p.facing, targetAngle, Math.min(1, dt * 14));
      p.stridePhase += dt * (p.sprinting ? 14 : p.crouch ? 7 : 10);
      p.stepCooldown -= dt;
      if (p.stepCooldown <= 0 && !p.crouch) {
        const interval = p.sprinting ? THIEF_CONFIG.footstepIntervalSprint : THIEF_CONFIG.footstepIntervalWalk;
        const noise = p.sprinting ? THIEF_CONFIG.footstepNoiseSprint : THIEF_CONFIG.footstepNoiseWalk;
        p.stepCooldown = interval;
        if (state.bellMaskTimer <= 0) {
          emitRipple(p.x, p.y, noise * 0.72, p.sprinting ? '#ff9b54' : '#54f0e8', 'step');
          if (p.sprinting) alertGuardsByNoise(p.x, p.y, noise, false);
        }
      }
    } else {
      p.stepCooldown = 0.05;
    }

    // Handle active controls actions
    if (controls.throwMarble) {
      const tx = controls.aimWorldX ?? (p.x + Math.cos(p.facing) * 3.8);
      const ty = controls.aimWorldY ?? (p.y + Math.sin(p.facing) * 3.8);
      throwMarble(tx, ty);
    }
    if (controls.interact) interactSconceOrBell();
    if (controls.ventSteam) activateSteamValve();

    updateCoverAndExposure();

    // Collect nearby relics
    for (const relic of state.relics) {
      if (relic.collected) continue;
      if (Math.hypot(p.x - relic.x, p.y - relic.y) <= 0.78) {
        relic.collected = true;
        state.events |= EVENT_RELIC;
        emitRipple(relic.x, relic.y, 2.5, '#f2c76b', 'relic');
      }
    }

    // Check Canal Skiff Extraction
    const allRelics = state.relics.every((r) => r.collected);
    if (allRelics) {
      const dock = state.level.skiffExit;
      if (Math.hypot(p.x - dock.dockX, p.y - dock.dockY) <= 1.25) {
        state.outcome = 'victory';
        state.events |= EVENT_VICTORY;
        state.rank = state.timesAlerted === 0 && state.peakSuspicion < GUARD_CONFIG.waryThreshold
          ? 'GHOST'
          : state.timesAlerted === 0
            ? 'PHANTOM'
            : 'SHADOW';
      }
    }
  }

  function stepGadgets(dt) {
    if (state.bellMaskTimer > 0) state.bellMaskTimer = Math.max(0, state.bellMaskTimer - dt);
    if (state.bellCooldown > 0) state.bellCooldown = Math.max(0, state.bellCooldown - dt);
    if (state.lastBellPulse) {
      state.lastBellPulse.radius += dt * 7.5;
      state.lastBellPulse.alpha = Math.max(0, 1 - state.lastBellPulse.radius / 12.5);
      if (state.lastBellPulse.alpha <= 0) state.lastBellPulse = null;
    }

    for (const b of state.bells) {
      if (b.swing > 0) b.swing = Math.max(0, b.swing - dt * 0.9);
    }
    for (const s of state.sconces) {
      s.flare = s.lit ? Math.min(1, s.flare + dt * 3) : 0;
    }
    for (const v of state.steamValves) {
      if (v.cooldown > 0) v.cooldown = Math.max(0, v.cooldown - dt);
      v.active = state.steamClouds.some((c) => c.valveId === v.id && c.timer > 0);
    }

    for (let i = state.steamClouds.length - 1; i >= 0; i -= 1) {
      state.steamClouds[i].timer -= dt;
      if (state.steamClouds[i].timer <= 0) state.steamClouds.splice(i, 1);
    }

    for (let i = state.marbles.length - 1; i >= 0; i -= 1) {
      const m = state.marbles[i];
      if (!m.landed) {
        m.flight += dt;
        const u = clamp(m.flight / m.flightMax, 0, 1);
        m.x = m.startX + (m.destX - m.startX) * u;
        m.y = m.startY + (m.destY - m.startY) * u;
        if (u >= 1) {
          m.landed = true;
          state.events |= EVENT_MARBLE_CLINK;
          emitRipple(m.x, m.y, GADGET_CONFIG.marbleHearingRadius * 0.78, '#66f2ff', 'marble');
          alertGuardsByNoise(m.x, m.y, GADGET_CONFIG.marbleHearingRadius, true);
        }
      } else {
        m.age += dt;
        if (m.age > 9) state.marbles.splice(i, 1);
      }
    }

    for (let i = state.ripples.length - 1; i >= 0; i -= 1) {
      const r = state.ripples[i];
      const speed = r.kind === 'bell' ? 6.2 : r.kind === 'marble' ? 5.0 : 2.3;
      r.radius += dt * speed;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      if (r.alpha <= 0) state.ripples.splice(i, 1);
    }

    if (state.lastSeen) {
      state.lastSeen.age += dt;
      if (state.lastSeen.age > 11 && state.guards.every((g) => g.suspicion < 15)) {
        state.lastSeen = null;
      }
    }
  }

  function moveGuardToward(g, tx, ty, speed, dt) {
    const dx = tx - g.x;
    const dy = ty - g.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.14) return true;
    const angle = Math.atan2(dy, dx);
    g.facing = lerpAngle(g.facing, angle, Math.min(1, dt * 7.5));
    const step = Math.min(dist, speed * dt);
    g.x += (dx / dist) * step;
    g.y += (dy / dist) * step;
    resolveCollisions(g, GUARD_CONFIG.radius, false);
    g.stridePhase += dt * (speed * 4.5);
    g.stepCooldown -= dt;
    if (g.stepCooldown <= 0) {
      g.stepCooldown = GUARD_CONFIG.footstepInterval * (GUARD_CONFIG.patrolSpeed / Math.max(1, speed));
      emitRipple(g.x, g.y, 2.05, '#ffd166', 'guardStep');
    }
    return false;
  }

  function stepGuards(dt, ambientOnly) {
    const p = state.player;
    for (const g of state.guards) {
      const prevSus = g.suspicion;
      const activeFov = g.aiState === 'ALERTED'
        ? (GUARD_CONFIG.alertFovDeg * Math.PI) / 180
        : g.fovRad;

      // Detection check against player (unless ambient title preview)
      let sees = false;
      if (!ambientOnly && state.outcome === 'playing') {
        const dx = p.x - g.x;
        const dy = p.y - g.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= g.range) {
          const angleDiff = Math.abs(wrapAngle(Math.atan2(dy, dx) - g.facing));
          const effectiveDist = p.inCover ? g.range * 0.48 : g.range;
          if (dist <= effectiveDist && angleDiff <= activeFov * 0.5) {
            if (hasLineOfSight(g.x, g.y, p.x, p.y, state.occluders, state.steamClouds)) {
              // Extra shield if crouched behind cover perpendicular to guard
              if (!p.inCover || dist < 1.35) {
                sees = true;
              }
            }
          }
        }
      }

      g.seesPlayer = sees;
      if (sees) {
        const dist = Math.hypot(p.x - g.x, p.y - g.y);
        const closeness = 1 - clamp(dist / g.range, 0, 0.9);
        const visibility = (0.48 + p.lightExposure * 0.85) * (p.crouch ? 0.56 : 1.0) * (p.sprinting ? 1.25 : 1.0);
        const gain = (30 + closeness * 68) * visibility;
        g.suspicion = Math.min(100, g.suspicion + gain * dt);
        state.lastSeen = { x: p.x, y: p.y, age: 0 };

        if (prevSus < GUARD_CONFIG.waryThreshold && g.suspicion >= GUARD_CONFIG.waryThreshold) {
          state.timesWary += 1;
          state.events |= EVENT_WARY;
        }
        if (prevSus < GUARD_CONFIG.alertThreshold && g.suspicion >= GUARD_CONFIG.alertThreshold) {
          state.timesAlerted += 1;
          state.events |= EVENT_ALERT;
        }

        if (g.suspicion >= GUARD_CONFIG.alertThreshold) {
          g.aiState = 'ALERTED';
          g.targetX = p.x;
          g.targetY = p.y;
          g.searchTimer = GUARD_CONFIG.searchDuration;
        } else if (g.suspicion >= GUARD_CONFIG.waryThreshold && g.aiState === 'PATROL') {
          g.aiState = 'SEARCH';
          g.targetX = p.x;
          g.targetY = p.y;
          g.searchTimer = GUARD_CONFIG.searchDuration * 0.7;
        }

        if (g.suspicion >= GUARD_CONFIG.caughtThreshold) {
          state.outcome = 'caught';
          state.events |= EVENT_CAUGHT;
        }
      } else {
        g.suspicion = Math.max(0, g.suspicion - GUARD_CONFIG.suspicionDecayRate * dt);
      }

      state.peakSuspicion = Math.max(state.peakSuspicion, g.suspicion);

      // Notice nearby snuffed sconce when patrolling or lured
      if (!sees && (g.aiState === 'PATROL' || g.aiState === 'LURED')) {
        for (const s of state.sconces) {
          if (s.lit) continue;
          const ds = Math.hypot(s.x - g.x, s.y - g.y);
          if (ds < 6.4 && hasLineOfSight(g.x, g.y, s.x, s.y, state.occluders, state.steamClouds)) {
            g.aiState = 'RELIGHT';
            g.targetSconceId = s.id;
            g.targetX = s.x;
            g.targetY = s.y + 0.48;
            g.relightTimer = GUARD_CONFIG.relightWorkDuration;
            g.suspicion = Math.max(g.suspicion, 22);
            break;
          }
        }
      }

      // Movement by AI state
      if (g.aiState === 'ALERTED') {
        const arrived = moveGuardToward(g, g.targetX, g.targetY, GUARD_CONFIG.alertSpeed, dt);
        if (!sees && g.suspicion < GUARD_CONFIG.alertThreshold) {
          g.aiState = 'SEARCH';
          g.searchTimer = 2.6;
        } else if (arrived) {
          g.searchTimer -= dt;
          g.facing = wrapAngle(g.facing + dt * 2.1);
          if (!sees && g.searchTimer <= 0) {
            g.aiState = 'SEARCH';
            g.searchTimer = 2.6;
          }
        }
      } else if (g.aiState === 'RELIGHT') {
        const targetSconce = state.sconces.find((s) => s.id === g.targetSconceId);
        if (!targetSconce || targetSconce.lit) {
          g.aiState = 'PATROL';
        } else {
          const arrived = moveGuardToward(g, g.targetX, g.targetY, GUARD_CONFIG.lureSpeed, dt);
          if (arrived) {
            g.facing = lerpAngle(g.facing, Math.atan2(targetSconce.y - g.y, targetSconce.x - g.x), Math.min(1, dt * 8));
            g.relightTimer -= dt;
            if (g.relightTimer <= 0) {
              targetSconce.lit = true;
              g.aiState = 'PATROL';
              g.targetSconceId = null;
            }
          }
        }
      } else if (g.aiState === 'LURED' || g.aiState === 'SEARCH') {
        const arrived = moveGuardToward(
          g,
          g.targetX,
          g.targetY,
          g.aiState === 'SEARCH' ? GUARD_CONFIG.searchSpeed : GUARD_CONFIG.lureSpeed,
          dt,
        );
        if (arrived) {
          g.searchTimer -= dt;
          g.facing = wrapAngle(g.facing + Math.sin(state.time * 2.6) * dt * 1.4);
          if (g.searchTimer <= 0) g.aiState = 'PATROL';
        }
      } else {
        // PATROL
        const wp = g.waypoints[g.wpIndex];
        if (g.pauseTimer > 0) {
          g.pauseTimer -= dt;
          if (wp.lookAngle !== undefined) {
            g.facing = lerpAngle(g.facing, wp.lookAngle, Math.min(1, dt * 3.2));
          }
        } else {
          const arrived = moveGuardToward(g, wp.x, wp.y, g.patrolSpeed, dt);
          if (arrived) {
            g.pauseTimer = wp.pause ?? 0.9;
            g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
          }
        }
      }

      g.cone = computeVisionCone(g.x, g.y, g.facing, activeFov, g.range, state.occluders, state.steamClouds);
    }
  }

  function step(dt, controls = {}, ambientOnly = false) {
    state.events = EVENT_NONE;
    if (state.outcome !== 'playing' && !ambientOnly) {
      stepGadgets(dt);
      return state.events;
    }

    state.time += dt;
    if (!ambientOnly) stepPlayer(dt, controls);
    stepGadgets(dt);
    stepGuards(dt, ambientOnly);
    return state.events;
  }

  loadWing(wingId);

  return {
    state,
    loadWing,
    step,
    throwMarble,
    interactSconceOrBell,
    activateSteamValve,
    emitRipple,
  };
}
