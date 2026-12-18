// Application boot, fixed 60 Hz simulation loop, audio/HUD bindings, and ?shot= screenshot harness.
import { createAudioEngine } from './audio.js';
import { FIXED_STEP, SAVE_STORAGE_KEY } from './config.js';
import { createInputController } from './input.js';
import { WINGS } from './levels.js';
import { createRandom } from './random.js';
import {
  createRenderer,
  SCREEN_CAUGHT,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_VICTORY,
} from './render.js';
import { stageShot } from './shots.js';
import {
  createStealthSimulation,
  EVENT_ALERT,
  EVENT_BELL,
  EVENT_CAUGHT,
  EVENT_MARBLE_CLINK,
  EVENT_RELIC,
  EVENT_SNUFF,
  EVENT_STEAM,
  EVENT_VICTORY,
  EVENT_WARY,
} from './stealth.js';

const MAX_FRAME_SECONDS = 0.25;

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');

const rng = createRandom(seed);
const sim = createStealthSimulation(rng, 1);
const renderer = createRenderer(canvas);
const audio = createAudioEngine();

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveWingRank(wingId, rank) {
  try {
    const progress = loadProgress();
    const order = { GHOST: 3, PHANTOM: 2, SHADOW: 1 };
    const existing = progress[wingId];
    if (!existing || (order[rank] ?? 0) > (order[existing] ?? 0)) {
      progress[wingId] = rank;
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(progress));
    }
    return progress;
  } catch {
    return {};
  }
}

function announce(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function pointInRect(px, py, rect) {
  return rect && px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

function runShotMode(name) {
  const staged = stageShot(name, sim);
  let painted = 0;
  function paintFrame() {
    renderer.draw(sim.state, staged.screen, {
      muted: true,
      bestRanks: {},
    });
    painted += 1;
    if (painted < 2) {
      requestAnimationFrame(paintFrame);
    } else {
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paintFrame);
}

function runInteractiveGame() {
  const input = createInputController(canvas, () => renderer.getCamera());
  let screen = SCREEN_TITLE;
  let bestRanks = loadProgress();
  let lastHitRegions = {};
  let accumulator = 0;
  let lastNow = performance.now();

  function startWing(wingId) {
    audio.unlock();
    sim.loadWing(wingId);
    input.resetCrouch();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce(`Wing ${sim.state.level.roman}: ${sim.state.level.name}. Collect all relics and reach the canal skiff.`);
  }

  function handleAudioAndAnnouncements(events) {
    if (events & EVENT_RELIC) {
      audio.playRelicChime();
      const left = sim.state.relics.filter((r) => !r.collected).length;
      announce(left === 0 ? 'All relics claimed! Reach the emerald canal skiff.' : `Relic claimed. ${left} remaining.`);
    }
    if (events & EVENT_MARBLE_CLINK) audio.playMarbleClink();
    if (events & EVENT_SNUFF) audio.playSconceSnuff();
    if (events & EVENT_STEAM) audio.playSteamVent();
    if (events & EVENT_BELL) {
      audio.playBellToll();
      announce('Campanile bell chimed. Footsteps masked.');
    }
    if (events & EVENT_WARY) audio.playWary();
    if (events & EVENT_ALERT) audio.playAlert();
    if (events & EVENT_CAUGHT) {
      audio.playCaught();
      screen = SCREEN_CAUGHT;
      announce('Spotted by the palazzo watch. Press R or Space to retry.');
    }
    if (events & EVENT_VICTORY) {
      audio.playVictory();
      bestRanks = saveWingRank(sim.state.wingId, sim.state.rank);
      screen = SCREEN_VICTORY;
      announce(`Wing ${sim.state.level.roman} cleared with ${sim.state.rank} rank.`);
    }
  }

  function handleFrameInput(frameInput) {
    if (frameInput.mute) {
      const m = audio.toggleMute();
      announce(m ? 'Audio muted.' : 'Audio enabled.');
    }

    if (frameInput.selectWing > 0) {
      if (screen === SCREEN_TITLE) {
        sim.loadWing(frameInput.selectWing);
      } else {
        startWing(frameInput.selectWing);
        return;
      }
    }

    for (const click of frameInput.clicks) {
      audio.unlock();
      if (screen === SCREEN_TITLE) {
        if (lastHitRegions.wingPills) {
          for (const pill of lastHitRegions.wingPills) {
            if (pointInRect(click.x, click.y, pill)) {
              sim.loadWing(pill.wingId);
            }
          }
        }
        if (pointInRect(click.x, click.y, lastHitRegions.startButton)) {
          startWing(sim.state.wingId);
          return;
        }
      } else if (screen === SCREEN_VICTORY) {
        if (pointInRect(click.x, click.y, lastHitRegions.nextButton)) {
          const nextId = sim.state.wingId < WINGS.length ? sim.state.wingId + 1 : 1;
          startWing(nextId);
          return;
        }
        if (pointInRect(click.x, click.y, lastHitRegions.retryButton)) {
          startWing(sim.state.wingId);
          return;
        }
      } else if (screen === SCREEN_CAUGHT) {
        if (pointInRect(click.x, click.y, lastHitRegions.retryButton)) {
          startWing(sim.state.wingId);
          return;
        }
      } else if (screen === SCREEN_PLAY) {
        frameInput.throwMarbleClick = true;
      }
    }

    if (screen === SCREEN_TITLE && (frameInput.throwMarbleKey || frameInput.confirm)) {
      startWing(sim.state.wingId);
      return;
    }

    if (screen === SCREEN_VICTORY) {
      if (frameInput.confirm || frameInput.throwMarbleKey) {
        const nextId = sim.state.wingId < WINGS.length ? sim.state.wingId + 1 : 1;
        startWing(nextId);
      } else if (frameInput.retry) {
        startWing(sim.state.wingId);
      }
      return;
    }

    if (screen === SCREEN_CAUGHT && (frameInput.retry || frameInput.throwMarbleKey || frameInput.confirm)) {
      startWing(sim.state.wingId);
      return;
    }

    if (frameInput.pause) {
      if (screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }

    if (frameInput.retry && (screen === SCREEN_PLAY || screen === SCREEN_PAUSED)) {
      startWing(sim.state.wingId);
    }
  }

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - lastNow) / 1000, MAX_FRAME_SECONDS);
    lastNow = now;
    accumulator += dt;

    const frameInput = input.consumeFrame();
    handleFrameInput(frameInput);

    if (screen === SCREEN_TITLE) {
      while (accumulator >= FIXED_STEP) {
        sim.step(FIXED_STEP, {}, true);
        accumulator -= FIXED_STEP;
      }
    } else if (screen === SCREEN_PLAY) {
      let sentOneShot = false;
      while (accumulator >= FIXED_STEP && screen === SCREEN_PLAY) {
        const stepControls = {
          moveX: frameInput.moveX,
          moveY: frameInput.moveY,
          crouch: frameInput.crouch,
          sprint: frameInput.sprint,
          throwMarble: !sentOneShot && (frameInput.throwMarbleKey || frameInput.throwMarbleClick),
          interact: !sentOneShot && frameInput.interact,
          ventSteam: !sentOneShot && frameInput.ventSteam,
          aimWorldX: frameInput.aimWorldX,
          aimWorldY: frameInput.aimWorldY,
        };
        sentOneShot = true;
        const events = sim.step(FIXED_STEP, stepControls, false);
        handleAudioAndAnnouncements(events);
        accumulator -= FIXED_STEP;
      }
    } else {
      accumulator = 0;
    }

    const rendered = renderer.draw(sim.state, screen, {
      muted: audio.isMuted(),
      bestRanks,
    });
    lastHitRegions = rendered.hitRegions ?? {};
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Heist paused.');
    }
  });

  announce('VESPERGLASS ready. Press Space or click Begin Heist.');
  requestAnimationFrame(loop);
}

if (shotParam) {
  runShotMode(shotParam);
} else {
  runInteractiveGame();
}
