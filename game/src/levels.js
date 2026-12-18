// Eight handcrafted Venetian Murano Glassworks & Canal Palazzo wings (Wing I through Wing VIII).
import { GADGET_CONFIG, GUARD_CONFIG } from './config.js';

function makePillar(cx, cy, r = 0.38) {
  return { cx, cy, r, x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r, z1: 1.24 };
}

function makeGlass(x0, y0, x1, y1, hue = 'sapphire') {
  return { x0, y0, x1, y1, z1: 0.90, hue };
}

function makeWall(x0, y0, x1, y1, z1 = 1.18, blocksSight = true, archWindows = false) {
  return { x0, y0, x1, y1, z1, blocksSight, archWindows };
}

function makePerimeter(cols, rows) {
  return [
    // Tall back North-West facade (along x = 0..0.45) and North-East facade (along y = 0..0.45)
    makeWall(0, 0, cols, 0.45, 1.55, true, true),
    makeWall(0, 0.45, 0.45, rows, 1.55, true, true),
    // Low front quay corner stone bollards so camera & sightlines stay crystal clear
    makeWall(0.45, rows - 0.32, 2.2, rows, 0.36, false, false),
    makeWall(cols - 0.32, 0.45, cols, 2.2, 0.36, false, false),
  ];
}

export const WINGS = [
  // --------------------------------------------------------------------------- WING I
  {
    id: 1,
    roman: 'I',
    name: 'Atrium of Moonlit Glass',
    subtitle: 'Crouch behind Murano stained glass and slip to the canal skiff.',
    cols: 17,
    rows: 12,
    marbles: 3,
    spawn: { x: 2.0, y: 9.8, facing: -0.4 },
    skiffExit: {
      dockX: 15.8,
      dockY: 9.6,
      skiffX: 17.55,
      skiffY: 9.6,
      angle: Math.PI * 0.5,
      pier: { x0: 15.2, y0: 9.0, x1: 17.1, y1: 10.2 },
    },
    carpets: [
      { x0: 3.5, y0: 4.8, x1: 14.0, y1: 6.8 },
    ],
    walls: [
      ...makePerimeter(17, 12),
      makeWall(6.2, 0.45, 6.7, 3.6, 1.25),
      makeWall(10.8, 7.6, 11.3, 11.4, 1.12),
    ],
    pillars: [
      makePillar(4.3, 3.4),
      makePillar(9.1, 3.4),
      makePillar(9.1, 8.2),
      makePillar(13.6, 3.4),
    ],
    stainedGlass: [
      makeGlass(3.4, 6.9, 5.4, 7.18, 'sapphire'),
      makeGlass(7.4, 4.9, 7.68, 6.9, 'emerald'),
      makeGlass(11.8, 4.7, 13.8, 4.98, 'amber'),
    ],
    furnaces: [],
    sconces: [
      { id: 'w1-s1', x: 5.5, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w1-s2', x: 11.6, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
    ],
    steamValves: [],
    bells: [],
    relics: [
      { id: 'w1-r1', x: 8.6, y: 2.2, kind: 'chalice', name: 'Lunar Sun-Chalice' },
      { id: 'w1-r2', x: 14.2, y: 6.0, kind: 'crown', name: 'Lagoon Diadem' },
    ],
    guards: [
      {
        id: 'w1-g1',
        x: 6.2,
        y: 5.6,
        facing: 0,
        visionRange: 5.5,
        fovDeg: 62,
        waypoints: [
          { x: 5.4, y: 5.8, pause: 1.0, lookAngle: 0.1 },
          { x: 6.4, y: 7.7, pause: 0.9, lookAngle: -0.6 },
          { x: 10.2, y: 7.5, pause: 1.1, lookAngle: -1.4 },
          { x: 10.2, y: 4.1, pause: 1.0, lookAngle: Math.PI },
          { x: 8.3, y: 2.8, pause: 0.9, lookAngle: 1.6 },
        ],
      },
      {
        id: 'w1-g2',
        x: 13.5,
        y: 8.6,
        facing: Math.PI,
        visionRange: 5.2,
        fovDeg: 60,
        waypoints: [
          { x: 14.6, y: 8.2, pause: 1.1, lookAngle: Math.PI * 0.85 },
          { x: 12.2, y: 8.2, pause: 1.0, lookAngle: -Math.PI * 0.5 },
          { x: 12.4, y: 5.8, pause: 1.0, lookAngle: 0.0 },
        ],
      },
    ],
  },

  // --------------------------------------------------------------------------- WING II
  {
    id: 2,
    roman: 'II',
    name: 'Cloister of Sconces',
    subtitle: 'Snuff sconces [E] to carve shadow paths and lure watchmen with glass marbles [1].',
    cols: 18,
    rows: 12,
    marbles: 4,
    spawn: { x: 1.8, y: 10.2, facing: -0.6 },
    skiffExit: {
      dockX: 16.8,
      dockY: 9.8,
      skiffX: 18.55,
      skiffY: 9.8,
      angle: Math.PI * 0.5,
      pier: { x0: 16.2, y0: 9.2, x1: 18.1, y1: 10.4 },
    },
    carpets: [
      { x0: 2.5, y0: 5.2, x1: 15.5, y1: 6.9 },
    ],
    walls: [
      ...makePerimeter(18, 12),
      makeWall(5.2, 3.2, 5.7, 7.6, 1.2),
      makeWall(11.4, 0.45, 11.9, 4.4, 1.25),
      makeWall(11.4, 7.4, 11.9, 11.4, 1.12),
    ],
    pillars: [
      makePillar(3.4, 3.4),
      makePillar(8.4, 3.2),
      makePillar(8.4, 8.6),
      makePillar(14.5, 3.4),
    ],
    stainedGlass: [
      makeGlass(2.6, 7.8, 4.5, 8.08, 'sapphire'),
      makeGlass(7.2, 5.4, 9.4, 5.68, 'ruby'),
      makeGlass(13.2, 7.4, 15.1, 7.68, 'emerald'),
    ],
    furnaces: [],
    sconces: [
      { id: 'w2-s1', x: 5.0, y: 8.6, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w2-s2', x: 8.4, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w2-s3', x: 14.5, y: 5.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
    ],
    steamValves: [],
    bells: [],
    relics: [
      { id: 'w2-r1', x: 3.1, y: 2.0, kind: 'chalice', name: 'Murano Amber Chalice' },
      { id: 'w2-r2', x: 14.6, y: 2.3, kind: 'astrolabe', name: 'Doge Astrolabe' },
    ],
    guards: [
      {
        id: 'w2-g1',
        x: 6.5,
        y: 3.6,
        facing: 1.2,
        waypoints: [
          { x: 6.8, y: 2.2, pause: 1.0, lookAngle: Math.PI },
          { x: 10.1, y: 2.2, pause: 1.1, lookAngle: 1.5 },
          { x: 10.1, y: 7.5, pause: 1.0, lookAngle: Math.PI },
          { x: 6.8, y: 7.5, pause: 1.0, lookAngle: -1.4 },
        ],
      },
      {
        id: 'w2-g2',
        x: 13.4,
        y: 5.8,
        facing: Math.PI,
        waypoints: [
          { x: 13.4, y: 2.3, pause: 1.2, lookAngle: 0.2 },
          { x: 15.8, y: 2.3, pause: 1.0, lookAngle: Math.PI * 0.5 },
          { x: 15.8, y: 6.4, pause: 1.1, lookAngle: Math.PI },
          { x: 13.1, y: 6.4, pause: 0.9, lookAngle: -Math.PI * 0.5 },
        ],
      },
    ],
  },

  // --------------------------------------------------------------------------- WING III
  {
    id: 3,
    roman: 'III',
    name: 'Bellows & Steam Gallery',
    subtitle: 'Vent steam [Q] to cleave intersecting watchman cones across the kiln nave.',
    cols: 18,
    rows: 13,
    marbles: 4,
    spawn: { x: 1.9, y: 10.6, facing: -0.5 },
    skiffExit: {
      dockX: 16.8,
      dockY: 10.5,
      skiffX: 18.55,
      skiffY: 10.5,
      angle: Math.PI * 0.5,
      pier: { x0: 16.2, y0: 9.9, x1: 18.1, y1: 11.1 },
    },
    carpets: [
      { x0: 3.0, y0: 5.4, x1: 15.0, y1: 7.3 },
    ],
    walls: [
      ...makePerimeter(18, 13),
      makeWall(6.8, 0.45, 7.3, 4.1, 1.22),
      makeWall(11.4, 8.2, 11.9, 12.2, 1.14),
    ],
    pillars: [
      makePillar(4.5, 4.2),
      makePillar(9.2, 4.2),
      makePillar(9.2, 8.9),
      makePillar(14.0, 4.2),
    ],
    stainedGlass: [
      makeGlass(3.1, 7.8, 5.2, 8.08, 'emerald'),
      makeGlass(12.6, 5.1, 14.8, 5.38, 'sapphire'),
    ],
    furnaces: [
      { x0: 4.0, y0: 1.4, x1: 5.5, y1: 2.6, z1: 1.15 },
      { x0: 13.0, y0: 1.4, x1: 14.5, y1: 2.6, z1: 1.15 },
    ],
    sconces: [
      { id: 'w3-s1', x: 9.2, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w3-s2', x: 6.8, y: 9.8, lit: true, radius: GADGET_CONFIG.sconceRadius },
    ],
    steamValves: [
      { id: 'w3-v1', x: 7.4, y: 6.3, cloudX: 8.6, cloudY: 6.3 },
      { id: 'w3-v2', x: 12.2, y: 6.9, cloudX: 13.2, cloudY: 7.0 },
    ],
    bells: [],
    relics: [
      { id: 'w3-r1', x: 8.9, y: 2.2, kind: 'chalice', name: 'Kiln-Forged Chalice' },
      { id: 'w3-r2', x: 15.6, y: 3.1, kind: 'crown', name: 'Glassblower Crown' },
    ],
    guards: [
      {
        id: 'w3-g1',
        x: 6.0,
        y: 6.2,
        facing: 0.2,
        waypoints: [
          { x: 5.2, y: 6.4, pause: 1.1, lookAngle: 0.0 },
          { x: 10.6, y: 6.4, pause: 1.2, lookAngle: -1.5 },
          { x: 10.6, y: 3.2, pause: 1.0, lookAngle: Math.PI },
          { x: 8.0, y: 3.2, pause: 1.0, lookAngle: 1.55 },
        ],
      },
      {
        id: 'w3-g2',
        x: 13.4,
        y: 8.6,
        facing: Math.PI,
        waypoints: [
          { x: 15.6, y: 8.6, pause: 1.1, lookAngle: -1.5 },
          { x: 15.6, y: 3.3, pause: 1.0, lookAngle: Math.PI },
          { x: 12.0, y: 3.3, pause: 1.1, lookAngle: 1.5 },
          { x: 12.0, y: 8.6, pause: 0.9, lookAngle: 0.0 },
        ],
      },
    ],
  },

  // --------------------------------------------------------------------------- WING IV (HERO SHOWPIECE)
  {
    id: 4,
    roman: 'IV',
    name: 'Mirror Palazzo',
    subtitle: 'Signature Venetian atrium: weave stained glass, snuffed sconces, and steam clouds.',
    cols: 19,
    rows: 13,
    marbles: 4,
    spawn: { x: 1.9, y: 10.3, facing: -0.5 },
    skiffExit: {
      dockX: 17.6,
      dockY: 10.4,
      skiffX: 19.45,
      skiffY: 10.4,
      angle: Math.PI * 0.5,
      pier: { x0: 17.0, y0: 9.8, x1: 19.0, y1: 11.0 },
    },
    carpets: [
      { x0: 2.8, y0: 5.2, x1: 16.0, y1: 7.2 },
      { x0: 13.0, y0: 2.2, x1: 15.2, y1: 7.2 },
    ],
    walls: [
      ...makePerimeter(19, 13),
      makeWall(6.4, 0.45, 6.9, 3.8, 1.28),
      makeWall(11.6, 8.6, 12.1, 12.2, 1.12),
    ],
    pillars: [
      makePillar(4.0, 3.3),
      makePillar(9.2, 3.1),
      makePillar(9.2, 9.2),
      makePillar(15.6, 3.3),
    ],
    stainedGlass: [
      makeGlass(3.4, 7.6, 5.6, 7.88, 'sapphire'),
      makeGlass(7.8, 4.9, 8.08, 7.2, 'emerald'),
      makeGlass(13.1, 7.7, 15.2, 7.98, 'amber'),
    ],
    furnaces: [
      { x0: 2.0, y0: 1.4, x1: 3.3, y1: 2.5, z1: 1.1 },
    ],
    sconces: [
      { id: 'w4-s1', x: 5.3, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w4-s2', x: 10.4, y: 5.2, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w4-s3', x: 14.8, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
    ],
    steamValves: [
      { id: 'w4-v1', x: 11.1, y: 6.2, cloudX: 12.2, cloudY: 6.0 },
      { id: 'w4-v2', x: 5.5, y: 9.7, cloudX: 6.7, cloudY: 9.7 },
    ],
    bells: [
      { id: 'w4-b1', x: 3.1, y: 5.3 },
    ],
    relics: [
      { id: 'w4-r1', x: 4.9, y: 2.1, kind: 'chalice', name: 'Vesper Sun-Chalice' },
      { id: 'w4-r2', x: 14.1, y: 3.1, kind: 'crown', name: 'Murano Sunburst Crown' },
      { id: 'w4-r3', x: 14.1, y: 6.2, kind: 'astrolabe', name: 'Venetian Mirror Astrolabe' },
    ],
    guards: [
      {
        id: 'w4-g1',
        x: 4.2,
        y: 5.0,
        facing: 0.35,
        visionRange: 5.7,
        fovDeg: 64,
        waypoints: [
          { x: 3.9, y: 4.8, pause: 1.2, lookAngle: 0.4 },
          { x: 6.5, y: 6.2, pause: 1.1, lookAngle: 1.9 },
          { x: 6.4, y: 9.2, pause: 1.0, lookAngle: Math.PI },
          { x: 2.7, y: 9.2, pause: 0.9, lookAngle: -1.4 },
          { x: 2.7, y: 6.6, pause: 0.9, lookAngle: 0.2 },
        ],
      },
      {
        id: 'w4-g2',
        x: 9.5,
        y: 2.4,
        facing: 1.5,
        visionRange: 5.8,
        fovDeg: 64,
        waypoints: [
          { x: 8.6, y: 2.2, pause: 1.0, lookAngle: 1.3 },
          { x: 11.4, y: 2.2, pause: 1.0, lookAngle: 1.8 },
          { x: 11.4, y: 4.8, pause: 1.1, lookAngle: Math.PI },
          { x: 9.2, y: 4.6, pause: 0.9, lookAngle: -1.5 },
        ],
      },
      {
        id: 'w4-g3',
        x: 15.2,
        y: 6.1,
        facing: Math.PI,
        visionRange: 5.9,
        fovDeg: 66,
        waypoints: [
          { x: 15.7, y: 5.9, pause: 1.2, lookAngle: Math.PI },
          { x: 15.7, y: 9.0, pause: 1.0, lookAngle: -2.2 },
          { x: 13.0, y: 9.0, pause: 1.0, lookAngle: -1.6 },
          { x: 12.6, y: 5.4, pause: 1.1, lookAngle: 0.0 },
        ],
      },
    ],
  },

  // --------------------------------------------------------------------------- WING V
  {
    id: 5,
    roman: 'V',
    name: 'Campanile Belfry',
    subtitle: 'Ring the bronze bell [E] to mask footsteps during tense near-miss escapes.',
    cols: 19,
    rows: 13,
    marbles: 4,
    spawn: { x: 2.0, y: 10.6, facing: -0.4 },
    skiffExit: {
      dockX: 17.6,
      dockY: 10.6,
      skiffX: 19.45,
      skiffY: 10.6,
      angle: Math.PI * 0.5,
      pier: { x0: 17.0, y0: 10.0, x1: 19.0, y1: 11.2 },
    },
    carpets: [
      { x0: 2.6, y0: 5.4, x1: 16.5, y1: 7.4 },
    ],
    walls: [
      ...makePerimeter(19, 13),
      makeWall(6.2, 0.45, 6.7, 4.4, 1.26),
      makeWall(12.2, 0.45, 12.7, 4.4, 1.26),
      makeWall(9.2, 8.2, 9.7, 12.2, 1.14),
    ],
    pillars: [
      makePillar(4.0, 3.6),
      makePillar(9.4, 3.4),
      makePillar(14.8, 3.6),
      makePillar(5.8, 9.2),
      makePillar(13.2, 9.2),
    ],
    stainedGlass: [
      makeGlass(3.4, 7.6, 5.5, 7.88, 'ruby'),
      makeGlass(8.2, 5.2, 10.5, 5.48, 'amber'),
      makeGlass(13.7, 7.3, 15.8, 7.58, 'sapphire'),
    ],
    furnaces: [],
    sconces: [
      { id: 'w5-s1', x: 4.2, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w5-s2', x: 9.4, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w5-s3', x: 15.0, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
    ],
    steamValves: [
      { id: 'w5-v1', x: 11.6, y: 6.6, cloudX: 12.6, cloudY: 6.6 },
    ],
    bells: [
      { id: 'w5-b1', x: 4.9, y: 6.4 },
      { id: 'w5-b2', x: 14.5, y: 5.5 },
    ],
    relics: [
      { id: 'w5-r1', x: 3.3, y: 2.1, kind: 'chalice', name: 'Belfry Chime-Chalice' },
      { id: 'w5-r2', x: 9.4, y: 2.2, kind: 'crown', name: 'Bronze Campanile Crown' },
      { id: 'w5-r3', x: 15.8, y: 2.2, kind: 'astrolabe', name: 'Nocturne Compass' },
    ],
    guards: [
      {
        id: 'w5-g1',
        x: 5.2,
        y: 6.4,
        facing: 0.2,
        waypoints: [
          { x: 4.2, y: 6.4, pause: 1.0, lookAngle: 0.0 },
          { x: 7.4, y: 6.4, pause: 1.1, lookAngle: 1.4 },
          { x: 7.4, y: 9.6, pause: 0.9, lookAngle: Math.PI },
          { x: 3.8, y: 9.6, pause: 1.0, lookAngle: -1.4 },
        ],
      },
      {
        id: 'w5-g2',
        x: 9.4,
        y: 3.8,
        facing: 1.5,
        waypoints: [
          { x: 8.2, y: 2.4, pause: 1.0, lookAngle: 0.1 },
          { x: 10.9, y: 2.4, pause: 1.0, lookAngle: 1.6 },
          { x: 10.9, y: 6.9, pause: 1.1, lookAngle: Math.PI },
          { x: 8.0, y: 6.9, pause: 1.0, lookAngle: -1.6 },
        ],
      },
      {
        id: 'w5-g3',
        x: 15.4,
        y: 6.6,
        facing: Math.PI,
        waypoints: [
          { x: 16.4, y: 4.8, pause: 1.0, lookAngle: Math.PI },
          { x: 13.2, y: 4.8, pause: 1.0, lookAngle: 1.5 },
          { x: 12.2, y: 8.5, pause: 1.0, lookAngle: 0.0 },
          { x: 16.4, y: 8.8, pause: 1.0, lookAngle: -1.6 },
        ],
      },
    ],
  },

  // --------------------------------------------------------------------------- WING VI
  {
    id: 6,
    roman: 'VI',
    name: 'Kiln Foundry Canal',
    subtitle: 'Glowing glass furnaces illuminate halls—use steam vents and pillars to slip past.',
    cols: 19,
    rows: 13,
    marbles: 4,
    spawn: { x: 1.8, y: 10.6, facing: -0.5 },
    skiffExit: {
      dockX: 17.6,
      dockY: 10.5,
      skiffX: 19.45,
      skiffY: 10.5,
      angle: Math.PI * 0.5,
      pier: { x0: 17.0, y0: 9.9, x1: 19.0, y1: 11.1 },
    },
    carpets: [
      { x0: 3.4, y0: 5.5, x1: 15.6, y1: 7.3 },
    ],
    walls: [
      ...makePerimeter(19, 13),
      makeWall(7.0, 0.45, 7.5, 4.3, 1.24),
      makeWall(12.2, 8.1, 12.7, 12.2, 1.14),
    ],
    pillars: [
      makePillar(4.5, 4.3),
      makePillar(9.6, 3.8),
      makePillar(9.6, 9.0),
      makePillar(14.8, 4.3),
    ],
    stainedGlass: [
      makeGlass(2.9, 7.8, 5.1, 8.08, 'amber'),
      makeGlass(8.1, 5.8, 8.38, 7.9, 'emerald'),
      makeGlass(13.8, 6.2, 16.0, 6.48, 'ruby'),
    ],
    furnaces: [
      { x0: 3.2, y0: 1.3, x1: 4.9, y1: 2.6, z1: 1.18 },
      { x0: 9.0, y0: 1.3, x1: 10.7, y1: 2.6, z1: 1.18 },
      { x0: 14.5, y0: 1.3, x1: 16.2, y1: 2.6, z1: 1.18 },
    ],
    sconces: [
      { id: 'w6-s1', x: 6.2, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w6-s2', x: 11.4, y: 5.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
    ],
    steamValves: [
      { id: 'w6-v1', x: 6.4, y: 6.8, cloudX: 7.5, cloudY: 6.7 },
      { id: 'w6-v2', x: 12.6, y: 5.0, cloudX: 13.7, cloudY: 5.0 },
    ],
    bells: [],
    relics: [
      { id: 'w6-r1', x: 5.6, y: 2.2, kind: 'chalice', name: 'Ember-Heart Chalice' },
      { id: 'w6-r2', x: 11.5, y: 2.2, kind: 'astrolabe', name: 'Crucible Sextant' },
      { id: 'w6-r3', x: 16.4, y: 4.8, kind: 'crown', name: 'Murano Forge Crown' },
    ],
    guards: [
      {
        id: 'w6-g1',
        x: 5.8,
        y: 6.1,
        facing: 0,
        waypoints: [
          { x: 4.2, y: 6.1, pause: 0.9, lookAngle: 0.0 },
          { x: 7.4, y: 6.1, pause: 1.0, lookAngle: -1.5 },
          { x: 7.4, y: 9.6, pause: 1.0, lookAngle: Math.PI },
          { x: 4.2, y: 9.6, pause: 0.9, lookAngle: -1.5 },
        ],
      },
      {
        id: 'w6-g2',
        x: 11.0,
        y: 3.6,
        facing: 1.5,
        waypoints: [
          { x: 8.6, y: 3.3, pause: 1.0, lookAngle: 0.1 },
          { x: 12.5, y: 3.3, pause: 1.1, lookAngle: 1.6 },
          { x: 12.5, y: 6.8, pause: 1.0, lookAngle: Math.PI },
          { x: 9.2, y: 6.8, pause: 1.0, lookAngle: -1.5 },
        ],
      },
      {
        id: 'w6-g3',
        x: 15.6,
        y: 8.2,
        facing: Math.PI,
        waypoints: [
          { x: 16.6, y: 7.8, pause: 1.0, lookAngle: -1.6 },
          { x: 16.6, y: 3.4, pause: 1.1, lookAngle: Math.PI },
          { x: 13.2, y: 3.4, pause: 1.0, lookAngle: 1.6 },
          { x: 13.2, y: 8.8, pause: 1.0, lookAngle: 0.0 },
        ],
      },
    ],
  },

  // --------------------------------------------------------------------------- WING VII
  {
    id: 7,
    roman: 'VII',
    name: "Doge's Treasury Vault",
    subtitle: 'Maze of jewel-stained glass partitions and overlapping treasury guards.',
    cols: 20,
    rows: 13,
    marbles: 5,
    spawn: { x: 1.8, y: 10.7, facing: -0.5 },
    skiffExit: {
      dockX: 18.6,
      dockY: 10.6,
      skiffX: 20.45,
      skiffY: 10.6,
      angle: Math.PI * 0.5,
      pier: { x0: 18.0, y0: 10.0, x1: 20.0, y1: 11.2 },
    },
    carpets: [
      { x0: 2.8, y0: 5.2, x1: 17.0, y1: 7.1 },
      { x0: 8.8, y0: 2.0, x1: 11.2, y1: 10.4 },
    ],
    walls: [
      ...makePerimeter(20, 13),
      makeWall(6.2, 0.45, 6.7, 4.2, 1.25),
      makeWall(13.3, 0.45, 13.8, 4.2, 1.25),
      makeWall(6.2, 8.6, 6.7, 12.2, 1.12),
      makeWall(13.3, 8.6, 13.8, 12.2, 1.12),
    ],
    pillars: [
      makePillar(3.6, 3.3),
      makePillar(9.9, 3.5),
      makePillar(9.9, 9.2),
      makePillar(16.6, 3.3),
    ],
    stainedGlass: [
      makeGlass(3.1, 7.2, 5.2, 7.48, 'sapphire'),
      makeGlass(7.8, 5.2, 8.08, 7.4, 'ruby'),
      makeGlass(11.9, 5.2, 12.18, 7.4, 'emerald'),
      makeGlass(14.8, 7.2, 16.9, 7.48, 'amber'),
    ],
    furnaces: [],
    sconces: [
      { id: 'w7-s1', x: 4.5, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w7-s2', x: 10.0, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w7-s3', x: 15.6, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w7-s4', x: 10.0, y: 8.6, lit: true, radius: GADGET_CONFIG.sconceRadius },
    ],
    steamValves: [
      { id: 'w7-v1', x: 6.9, y: 6.2, cloudX: 7.5, cloudY: 6.2 },
      { id: 'w7-v2', x: 13.0, y: 6.2, cloudX: 12.5, cloudY: 6.2 },
    ],
    bells: [
      { id: 'w7-b1', x: 3.1, y: 5.5 },
    ],
    relics: [
      { id: 'w7-r1', x: 3.1, y: 2.0, kind: 'chalice', name: 'Doge Golden Chalice' },
      { id: 'w7-r2', x: 10.0, y: 2.2, kind: 'crown', name: 'Venetian Doge Corno' },
      { id: 'w7-r3', x: 16.8, y: 2.0, kind: 'astrolabe', name: 'Adriatic Celestial Sphere' },
    ],
    guards: [
      {
        id: 'w7-g1',
        x: 4.6,
        y: 6.2,
        facing: 0,
        waypoints: [
          { x: 3.8, y: 6.2, pause: 0.9, lookAngle: -1.5 },
          { x: 5.5, y: 2.3, pause: 1.0, lookAngle: Math.PI },
          { x: 5.5, y: 9.6, pause: 1.0, lookAngle: -0.4 },
          { x: 3.2, y: 9.6, pause: 0.9, lookAngle: -1.4 },
        ],
      },
      {
        id: 'w7-g2',
        x: 10.0,
        y: 5.8,
        facing: 0,
        waypoints: [
          { x: 8.7, y: 4.3, pause: 1.0, lookAngle: 0.0 },
          { x: 11.4, y: 4.3, pause: 1.0, lookAngle: 1.6 },
          { x: 11.4, y: 8.2, pause: 1.0, lookAngle: Math.PI },
          { x: 8.7, y: 8.2, pause: 1.0, lookAngle: -1.6 },
        ],
      },
      {
        id: 'w7-g3',
        x: 15.8,
        y: 5.8,
        facing: Math.PI,
        waypoints: [
          { x: 14.7, y: 2.4, pause: 1.0, lookAngle: 0.0 },
          { x: 17.5, y: 2.4, pause: 1.0, lookAngle: 1.5 },
          { x: 17.5, y: 9.2, pause: 1.0, lookAngle: Math.PI },
          { x: 14.7, y: 9.2, pause: 1.0, lookAngle: -1.5 },
        ],
      },
    ],
  },

  // --------------------------------------------------------------------------- WING VIII
  {
    id: 8,
    roman: 'VIII',
    name: 'Grand Murano Arsenal',
    subtitle: 'Four watchmen, furnaces, steam valves, sconces, and four priceless Venetian relics.',
    cols: 20,
    rows: 14,
    marbles: 5,
    spawn: { x: 1.9, y: 11.6, facing: -0.5 },
    skiffExit: {
      dockX: 18.6,
      dockY: 11.4,
      skiffX: 20.45,
      skiffY: 11.4,
      angle: Math.PI * 0.5,
      pier: { x0: 18.0, y0: 10.8, x1: 20.0, y1: 12.0 },
    },
    carpets: [
      { x0: 2.5, y0: 6.0, x1: 17.5, y1: 7.9 },
      { x0: 9.0, y0: 2.0, x1: 11.0, y1: 11.6 },
    ],
    walls: [
      ...makePerimeter(20, 14),
      makeWall(6.5, 0.45, 7.0, 4.3, 1.28),
      makeWall(13.0, 0.45, 13.5, 4.3, 1.28),
      makeWall(6.5, 9.2, 7.0, 13.2, 1.12),
      makeWall(13.0, 9.2, 13.5, 13.2, 1.12),
    ],
    pillars: [
      makePillar(4.0, 4.1),
      makePillar(9.9, 4.1),
      makePillar(9.9, 9.6),
      makePillar(16.0, 4.1),
    ],
    stainedGlass: [
      makeGlass(3.1, 8.2, 5.2, 8.48, 'emerald'),
      makeGlass(8.2, 5.4, 8.48, 7.6, 'sapphire'),
      makeGlass(11.6, 5.4, 11.88, 7.6, 'ruby'),
      makeGlass(14.8, 8.2, 16.9, 8.48, 'amber'),
    ],
    furnaces: [
      { x0: 2.2, y0: 1.4, x1: 3.6, y1: 2.6, z1: 1.16 },
      { x0: 16.4, y0: 1.4, x1: 17.8, y1: 2.6, z1: 1.16 },
    ],
    sconces: [
      { id: 'w8-s1', x: 5.0, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w8-s2', x: 10.0, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w8-s3', x: 15.0, y: 1.0, lit: true, radius: GADGET_CONFIG.sconceRadius },
      { id: 'w8-s4', x: 10.0, y: 10.8, lit: true, radius: GADGET_CONFIG.sconceRadius },
    ],
    steamValves: [
      { id: 'w8-v1', x: 7.4, y: 6.9, cloudX: 8.3, cloudY: 6.9 },
      { id: 'w8-v2', x: 12.6, y: 6.9, cloudX: 11.8, cloudY: 6.9 },
    ],
    bells: [
      { id: 'w8-b1', x: 3.2, y: 6.2 },
      { id: 'w8-b2', x: 16.8, y: 6.2 },
    ],
    relics: [
      { id: 'w8-r1', x: 5.1, y: 2.1, kind: 'chalice', name: 'Imperial Sun-Chalice' },
      { id: 'w8-r2', x: 10.0, y: 2.2, kind: 'crown', name: 'Grand Lagoon Tiara' },
      { id: 'w8-r3', x: 14.9, y: 2.1, kind: 'astrolabe', name: 'Star of Murano' },
      { id: 'w8-r4', x: 10.0, y: 6.9, kind: 'chalice', name: 'Vesper Ruby Goblet' },
    ],
    guards: [
      {
        id: 'w8-g1',
        x: 4.8,
        y: 6.8,
        facing: 0,
        patrolSpeed: 1.78,
        waypoints: [
          { x: 4.2, y: 6.8, pause: 0.9, lookAngle: -1.4 },
          { x: 5.8, y: 2.8, pause: 0.9, lookAngle: Math.PI },
          { x: 5.8, y: 10.4, pause: 0.9, lookAngle: -0.2 },
          { x: 3.4, y: 10.4, pause: 0.9, lookAngle: -1.5 },
        ],
      },
      {
        id: 'w8-g2',
        x: 9.2,
        y: 3.0,
        facing: 1.5,
        patrolSpeed: 1.78,
        waypoints: [
          { x: 8.2, y: 2.5, pause: 0.9, lookAngle: 0.0 },
          { x: 11.8, y: 2.5, pause: 0.9, lookAngle: 1.6 },
          { x: 11.8, y: 4.9, pause: 0.9, lookAngle: Math.PI },
          { x: 8.2, y: 4.9, pause: 0.9, lookAngle: -1.6 },
        ],
      },
      {
        id: 'w8-g3',
        x: 10.0,
        y: 8.8,
        facing: -1.5,
        patrolSpeed: 1.72,
        waypoints: [
          { x: 8.3, y: 8.5, pause: 0.9, lookAngle: -0.2 },
          { x: 11.7, y: 8.5, pause: 0.9, lookAngle: 1.5 },
          { x: 11.7, y: 11.6, pause: 0.9, lookAngle: Math.PI },
          { x: 8.3, y: 11.6, pause: 0.9, lookAngle: -1.5 },
        ],
      },
      {
        id: 'w8-g4',
        x: 16.0,
        y: 6.8,
        facing: Math.PI,
        patrolSpeed: 1.80,
        waypoints: [
          { x: 14.8, y: 2.8, pause: 0.9, lookAngle: 0.0 },
          { x: 17.6, y: 2.8, pause: 0.9, lookAngle: 1.5 },
          { x: 17.6, y: 10.0, pause: 0.9, lookAngle: Math.PI },
          { x: 14.8, y: 10.0, pause: 0.9, lookAngle: -1.5 },
        ],
      },
    ],
  },
];

export function getWingById(wingId) {
  return WINGS.find((w) => w.id === wingId) ?? WINGS[0];
}
