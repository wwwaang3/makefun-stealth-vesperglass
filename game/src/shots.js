// Deterministic ?shot=heist|title|recovery|victory&seed=1 simulation staging using real fixed-step ticks.
import { FIXED_STEP } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_VICTORY } from './render.js';

function steerToward(sim, tx, ty, opts = {}) {
  const p = sim.state.player;
  const dx = tx - p.x;
  const dy = ty - p.y;
  const dist = Math.hypot(dx, dy);
  if (dist < (opts.stopDist ?? 0.2)) {
    return {
      arrived: true,
      controls: {
        moveX: 0,
        moveY: 0,
        crouch: Boolean(opts.crouch),
        sprint: false,
      },
    };
  }
  return {
    arrived: false,
    controls: {
      moveX: dx / dist,
      moveY: dy / dist,
      crouch: Boolean(opts.crouch),
      sprint: Boolean(opts.sprint),
    },
  };
}

function runWaypoint(sim, tx, ty, maxSeconds, opts = {}, stopPredicate = null) {
  const steps = Math.round(maxSeconds / FIXED_STEP);
  for (let i = 0; i < steps; i += 1) {
    if (sim.state.outcome !== 'playing') return false;
    if (stopPredicate && stopPredicate(sim.state)) return true;
    const { arrived, controls } = steerToward(sim, tx, ty, opts);
    if (arrived) return true;
    sim.step(FIXED_STEP, controls, false);
  }
  return false;
}

function waitTicks(sim, seconds, controls = {}, stopPredicate = null) {
  const steps = Math.round(seconds / FIXED_STEP);
  for (let i = 0; i < steps; i += 1) {
    if (sim.state.outcome !== 'playing') break;
    if (stopPredicate && stopPredicate(sim.state)) break;
    sim.step(FIXED_STEP, controls, false);
  }
}

function stageHeistShot(sim) {
  sim.loadWing(4);

  // 1. Toss marble south-east to distract Guard 1, collect Sun-Chalice w4-r1 (1/3 RELICS)
  sim.step(FIXED_STEP, { throwMarble: true, aimWorldX: 5.8, aimWorldY: 9.2 }, false);
  runWaypoint(sim, 1.3, 6.2, 2.2, { crouch: false });
  runWaypoint(sim, 1.3, 3.3, 2.0, { crouch: false });
  runWaypoint(sim, 4.9, 2.0, 2.2, { crouch: false });

  // 2. Circle silently along far-west & south quay shadow to east gallery
  runWaypoint(sim, 1.3, 3.4, 2.2, { crouch: false });
  runWaypoint(sim, 1.5, 11.4, 3.2, { crouch: false });
  runWaypoint(sim, 10.6, 11.4, 3.6, { crouch: false });

  // 3. Vent steam at w4-v1 (billowing cloud at 12.2, 6.0), move Guard 3 to far east (16.0, 5.9)
  runWaypoint(sim, 10.8, 6.3, 2.4, { crouch: false });
  sim.step(FIXED_STEP, { ventSteam: true }, false);
  sim.step(FIXED_STEP, { throwMarble: true, aimWorldX: 16.0, aimWorldY: 5.9 }, false);
  waitTicks(sim, 1.0, { crouch: true });

  // Snuff sconce w4-s2 (10.4, 5.2) -> baits Guard 2 to RELIGHT!
  // Toss marble from (10.4, 5.3) to (15.4, 5.9) (within 5.4 marbleRange!) so Guard 3 stands ~3.2 tiles EAST
  // of the steam cloud facing straight WEST, cleaving his vision cone into two wide bright beams around the steam!
  runWaypoint(sim, 10.4, 5.3, 0.8, { crouch: false });
  sim.step(FIXED_STEP, { interact: true }, false);
  sim.step(FIXED_STEP, { throwMarble: true, aimWorldX: 15.4, aimWorldY: 5.9 }, false);

  // 4. Cut swiftly south-west beneath emerald glass (saving 1 marble in inventory!)
  runWaypoint(sim, 8.6, 8.2, 1.1, { sprint: true });
  runWaypoint(sim, 6.1, 8.35, 0.9, { sprint: true });

  // 5. Step north-east of sapphire glass (5.9, 6.5) to raise Guard 1 to ~68% WARY ?,
  // then retreat around RIGHT edge to (4.7, 8.35) so Guard 1 stays ~48-58% WARY ? clearly separated from thief!
  runWaypoint(sim, 5.9, 6.5, 0.8, { crouch: false });
  waitTicks(sim, 1.8, { crouch: false }, (st) => st.guards[0].suspicion >= 68);
  runWaypoint(sim, 6.0, 8.35, 0.35, { sprint: true });
  runWaypoint(sim, 4.7, 8.35, 0.35, { crouch: true }, (st) => st.player.inCover && st.guards[0].suspicion <= 58);

  return { screen: SCREEN_PLAY };
}

function stageTitleShot(sim) {
  sim.loadWing(4);
  for (let i = 0; i < Math.round(4.2 / FIXED_STEP); i += 1) {
    sim.step(FIXED_STEP, {}, true);
  }
  return { screen: SCREEN_TITLE };
}

function stageRecoveryShot(sim) {
  sim.loadWing(5);

  // 1. Walk to Campanile Belfry bell w5-b1 (4.9, 6.4) & chime BELL MASK
  runWaypoint(sim, 2.0, 6.5, 2.2, { crouch: false });
  runWaypoint(sim, 4.7, 6.5, 1.6, { crouch: false });
  sim.step(FIXED_STEP, { interact: true }, false);

  // 2. Step to (5.6, 6.4) until Guard 1 climbs >= 88% ALERTED (spawning LAST SEEN on carpet)
  runWaypoint(sim, 5.6, 6.4, 1.0, { crouch: false });
  waitTicks(sim, 3.0, { crouch: false }, (st) => st.guards[0].suspicion >= 88);

  // 3. Sprint swiftly around LEFT side of ruby stained glass (2.9, 7.2 -> 2.9, 8.35 -> 4.45, 8.35) into cover (~75% ALERTED ↓)
  runWaypoint(sim, 2.9, 7.2, 1.0, { sprint: true });
  runWaypoint(sim, 2.9, 8.35, 0.8, { sprint: true });
  runWaypoint(sim, 4.45, 8.35, 1.1, { crouch: true }, (st) => st.guards[0].suspicion <= 76 && st.player.inCover);
  waitTicks(sim, 0.8, { crouch: true }, (st) => st.guards[0].suspicion <= 75);

  return { screen: SCREEN_PLAY };
}

function stageVictoryShot(sim) {
  sim.loadWing(1);

  // Pure GHOST route in Wing I (0 alerts, peakSuspicion < 30% -> GHOST RANK!):
  // Duck south-west to (1.2, 10.6) outside Guard 1's sight while tossing marble south-east
  sim.step(FIXED_STEP, { throwMarble: true, aimWorldX: 6.2, aimWorldY: 8.8 }, false);
  runWaypoint(sim, 1.2, 10.6, 0.9, { crouch: true });
  waitTicks(sim, 1.5, { crouch: true });
  runWaypoint(sim, 1.3, 4.4, 2.2, { crouch: false });
  runWaypoint(sim, 6.9, 4.3, 2.4, { crouch: false });
  runWaypoint(sim, 8.6, 2.2, 1.6, { crouch: false }); // Collect w1-r1 Lunar Sun-Chalice

  // Lure guards west & south while skirting far-east edge to w1-r2 & Canal Skiff!
  runWaypoint(sim, 11.4, 2.1, 1.8, { crouch: false });
  sim.step(FIXED_STEP, { throwMarble: true, aimWorldX: 7.4, aimWorldY: 9.6 }, false);
  waitTicks(sim, 1.4, { crouch: true });
  runWaypoint(sim, 15.8, 2.2, 2.2, { crouch: false });
  runWaypoint(sim, 16.0, 6.0, 1.8, { crouch: false });
  runWaypoint(sim, 14.2, 6.0, 1.2, { crouch: false }); // Collect w1-r2 Lagoon Diadem
  runWaypoint(sim, 16.0, 6.2, 1.0, { crouch: false });
  runWaypoint(sim, 15.8, 9.6, 2.2, { crouch: false }); // Board Canal Skiff Exit 100% unseen!

  for (let i = 0; i < 60 && sim.state.outcome === 'playing'; i += 1) {
    const dock = sim.state.level.skiffExit;
    const { controls } = steerToward(sim, dock.dockX, dock.dockY, { stopDist: 0.05 });
    sim.step(FIXED_STEP, controls, false);
  }

  return {
    screen: sim.state.outcome === 'victory' ? SCREEN_VICTORY : SCREEN_PLAY,
  };
}

export function stageShot(shotName, sim) {
  if (shotName === 'title') return stageTitleShot(sim);
  if (shotName === 'recovery') return stageRecoveryShot(sim);
  if (shotName === 'victory') return stageVictoryShot(sim);
  return stageHeistShot(sim);
}
