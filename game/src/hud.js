// Minimal translucent Venetian HUD & refined non-obstructive title, pause, and extraction overlays.
import { PALETTE, SANS_FONT, UI_FONT, VIEWPORT } from './config.js';
import { WINGS } from './levels.js';

function drawGlassPanel(ctx, x, y, w, h, radius = 12, border = PALETTE.hudBorder) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = PALETTE.hudGlass;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export function drawHud(ctx, state, uiMeta = {}) {
  const lvl = state.level;
  const collected = state.relics.filter((r) => r.collected).length;
  const totalRelics = state.relics.length;
  const peakSus = Math.round(state.guards.reduce((m, g) => Math.max(m, g.suspicion), 0));
  const susLabel = peakSus >= 72 ? `${peakSus}% ALERTED ↓` : peakSus >= 30 ? `${peakSus}% WARY ?` : `${peakSus}% QUIET`;
  const susColor = peakSus >= 72 ? PALETTE.crimson : peakSus >= 30 ? PALETTE.gold : PALETTE.emerald;

  ctx.save();
  // Sleek top status bar (takes only top 44px, leaving >90% canvas unobstructed)
  drawGlassPanel(ctx, 20, 14, VIEWPORT.width - 40, 40, 10);

  ctx.font = `700 15px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`VESPERGLASS`, 36, 34);

  ctx.font = `600 13px ${SANS_FONT}`;
  ctx.fillStyle = PALETTE.textLight;
  ctx.fillText(`WING ${lvl.roman} · ${lvl.name.toUpperCase()}`, 160, 34);

  // Relics counter
  ctx.fillStyle = collected === totalRelics ? PALETTE.emerald : PALETTE.gold;
  ctx.fillText(`RELICS  ${collected}/${totalRelics}`, 470, 34);

  // Suspicion meter bar
  ctx.fillStyle = PALETTE.textMuted;
  ctx.fillText('SUSPICION', 575, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.roundRect(654, 28, 102, 11, 5);
  ctx.fill();
  ctx.fillStyle = susColor;
  if (peakSus > 0) {
    ctx.beginPath();
    ctx.roundRect(654, 28, Math.max(6, (102 * peakSus) / 100), 11, 5);
    ctx.fill();
  }
  ctx.fillStyle = susColor;
  ctx.fillText(susLabel, 768, 34);

  // Stealth rank & mute state on right
  const rank = state.timesAlerted === 0 ? 'GHOST PACE' : 'COMPROMISED';
  ctx.textAlign = 'right';
  ctx.fillStyle = state.timesAlerted === 0 ? PALETTE.thiefRim : PALETTE.gold;
  ctx.fillText(`${rank}  ·  [M] ${uiMeta.muted ? 'MUTED' : 'AUDIO'}  ·  [R] RETRY`, VIEWPORT.width - 34, 34);

  // Compact bottom 3-gadget dock
  const dockW = 670;
  const dockX = (VIEWPORT.width - dockW) * 0.5;
  const dockY = VIEWPORT.height - 54;
  drawGlassPanel(ctx, dockX, dockY, dockW, 40, 12);

  const slots = [
    { key: '1 / SPACE', label: `Glass Marble ×${state.player.marblesLeft}`, active: state.player.marblesLeft > 0, accent: '#66f2ff' },
    { key: '2 / E', label: state.bells.length > 0 ? 'Snuff / Bell' : 'Snuff Sconce', active: true, accent: PALETTE.gold },
    { key: '3 / Q', label: 'Steam Vent', active: state.steamValves.some((v) => v.cooldown <= 0), accent: '#dbeafe' },
    { key: 'SHIFT', label: state.player.crouch ? 'Crouching' : 'Crouch Cover', active: state.player.crouch || state.player.inCover, accent: PALETTE.thiefRim },
  ];

  ctx.textAlign = 'left';
  const slotW = dockW / slots.length;
  slots.forEach((slot, i) => {
    const sx = dockX + i * slotW + 14;
    const cy = dockY + 20;
    ctx.beginPath();
    ctx.roundRect(sx, cy - 11, 56, 22, 6);
    ctx.fillStyle = slot.active ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)';
    ctx.fill();
    ctx.strokeStyle = slot.active ? slot.accent : 'rgba(154,168,194,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = `700 10px ${SANS_FONT}`;
    ctx.fillStyle = slot.active ? slot.accent : PALETTE.textMuted;
    ctx.textAlign = 'center';
    ctx.fillText(slot.key, sx + 28, cy + 0.5);

    ctx.font = `600 12px ${SANS_FONT}`;
    ctx.fillStyle = slot.active ? PALETTE.textLight : PALETTE.textMuted;
    ctx.textAlign = 'left';
    ctx.fillText(slot.label, sx + 64, cy + 0.5);
  });

  ctx.restore();
  return {};
}

export function drawTitleOverlay(ctx, state, uiMeta = {}) {
  ctx.save();
  // Floating translucent Venetian title crest on left-top leaving >80% of live 3D palazzo unobstructed!
  const cardX = 24;
  const cardY = 22;
  const cardW = 392;
  const cardH = 242;
  drawGlassPanel(ctx, cardX, cardY, cardW, cardH, 16, 'rgba(242, 199, 107, 0.55)');

  // Inner filigree trim
  ctx.strokeStyle = 'rgba(242, 199, 107, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(cardX + 7, cardY + 7, cardW - 14, cardH - 14);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `700 10px ${SANS_FONT}`;
  ctx.fillStyle = PALETTE.thiefRim;
  ctx.fillText('MOONLIT VENETIAN MURANO HEIST', cardX + 20, cardY + 18);

  ctx.font = `700 34px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('VESPERGLASS', cardX + 18, cardY + 34);

  ctx.font = `400 12px ${SANS_FONT}`;
  ctx.fillStyle = PALETTE.textLight;
  ctx.fillText('Slip past watchmen cones, snuff sconces, cleave', cardX + 20, cardY + 76);
  ctx.fillText('sightlines with steam, and extract by canal skiff.', cardX + 20, cardY + 93);

  // 8-Wing Selector Pills (I - VIII)
  ctx.font = `700 10px ${SANS_FONT}`;
  ctx.fillStyle = PALETTE.textMuted;
  ctx.fillText(`SELECT WING  (${state.level.roman} · ${state.level.name.toUpperCase()})`, cardX + 20, cardY + 120);

  const pillRegions = [];
  const pillY = cardY + 139;
  const pillW = 39;
  const pillH = 28;
  for (let i = 0; i < WINGS.length; i += 1) {
    const w = WINGS[i];
    const px = cardX + 20 + i * (pillW + 5);
    const selected = w.id === state.wingId;
    ctx.beginPath();
    ctx.roundRect(px, pillY, pillW, pillH, 7);
    ctx.fillStyle = selected ? 'rgba(242, 199, 107, 0.24)' : 'rgba(18, 28, 48, 0.78)';
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(154, 168, 194, 0.35)';
    ctx.lineWidth = selected ? 1.6 : 1;
    ctx.stroke();

    ctx.font = `700 11px ${UI_FONT}`;
    ctx.fillStyle = selected ? PALETTE.gold : PALETTE.textLight;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(w.roman, px + pillW * 0.5, pillY + pillH * 0.5 + 1);

    pillRegions.push({ type: 'wing', wingId: w.id, x: px, y: pillY, w: pillW, h: pillH });
  }

  // Emerald BEGIN HEIST CTA button
  const ctaX = cardX + 20;
  const ctaY = cardY + 182;
  const ctaW = 196;
  const ctaH = 42;
  const ctaGrad = ctx.createLinearGradient(ctaX, ctaY, ctaX + ctaW, ctaY);
  ctaGrad.addColorStop(0, '#0f9b76');
  ctaGrad.addColorStop(1, '#22e5a8');
  ctx.beginPath();
  ctx.roundRect(ctaX, ctaY, ctaW, ctaH, 10);
  ctx.fillStyle = ctaGrad;
  ctx.fill();
  ctx.strokeStyle = '#b4ffea';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.font = `700 14px ${SANS_FONT}`;
  ctx.fillStyle = '#041c15';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BEGIN HEIST  [SPACE]', ctaX + ctaW * 0.5, ctaY + ctaH * 0.5 + 1);

  // Best record pill beside CTA
  const bestRank = uiMeta.bestRanks?.[state.wingId];
  ctx.textAlign = 'left';
  ctx.font = `600 11px ${SANS_FONT}`;
  ctx.fillStyle = bestRank ? PALETTE.thiefRim : PALETTE.textMuted;
  ctx.fillText(bestRank ? `BEST: ${bestRank} RANK` : '8 WINGS · CLICK OR 1–8', ctaX + ctaW + 14, ctaY + 21);

  // Subtle bottom control whisper strip
  drawGlassPanel(ctx, (VIEWPORT.width - 680) * 0.5, VIEWPORT.height - 46, 680, 32, 10);
  ctx.font = `600 12px ${SANS_FONT}`;
  ctx.fillStyle = PALETTE.textLight;
  ctx.textAlign = 'center';
  ctx.fillText(
    'WASD Move   ·   SHIFT Crouch Cover   ·   SPACE / Click Marble Decoy   ·   E Snuff / Bell   ·   Q Steam Vent   ·   1-8 Wings',
    VIEWPORT.width * 0.5,
    VIEWPORT.height - 30,
  );

  ctx.restore();
  return {
    startButton: { x: ctaX, y: ctaY, w: ctaW, h: ctaH },
    wingPills: pillRegions,
  };
}

export function drawVictoryOverlay(ctx, state) {
  ctx.save();
  // Compact top-left Venetian extraction ledger leaving the palazzo & emerald skiff cleanly visible!
  const cardX = 32;
  const cardY = 74;
  const cardW = 410;
  const cardH = 212;
  drawGlassPanel(ctx, cardX, cardY, cardW, cardH, 16, PALETTE.emerald);

  const collected = state.relics.filter((r) => r.collected).length;
  const total = state.relics.length;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `700 11px ${SANS_FONT}`;
  ctx.fillStyle = PALETTE.emerald;
  ctx.fillText(`CANAL SKIFF EXTRACTION · WING ${state.level.roman}`, cardX + 24, cardY + 20);

  ctx.font = `700 28px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(`${state.rank} EXTRACTION`, cardX + 22, cardY + 40);

  ctx.font = `600 14px ${SANS_FONT}`;
  ctx.fillStyle = PALETTE.textLight;
  ctx.fillText(`${collected}/${total} RELICS · ${state.rank} RANK`, cardX + 24, cardY + 82);

  ctx.font = `400 13px ${SANS_FONT}`;
  ctx.fillStyle = PALETTE.textMuted;
  const secs = state.time.toFixed(1);
  ctx.fillText(
    `Wing: ${state.level.name}   |   Time: ${secs}s   |   Alerts: ${state.timesAlerted}`,
    cardX + 24,
    cardY + 108,
  );

  // Next Wing & Replay buttons
  const nextX = cardX + 24;
  const btnY = cardY + 144;
  const nextW = 196;
  const btnH = 42;
  ctx.beginPath();
  ctx.roundRect(nextX, btnY, nextW, btnH, 10);
  ctx.fillStyle = PALETTE.emerald;
  ctx.fill();
  ctx.font = `700 14px ${SANS_FONT}`;
  ctx.fillStyle = '#041c15';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const hasNext = state.wingId < WINGS.length;
  ctx.fillText(hasNext ? 'NEXT WING  [ENTER]' : 'REPLAY TOUR  [ENTER]', nextX + nextW * 0.5, btnY + btnH * 0.5 + 1);

  const repX = nextX + nextW + 14;
  const repW = 152;
  ctx.beginPath();
  ctx.roundRect(repX, btnY, repW, btnH, 10);
  ctx.fillStyle = 'rgba(20, 32, 54, 0.85)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('RETRY  [R]', repX + repW * 0.5, btnY + btnH * 0.5 + 1);

  ctx.restore();
  return {
    nextButton: { x: nextX, y: btnY, w: nextW, h: btnH },
    retryButton: { x: repX, y: btnY, w: repW, h: btnH },
  };
}

export function drawCaughtOverlay(ctx, state) {
  ctx.save();
  const cardW = 420;
  const cardH = 188;
  const cardX = (VIEWPORT.width - cardW) * 0.5;
  const cardY = (VIEWPORT.height - cardH) * 0.5;
  drawGlassPanel(ctx, cardX, cardY, cardW, cardH, 16, PALETTE.crimson);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = `700 12px ${SANS_FONT}`;
  ctx.fillStyle = PALETTE.crimson;
  ctx.fillText(`ALARM SOUNDED · WING ${state.level.roman}`, VIEWPORT.width * 0.5, cardY + 22);

  ctx.font = `700 28px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.textLight;
  ctx.fillText('WATCHMAN SPOTTED YOU', VIEWPORT.width * 0.5, cardY + 44);

  ctx.font = `400 13px ${SANS_FONT}`;
  ctx.fillStyle = PALETTE.textMuted;
  ctx.fillText('Use stained glass cover, snuff sconces, or toss glass marbles to break sight.', VIEWPORT.width * 0.5, cardY + 86);

  const btnW = 190;
  const btnH = 42;
  const btnX = (VIEWPORT.width - btnW) * 0.5;
  const btnY = cardY + 124;
  ctx.beginPath();
  ctx.roundRect(btnX, btnY, btnW, btnH, 10);
  ctx.fillStyle = PALETTE.crimson;
  ctx.fill();
  ctx.font = `700 14px ${SANS_FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.fillText('RETRY WING  [R / SPACE]', VIEWPORT.width * 0.5, btnY + btnH * 0.5 + 1);

  ctx.restore();
  return {
    retryButton: { x: btnX, y: btnY, w: btnW, h: btnH },
  };
}

export function drawPauseOverlay(ctx, state) {
  ctx.save();
  const cardW = 360;
  const cardH = 160;
  const cardX = (VIEWPORT.width - cardW) * 0.5;
  const cardY = (VIEWPORT.height - cardH) * 0.5;
  drawGlassPanel(ctx, cardX, cardY, cardW, cardH, 16, PALETTE.gold);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 26px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('HEIST PAUSED', VIEWPORT.width * 0.5, cardY + 50);

  ctx.font = `400 13px ${SANS_FONT}`;
  ctx.fillStyle = PALETTE.textLight;
  ctx.fillText(`Wing ${state.level.roman} · ${state.level.name}`, VIEWPORT.width * 0.5, cardY + 86);
  ctx.fillStyle = PALETTE.textMuted;
  ctx.fillText('Press P or Esc to resume · R to retry wing', VIEWPORT.width * 0.5, cardY + 116);
  ctx.restore();
  return {};
}
