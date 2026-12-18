// 3D-projected isometric actors & props: sapphire Glass-Thief, crimson Watchmen, Sun-Chalice relics, and Canal Skiff.
import { drawIsoBox, projectIso } from './camera3d.js';
import { PALETTE } from './config.js';

export function drawThief(ctx, camera, player, time) {
  const z = camera.zoom;
  const crouch = player.crouch;
  const base = projectIso(camera, player.x, player.y, 0);
  const bob = crouch
    ? Math.sin(time * 3.0) * 1.1 * z
    : Math.abs(Math.sin(player.stridePhase)) * 3.2 * z;
  const heightScale = crouch ? 0.68 : 1.0;

  // Ground shadow
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(base.x, base.y + 2 * z, 13 * z, 7.5 * z, 0, 0, Math.PI * 2);
  ctx.fillStyle = player.inCover ? 'rgba(40, 232, 218, 0.28)' : 'rgba(2, 6, 14, 0.65)';
  ctx.fill();

  // Cover status halo ring on floor
  if (player.inCover) {
    ctx.beginPath();
    ctx.ellipse(base.x, base.y + 2 * z, 17 * z, 10 * z, 0, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.thiefRim;
    ctx.lineWidth = 1.8 * z;
    ctx.stroke();
  }

  // Flowing scarf tail in direction opposite to facing
  const backX = player.x - Math.cos(player.facing) * 0.42;
  const backY = player.y - Math.sin(player.facing) * 0.42;
  const scarfEnd = projectIso(camera, backX, backY, 0.34 * heightScale);
  ctx.beginPath();
  ctx.moveTo(base.x, base.y - 18 * heightScale * z - bob);
  ctx.quadraticCurveTo(
    (base.x + scarfEnd.x) * 0.5,
    (base.y - 18 * heightScale * z + scarfEnd.y) * 0.5 - 4 * z,
    scarfEnd.x,
    scarfEnd.y + Math.sin(time * 6) * 2.5 * z,
  );
  ctx.strokeStyle = PALETTE.thiefScarf;
  ctx.lineWidth = 4.2 * z;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Sapphire hooded cloak silhouette
  const cloakTop = base.y - 31 * heightScale * z - bob;
  const bodyW = (crouch ? 12.5 : 10.5) * z;
  const grad = ctx.createLinearGradient(base.x - bodyW, cloakTop, base.x + bodyW, base.y);
  grad.addColorStop(0, PALETTE.thiefCloak);
  grad.addColorStop(1, PALETTE.thiefCloakDark);

  ctx.beginPath();
  ctx.moveTo(base.x - bodyW, base.y - 2 * z);
  ctx.quadraticCurveTo(base.x - bodyW * 0.9, cloakTop + 10 * z, base.x, cloakTop);
  ctx.quadraticCurveTo(base.x + bodyW * 0.9, cloakTop + 10 * z, base.x + bodyW, base.y - 2 * z);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Crisp silver-teal edge rim (brighter in cover or safe indigo shadow)
  ctx.strokeStyle = player.inCover || player.lightExposure < 0.35 ? PALETTE.thiefRim : '#7dd3fc';
  ctx.lineWidth = (player.inCover ? 2.2 : 1.5) * z;
  ctx.stroke();

  // Hooded head & visor glint
  const headY = cloakTop + 4 * z;
  ctx.beginPath();
  ctx.arc(base.x, headY, 6.2 * z, 0, Math.PI * 2);
  ctx.fillStyle = '#142c75';
  ctx.fill();
  ctx.strokeStyle = PALETTE.thiefRim;
  ctx.lineWidth = 1.4 * z;
  ctx.stroke();

  // Facing direction eye glint
  const lookPt = projectIso(
    camera,
    player.x + Math.cos(player.facing) * 0.16,
    player.y + Math.sin(player.facing) * 0.16,
    0,
  );
  const lx = (lookPt.x - base.x) * 0.35;
  const ly = (lookPt.y - base.y) * 0.35;
  ctx.beginPath();
  ctx.arc(base.x + lx, headY + ly * 0.5, 1.8 * z, 0, Math.PI * 2);
  ctx.fillStyle = '#a5f3fc';
  ctx.fill();
  ctx.restore();
}

export function drawLastSeenGhost(ctx, camera, lastSeen, time) {
  if (!lastSeen) return;
  const z = camera.zoom;
  const base = projectIso(camera, lastSeen.x, lastSeen.y, 0);
  const pulse = 0.58 + 0.25 * Math.sin(time * 5.2);

  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.beginPath();
  ctx.ellipse(base.x, base.y + 1 * z, 15 * z, 8.5 * z, 0, 0, Math.PI * 2);
  ctx.setLineDash([4 * z, 3 * z]);
  ctx.strokeStyle = PALETTE.ghostTeal;
  ctx.lineWidth = 1.8 * z;
  ctx.stroke();
  ctx.setLineDash([]);

  // Holographic ghost cloak outline
  const topY = base.y - 29 * z;
  ctx.beginPath();
  ctx.moveTo(base.x - 10 * z, base.y - 2 * z);
  ctx.quadraticCurveTo(base.x - 8 * z, topY + 8 * z, base.x, topY);
  ctx.quadraticCurveTo(base.x + 8 * z, topY + 8 * z, base.x + 10 * z, base.y - 2 * z);
  ctx.closePath();
  ctx.fillStyle = 'rgba(70, 240, 228, 0.22)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.ghostTeal;
  ctx.lineWidth = 1.7 * z;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(base.x, topY + 4 * z, 5.5 * z, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(70, 240, 228, 0.30)';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawWatchman(ctx, camera, guard, time) {
  const z = camera.zoom;
  const base = projectIso(camera, guard.x, guard.y, 0);
  const stride = Math.abs(Math.sin(guard.stridePhase)) * 2.4 * z;
  const isAlert = guard.suspicion >= 72 || guard.aiState === 'ALERTED';
  const isWary = !isAlert && (guard.suspicion >= 30 || guard.aiState === 'LURED' || guard.aiState === 'RELIGHT');

  ctx.save();
  // Warm lantern pool on floor around watchman
  const pool = ctx.createRadialGradient(base.x, base.y, 2 * z, base.x, base.y, 28 * z);
  pool.addColorStop(0, isAlert ? 'rgba(255, 92, 103, 0.28)' : 'rgba(246, 186, 72, 0.22)');
  pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(base.x, base.y, 28 * z, 16 * z, 0, 0, Math.PI * 2);
  ctx.fill();

  // Floor contact shadow
  ctx.beginPath();
  ctx.ellipse(base.x, base.y + 2 * z, 13 * z, 7.5 * z, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(3, 5, 12, 0.68)';
  ctx.fill();

  // Crimson cape & armor torso
  const topY = base.y - 36 * z - stride;
  const capeGrad = ctx.createLinearGradient(base.x - 11 * z, topY, base.x + 11 * z, base.y);
  capeGrad.addColorStop(0, PALETTE.guardCape);
  capeGrad.addColorStop(1, PALETTE.guardCapeDark);

  ctx.beginPath();
  ctx.moveTo(base.x - 12 * z, base.y - 2 * z);
  ctx.lineTo(base.x - 8 * z, topY + 12 * z);
  ctx.lineTo(base.x + 8 * z, topY + 12 * z);
  ctx.lineTo(base.x + 12 * z, base.y - 2 * z);
  ctx.closePath();
  ctx.fillStyle = capeGrad;
  ctx.fill();
  ctx.strokeStyle = isAlert ? '#ff8a93' : '#f4a261';
  ctx.lineWidth = 1.4 * z;
  ctx.stroke();

  // Brass pauldrons
  ctx.beginPath();
  ctx.ellipse(base.x, topY + 13 * z, 10.5 * z, 4.5 * z, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#39465e';
  ctx.fill();
  ctx.strokeStyle = PALETTE.guardBrass;
  ctx.lineWidth = 1.3 * z;
  ctx.stroke();

  // Burnished Venetian Morion helmet with crest
  const headY = topY + 6 * z;
  ctx.beginPath();
  ctx.arc(base.x, headY, 6.4 * z, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.guardBrass;
  ctx.fill();
  ctx.strokeStyle = '#fff1b8';
  ctx.lineWidth = 1.2 * z;
  ctx.stroke();

  // Helmet crest ridge
  ctx.beginPath();
  ctx.moveTo(base.x - 5 * z, headY - 2 * z);
  ctx.quadraticCurveTo(base.x, headY - 10 * z, base.x + 5 * z, headY - 2 * z);
  ctx.fillStyle = '#ffd56e';
  ctx.fill();

  // Halberd spear on left flank
  const spearX = base.x - 10 * z;
  ctx.beginPath();
  ctx.moveTo(spearX, base.y - 1 * z);
  ctx.lineTo(spearX - 2 * z, topY - 10 * z);
  ctx.strokeStyle = '#7c5338';
  ctx.lineWidth = 2 * z;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(spearX - 2 * z, topY - 15 * z);
  ctx.lineTo(spearX + 2.5 * z, topY - 9 * z);
  ctx.lineTo(spearX - 4.5 * z, topY - 8 * z);
  ctx.closePath();
  ctx.fillStyle = PALETTE.guardSteel;
  ctx.fill();

  // Handheld swaying brass lantern extended toward facing direction
  const lanternWorldX = guard.x + Math.cos(guard.facing + 0.35) * 0.48;
  const lanternWorldY = guard.y + Math.sin(guard.facing + 0.35) * 0.48;
  const lanternPos = projectIso(camera, lanternWorldX, lanternWorldY, 0.48);
  const swing = Math.sin(time * 5 + guard.stridePhase) * 1.6 * z;

  ctx.beginPath();
  ctx.moveTo(base.x + 5 * z, topY + 15 * z);
  ctx.lineTo(lanternPos.x + swing, lanternPos.y);
  ctx.strokeStyle = '#a37b3b';
  ctx.lineWidth = 1.6 * z;
  ctx.stroke();

  const lx = lanternPos.x + swing;
  const ly = lanternPos.y + 4 * z;
  const glow = ctx.createRadialGradient(lx, ly, 1 * z, lx, ly, 11 * z);
  glow.addColorStop(0, '#fff7cc');
  glow.addColorStop(0.4, isAlert ? '#ff6b6b' : PALETTE.sconceWarm);
  glow.addColorStop(1, 'rgba(255, 180, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 11 * z, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff3b0';
  ctx.fillRect(lx - 2.2 * z, ly - 3 * z, 4.4 * z, 5.5 * z);

  // Subtle suspicion arc above helmet
  if (guard.suspicion > 5 || isWary || isAlert) {
    const frac = Math.min(1, guard.suspicion / 100);
    ctx.beginPath();
    ctx.arc(base.x, headY - 12 * z, 8 * z, -Math.PI * 0.5, -Math.PI * 0.5 + frac * Math.PI * 2);
    ctx.strokeStyle = isAlert ? PALETTE.crimson : PALETTE.gold;
    ctx.lineWidth = 2.4 * z;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawRelic(ctx, camera, relic, time) {
  if (relic.collected) return;
  const z = camera.zoom;
  const r = 0.34;
  drawIsoBox(ctx, camera, {
    x0: relic.x - r,
    y0: relic.y - r,
    x1: relic.x + r,
    y1: relic.y + r,
    z0: 0,
    z1: 0.24,
  }, {
    top: '#7d2033',
    left: '#4a121d',
    right: '#320b13',
    rim: PALETTE.gold,
    rimWidth: 1.5,
  });

  const hover = 0.42 + Math.sin(time * 3.1 + relic.x) * 0.06;
  const pos = projectIso(camera, relic.x, relic.y, hover);

  ctx.save();
  const halo = ctx.createRadialGradient(pos.x, pos.y, 2 * z, pos.x, pos.y, 22 * z);
  halo.addColorStop(0, 'rgba(255, 224, 120, 0.72)');
  halo.addColorStop(0.5, 'rgba(242, 199, 107, 0.24)');
  halo.addColorStop(1, 'rgba(242, 199, 107, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 22 * z, 0, Math.PI * 2);
  ctx.fill();

  if (relic.kind === 'crown') {
    ctx.beginPath();
    ctx.moveTo(pos.x - 8 * z, pos.y + 4 * z);
    ctx.lineTo(pos.x - 9 * z, pos.y - 6 * z);
    ctx.lineTo(pos.x - 4 * z, pos.y - 1 * z);
    ctx.lineTo(pos.x, pos.y - 9 * z);
    ctx.lineTo(pos.x + 4 * z, pos.y - 1 * z);
    ctx.lineTo(pos.x + 9 * z, pos.y - 6 * z);
    ctx.lineTo(pos.x + 8 * z, pos.y + 4 * z);
    ctx.closePath();
    ctx.fillStyle = '#ffd966';
    ctx.fill();
    ctx.strokeStyle = '#fff5cc';
    ctx.lineWidth = 1.4 * z;
    ctx.stroke();
  } else if (relic.kind === 'astrolabe') {
    ctx.beginPath();
    ctx.arc(pos.x, pos.y - 2 * z, 7.5 * z, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd966';
    ctx.lineWidth = 2.4 * z;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pos.x, pos.y - 2 * z, 3.2 * z, 0, Math.PI * 2);
    ctx.fillStyle = '#54f0e8';
    ctx.fill();
  } else {
    // Golden Sun-Chalice
    ctx.beginPath();
    ctx.moveTo(pos.x - 6.5 * z, pos.y - 9 * z);
    ctx.lineTo(pos.x + 6.5 * z, pos.y - 9 * z);
    ctx.quadraticCurveTo(pos.x + 5 * z, pos.y, pos.x, pos.y + 1 * z);
    ctx.quadraticCurveTo(pos.x - 5 * z, pos.y, pos.x - 6.5 * z, pos.y - 9 * z);
    ctx.closePath();
    ctx.fillStyle = '#ffd45c';
    ctx.fill();
    ctx.strokeStyle = '#fff7d6';
    ctx.lineWidth = 1.3 * z;
    ctx.stroke();
    ctx.fillRect(pos.x - 1.5 * z, pos.y + 1 * z, 3 * z, 6 * z);
    ctx.fillRect(pos.x - 5 * z, pos.y + 6 * z, 10 * z, 2.5 * z);
  }
  ctx.restore();
}

export function drawSconce(ctx, camera, sconce, time) {
  const z = camera.zoom;
  const base = projectIso(camera, sconce.x, sconce.y, 0);
  const lantern = projectIso(camera, sconce.x, sconce.y, 0.72);

  ctx.save();
  // Bronze floor post & lantern bracket
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.lineTo(lantern.x, lantern.y);
  ctx.strokeStyle = '#47556e';
  ctx.lineWidth = 2.8 * z;
  ctx.stroke();

  if (sconce.lit) {
    const flicker = 1 + Math.sin(time * 9 + sconce.x * 3) * 0.08;
    const glow = ctx.createRadialGradient(lantern.x, lantern.y, 1 * z, lantern.x, lantern.y, 18 * z * flicker);
    glow.addColorStop(0, '#fff7cc');
    glow.addColorStop(0.45, 'rgba(255, 198, 72, 0.75)');
    glow.addColorStop(1, 'rgba(255, 170, 40, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lantern.x, lantern.y, 18 * z * flicker, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(lantern.x, lantern.y, 4.4 * z, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe58f';
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(lantern.x, lantern.y, 4.2 * z, 0, Math.PI * 2);
    ctx.fillStyle = '#1b263b';
    ctx.fill();
    ctx.strokeStyle = '#5c759e';
    ctx.lineWidth = 1.4 * z;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSteamValve(ctx, camera, valve, time) {
  const z = camera.zoom;
  const pos = projectIso(camera, valve.x, valve.y, 0.12);
  ctx.save();
  drawIsoBox(ctx, camera, {
    x0: valve.x - 0.22,
    y0: valve.y - 0.22,
    x1: valve.x + 0.22,
    y1: valve.y + 0.22,
    z0: 0,
    z1: 0.35,
  }, {
    top: '#8c6b32',
    left: '#59421d',
    right: '#3d2c12',
    rim: valve.active ? '#a5f3fc' : '#e0b35e',
  });

  // Brass valve wheel
  const wheelY = pos.y - 13 * z;
  ctx.beginPath();
  ctx.arc(pos.x, wheelY, 5.5 * z, 0, Math.PI * 2);
  ctx.strokeStyle = valve.cooldown > 0 ? '#71849e' : '#f2c76b';
  ctx.lineWidth = 2 * z;
  ctx.stroke();

  if (valve.cooldown <= 0) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 4);
    ctx.beginPath();
    ctx.arc(pos.x, wheelY - 8 * z, (2.2 + pulse) * z, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(220, 240, 255, 0.65)';
    ctx.fill();
  }
  ctx.restore();
}

export function drawBell(ctx, camera, bell, time) {
  const z = camera.zoom;
  const base = projectIso(camera, bell.x, bell.y, 0);
  const top = projectIso(camera, bell.x, bell.y, 0.95);
  const swing = bell.swing > 0 ? Math.sin(time * 18) * bell.swing * 5 * z : 0;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(base.x - 6 * z, base.y);
  ctx.lineTo(top.x - 5 * z, top.y);
  ctx.lineTo(top.x + 5 * z, top.y);
  ctx.lineTo(base.x + 6 * z, base.y);
  ctx.strokeStyle = '#607396';
  ctx.lineWidth = 2.2 * z;
  ctx.stroke();

  // Bronze bell dome
  const bx = top.x + swing;
  const by = top.y + 8 * z;
  ctx.beginPath();
  ctx.moveTo(bx - 5.5 * z, by + 4 * z);
  ctx.quadraticCurveTo(bx - 4 * z, by - 5 * z, bx, by - 6 * z);
  ctx.quadraticCurveTo(bx + 4 * z, by - 5 * z, bx + 5.5 * z, by + 4 * z);
  ctx.closePath();
  ctx.fillStyle = '#e5b34c';
  ctx.fill();
  ctx.strokeStyle = '#fff0b8';
  ctx.lineWidth = 1.2 * z;
  ctx.stroke();
  ctx.restore();
}

export function drawMarble(ctx, camera, marble) {
  const z = camera.zoom;
  const arcZ = marble.landed
    ? 0.06
    : Math.sin((marble.flight / marble.flightMax) * Math.PI) * 1.15;
  const pos = projectIso(camera, marble.x, marble.y, arcZ);

  ctx.save();
  if (!marble.landed) {
    const ground = projectIso(camera, marble.x, marble.y, 0);
    ctx.beginPath();
    ctx.arc(ground.x, ground.y, 3.2 * z, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fill();
  }
  const glow = ctx.createRadialGradient(pos.x, pos.y, 0.5 * z, pos.x, pos.y, 9 * z);
  glow.addColorStop(0, '#ffffff');
  glow.addColorStop(0.35, '#54f0e8');
  glow.addColorStop(1, 'rgba(84, 240, 232, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 9 * z, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 3.4 * z, 0, Math.PI * 2);
  ctx.fillStyle = '#b4f8ff';
  ctx.fill();
  ctx.restore();
}

export function drawCanalSkiff(ctx, camera, skiffExit, ready, time) {
  const z = camera.zoom;
  const bobZ = Math.sin(time * 2.1) * 0.05;
  const center = projectIso(camera, skiffExit.skiffX, skiffExit.skiffY, bobZ);

  // Draw stone boarding pier first
  if (skiffExit.pier) {
    drawIsoBox(ctx, camera, { ...skiffExit.pier, z0: -0.18, z1: 0.06 }, {
      top: '#32425e',
      left: '#1c263b',
      right: '#131a29',
      rim: ready ? PALETTE.skiffLantern : '#637699',
      rimWidth: ready ? 2.0 : 1.2,
    });
  }

  ctx.save();
  // Emerald reflection shimmer in lagoon water
  const waterGlow = ctx.createRadialGradient(center.x, center.y + 8 * z, 4 * z, center.x, center.y + 8 * z, 46 * z);
  waterGlow.addColorStop(0, ready ? 'rgba(34, 229, 168, 0.42)' : 'rgba(34, 229, 168, 0.22)');
  waterGlow.addColorStop(1, 'rgba(34, 229, 168, 0)');
  ctx.fillStyle = waterGlow;
  ctx.beginPath();
  ctx.ellipse(center.x, center.y + 8 * z, 46 * z, 24 * z, 0, 0, Math.PI * 2);
  ctx.fill();

  // Isometric Venetian gondola / canal skiff oriented along pier
  const bow = projectIso(camera, skiffExit.skiffX - 0.15, skiffExit.skiffY - 1.35, bobZ + 0.18);
  const stern = projectIso(camera, skiffExit.skiffX + 0.15, skiffExit.skiffY + 1.35, bobZ + 0.14);
  const midL = projectIso(camera, skiffExit.skiffX - 0.52, skiffExit.skiffY, bobZ + 0.08);
  const midR = projectIso(camera, skiffExit.skiffX + 0.52, skiffExit.skiffY, bobZ + 0.08);

  ctx.beginPath();
  ctx.moveTo(bow.x, bow.y);
  ctx.quadraticCurveTo(midR.x, midR.y, stern.x, stern.y);
  ctx.quadraticCurveTo(midL.x, midL.y, bow.x, bow.y);
  ctx.closePath();
  ctx.fillStyle = PALETTE.skiffHull;
  ctx.fill();
  ctx.strokeStyle = PALETTE.skiffTrim;
  ctx.lineWidth = 2.0 * z;
  ctx.stroke();

  // Prow brass ferro crest
  ctx.beginPath();
  ctx.moveTo(bow.x, bow.y);
  ctx.lineTo(bow.x + 2 * z, bow.y - 12 * z);
  ctx.lineTo(bow.x - 4 * z, bow.y - 10 * z);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.2 * z;
  ctx.stroke();

  // Emerald extraction lantern mounted on stern post
  const lantern = projectIso(camera, skiffExit.skiffX - 0.1, skiffExit.skiffY + 0.72, bobZ + 0.45);
  const lGlow = ctx.createRadialGradient(lantern.x, lantern.y, 1 * z, lantern.x, lantern.y, 20 * z);
  lGlow.addColorStop(0, '#dcfff4');
  lGlow.addColorStop(0.4, PALETTE.skiffLantern);
  lGlow.addColorStop(1, 'rgba(34, 229, 168, 0)');
  ctx.fillStyle = lGlow;
  ctx.beginPath();
  ctx.arc(lantern.x, lantern.y, 20 * z, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(lantern.x, lantern.y, 4.8 * z, 0, Math.PI * 2);
  ctx.fillStyle = '#9effde';
  ctx.fill();
  ctx.restore();
}
