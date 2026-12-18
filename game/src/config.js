// Core configuration, Venetian Murano color palette, simulation constants, and controls for VESPERGLASS.

export const VIEWPORT = {
  width: 1280,
  height: 720,
};

/** Fixed deterministic physics & AI step in seconds (60 Hz). */
export const FIXED_STEP = 1 / 60;

/** LocalStorage key for persisting unlocked wings and best ghost ranks. */
export const SAVE_STORAGE_KEY = 'vesperglass.progress.v1';

export const ISO_CAMERA = {
  halfWidth: 36,
  halfHeight: 19.2,
  zScale: 37,
  baseZoom: 1.0,
};

export const THIEF_CONFIG = {
  radius: 0.27,
  walkSpeed: 3.45,
  crouchSpeed: 2.05,
  sprintSpeed: 4.55,
  coverSnapDistance: 0.92,
  interactDistance: 1.55,
  marbleRange: 5.4,
  startingMarbles: 4,
  footstepIntervalWalk: 0.36,
  footstepIntervalSprint: 0.23,
  footstepNoiseWalk: 2.0,
  footstepNoiseSprint: 3.9,
  footstepNoiseCrouch: 0.45,
};

export const GUARD_CONFIG = {
  radius: 0.30,
  patrolSpeed: 1.68,
  lureSpeed: 1.95,
  searchSpeed: 2.25,
  alertSpeed: 3.05,
  fovDeg: 64,
  alertFovDeg: 78,
  visionRange: 5.9,
  waryThreshold: 30,
  alertThreshold: 72,
  caughtThreshold: 100,
  suspicionDecayRate: 13,
  searchDuration: 5.2,
  relightWorkDuration: 3.4,
  footstepInterval: 0.56,
};

export const GADGET_CONFIG = {
  marbleFlightTime: 0.42,
  marbleHearingRadius: 6.2,
  marbleLureDuration: 4.6,
  steamDuration: 10.5,
  steamRadius: 1.38,
  steamCooldown: 14.0,
  bellMaskDuration: 6.5,
  bellCooldown: 13.0,
  sconceRadius: 3.15,
};

export const PALETTE = {
  lagoonDeep: '#040913',
  lagoonMid: '#081526',
  lagoonRipple: '#18375c',
  lagoonGlow: '#29577d',
  quayStoneTop: '#24314a',
  quayStoneEdge: '#151e30',
  marbleShadow: '#121a2c',
  marbleShadowAlt: '#172138',
  marbleHighlight: '#223152',
  carpetCrimson: '#691829',
  carpetGoldTrim: '#cfa24d',
  wallTop: '#29354d',
  wallLeft: '#1d273c',
  wallRight: '#151d2e',
  wallCornice: '#4b5e82',
  pillarTop: '#3a4a6b',
  pillarLeft: '#26344f',
  pillarRight: '#1a2439',
  stainedFrame: '#161b29',
  stainedSapphire: '#2f82ed',
  stainedEmerald: '#1ec8a5',
  stainedRuby: '#d9486b',
  stainedAmber: '#f2b84b',
  furnaceBrick: '#4a2124',
  furnaceEmber: '#ff7c38',
  thiefCloak: '#1d4ed8',
  thiefCloakDark: '#0f2766',
  thiefRim: '#54f0e8',
  thiefScarf: '#38bdf8',
  guardCape: '#b91c1c',
  guardCapeDark: '#6b1218',
  guardBrass: '#f0bd4f',
  guardSteel: '#9fb2cc',
  coneQuietFill: 'rgba(246, 186, 62, 0.28)',
  coneQuietEdge: '#ffd166',
  coneWaryFill: 'rgba(255, 134, 48, 0.36)',
  coneWaryEdge: '#ff9234',
  coneAlertFill: 'rgba(239, 58, 68, 0.44)',
  coneAlertEdge: '#ff5d68',
  sconceWarm: '#ffc857',
  skiffHull: '#3d281f',
  skiffTrim: '#cfa04c',
  skiffLantern: '#22e5a8',
  ghostTeal: '#46f0e4',
  steamCore: '#f6efe0',
  steamMist: '#c2d3e8',
  hudGlass: 'rgba(8, 13, 24, 0.78)',
  hudBorder: 'rgba(218, 178, 96, 0.42)',
  textLight: '#f4f1ea',
  textMuted: '#9aa8c2',
  gold: '#f2c76b',
  emerald: '#2ce6a8',
  crimson: '#ff5c67',
};

export const UI_FONT = '"Palatino Linotype", "Book Antiqua", Georgia, serif';
export const SANS_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
