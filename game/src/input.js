// Keyboard and mouse input handling: movement, crouch cover, gadgets (1-3 / Space / E / Q), and UI clicks.
import { screenToWorld } from './camera3d.js';
import { VIEWPORT } from './config.js';

export function createInputController(canvas, getCamera) {
  const held = new Set();
  const pressed = new Set();
  const clicks = [];
  let pointerScreen = { x: VIEWPORT.width * 0.5, y: VIEWPORT.height * 0.5 };
  let crouchToggled = false;

  function toLogicalCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: VIEWPORT.width * 0.5, y: VIEWPORT.height * 0.5 };
    return {
      x: ((clientX - rect.left) / rect.width) * VIEWPORT.width,
      y: ((clientY - rect.top) / rect.height) * VIEWPORT.height,
    };
  }

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
    }
    if (!held.has(code)) {
      pressed.add(code);
      if (code === 'KeyC') crouchToggled = !crouchToggled;
    }
    held.add(code);
  });

  window.addEventListener('keyup', (e) => {
    held.delete(e.code);
  });

  window.addEventListener('blur', () => {
    held.clear();
  });

  canvas.addEventListener('pointermove', (e) => {
    pointerScreen = toLogicalCoords(e.clientX, e.clientY);
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const pt = toLogicalCoords(e.clientX, e.clientY);
    pointerScreen = pt;
    clicks.push(pt);
  });

  function consumeFrame() {
    let moveX = 0;
    let moveY = 0;
    // Isometric screen-aligned intuitive directional mapping:
    // Up (W/Up) moves North (-wx, -wy); Right (D/Right) moves East (+wx, -wy)
    const up = held.has('KeyW') || held.has('ArrowUp');
    const down = held.has('KeyS') || held.has('ArrowDown');
    const left = held.has('KeyA') || held.has('ArrowLeft');
    const right = held.has('KeyD') || held.has('ArrowRight');

    if (up) {
      moveX -= 1;
      moveY -= 1;
    }
    if (down) {
      moveX += 1;
      moveY += 1;
    }
    if (right) {
      moveX += 1;
      moveY -= 1;
    }
    if (left) {
      moveX -= 1;
      moveY += 1;
    }

    const crouch = held.has('ShiftLeft') || held.has('ShiftRight') || crouchToggled;
    const sprint = held.has('KeyF');

    const cam = getCamera();
    const worldAim = cam ? screenToWorld(cam, pointerScreen.x, pointerScreen.y) : { wx: null, wy: null };

    const takePress = (code) => {
      if (!pressed.has(code)) return false;
      pressed.delete(code);
      return true;
    };

    const throwMarbleKey = takePress('Space') || takePress('Digit1');
    const interact = takePress('KeyE') || takePress('Digit2');
    const ventSteam = takePress('KeyQ') || takePress('Digit3');
    const pause = takePress('KeyP') || takePress('Escape');
    const retry = takePress('KeyR');
    const mute = takePress('KeyM');
    const confirm = takePress('Enter');

    let selectWing = 0;
    for (let i = 1; i <= 8; i += 1) {
      if (takePress(`Digit${i}`)) selectWing = i;
    }

    const frameClicks = clicks.splice(0, clicks.length);

    return {
      moveX,
      moveY,
      crouch,
      sprint,
      throwMarbleKey,
      interact,
      ventSteam,
      pause,
      retry,
      mute,
      confirm,
      selectWing,
      aimWorldX: worldAim.wx,
      aimWorldY: worldAim.wy,
      clicks: frameClicks,
    };
  }

  return {
    consumeFrame,
    resetCrouch: () => {
      crouchToggled = false;
    },
  };
}
