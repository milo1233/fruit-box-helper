// Main entry point - pipeline orchestration and lifecycle management

(async function () {
  'use strict';

  const POLL_INTERVAL_MS = 2000;

  let canvas = null;

  FBH.utils.log('Fruit Box Helper loaded');

  // Step 1: Find the canvas element
  canvas = await waitForElement('canvas', 'CANVAS', 30000);
  if (!canvas) {
    FBH.utils.warn('Canvas not found');
    return;
  }
  FBH.utils.log('Canvas found:', canvas.width, 'x', canvas.height);

  // Step 2: Wait for the game board
  await waitUntil(() => FBH.digitRecognize.isGameReady(), 500);
  FBH.utils.log('Game board ready');

  // Step 3: Init
  await FBH.digitRecognize.loadTemplates();
  const animContainer = document.getElementById('animation_container') || canvas.parentElement;
  FBH.overlay.init(animContainer);

  // Step 4: Initial pipeline
  runPipeline();

  // Step 5: Manual reset
  FBH.reset = function () {
    FBH.utils.log('Manual reset triggered');
    FBH.overlay.destroy();
    const parent = document.getElementById('animation_container') || canvas.parentElement;
    FBH.overlay.init(parent);
    runPipeline();
    FBH.utils.log('Reset complete');
  };

  // Step 6: Change detection
  function ensureOverlay() {
    if (!document.getElementById('fbh-overlay')) {
      const parent = document.getElementById('animation_container') || canvas.parentElement;
      FBH.overlay.init(parent);
    }
  }

  canvas.addEventListener('mouseup', () => {
    ensureOverlay();
    setTimeout(runPipeline, 500);
    setTimeout(runPipeline, 1000);
  });
  canvas.addEventListener('touchend', () => {
    ensureOverlay();
    setTimeout(runPipeline, 500);
    setTimeout(runPipeline, 1000);
  });
  setInterval(() => {
    ensureOverlay();
    runPipeline();
  }, POLL_INTERVAL_MS);

  FBH.utils.log('Ready. Type FBH.reset() in console to fix broken overlay.');

  // --- Pipeline ---

  function runPipeline() {
    try {
      if (!FBH.digitRecognize.isGameReady()) return;

      const gridInfo = FBH.gridDetect.getGrid();
      const grid = FBH.digitRecognize.recognize();
      if (!grid) return;

      const rects = FBH.solver.solve(grid, 3);
      FBH.overlay.render(rects, gridInfo, canvas);
    } catch (e) {
      FBH.utils.warn('Pipeline error:', e);
    }
  }

  // --- Helpers ---

  function waitForElement(id, tagName, timeoutMs) {
    return new Promise((resolve) => {
      const el = document.getElementById(id);
      if (el && el.tagName === tagName) return resolve(el);

      const timeout = setTimeout(() => { observer.disconnect(); resolve(null); }, timeoutMs);
      const observer = new MutationObserver(() => {
        const el = document.getElementById(id);
        if (el && el.tagName === tagName) {
          observer.disconnect();
          clearTimeout(timeout);
          resolve(el);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    });
  }

  function waitUntil(fn, intervalMs) {
    return new Promise((resolve) => {
      const check = () => fn() ? resolve() : setTimeout(check, intervalMs);
      setTimeout(check, 1000);
    });
  }
})();
