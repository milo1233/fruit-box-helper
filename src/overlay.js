// Overlay rendering - displays recommended rectangles on top of the game

FBH.overlay = {
  container: null,
  // Cached grid layout (computed once at init, reused for all renders)
  _cachedLayout: null,

  COLORS: [
    { bg: 'rgba(0, 200, 0, 0.3)', border: 'rgba(0, 200, 0, 0.8)' },
    { bg: 'rgba(200, 200, 0, 0.3)', border: 'rgba(200, 200, 0, 0.8)' },
    { bg: 'rgba(0, 100, 200, 0.3)', border: 'rgba(0, 100, 200, 0.8)' }
  ],

  init(parentElement) {
    if (this.container) this.container.remove();

    this.container = document.createElement('div');
    this.container.id = 'fbh-overlay';
    parentElement.style.position = 'relative';
    parentElement.appendChild(this.container);

    // Compute and cache grid layout (only once — board doesn't move)
    this._cachedLayout = this._computeLayout();

    FBH.utils.log('Overlay initialized', this._cachedLayout ? 'with layout' : 'NO layout');
  },

  /**
   * Compute grid pixel layout from game objects. Called once at init.
   * Returns { baseX, baseY, cellW, cellH } in canvas internal pixels, or null.
   */
  _computeLayout() {
    try {
      const mg = FBH.digitRecognize._getMgContainer();
      if (!mg || !mg.mk1 || !mg.mk1.localToGlobal) return null;

      const anchor = mg.mk1.localToGlobal(0, 0);
      const anchor2 = mg.mk2.localToGlobal(0, 0);
      const anchor18 = mg.mk18.localToGlobal(0, 0);

      const cellW = anchor2.x - anchor.x;
      const cellH = anchor18.y - anchor.y;

      if (!cellW || !cellH || cellW <= 0 || cellH <= 0 ||
          isNaN(anchor.x) || isNaN(anchor.y)) return null;

      FBH.utils.log(`Layout: anchor=(${anchor.x.toFixed(1)},${anchor.y.toFixed(1)}) cell=(${cellW.toFixed(1)},${cellH.toFixed(1)})`);

      return {
        baseX: anchor.x - cellW / 2,  // shift to apple top-left edge
        baseY: anchor.y - cellH / 2,
        cellW,
        cellH
      };
    } catch (e) {
      return null;
    }
  },

  render(rects, gridInfo, canvas) {
    if (!this.container) return;
    if (!rects || rects.length === 0) return;

    // Ensure layout is computed
    if (!this._cachedLayout) {
      this._cachedLayout = this._computeLayout();
      if (!this._cachedLayout) return;
    }

    const { baseX, baseY, cellW, cellH } = this._cachedLayout;

    const canvasRect = canvas.getBoundingClientRect();
    const parentRect = this.container.parentElement.getBoundingClientRect();
    const offsetX = canvasRect.left - parentRect.left;
    const offsetY = canvasRect.top - parentRect.top;
    const cssScaleX = canvasRect.width / canvas.width;
    const cssScaleY = canvasRect.height / canvas.height;

    this.container.innerHTML = '';

    rects.forEach((rect, i) => {
      const color = this.COLORS[i] || this.COLORS[0];

      const x = offsetX + (baseX + rect.c1 * cellW) * cssScaleX;
      const y = offsetY + (baseY + rect.r1 * cellH) * cssScaleY;
      const w = (rect.c2 - rect.c1 + 1) * cellW * cssScaleX;
      const h = (rect.r2 - rect.r1 + 1) * cellH * cssScaleY;

      const div = document.createElement('div');
      div.className = 'fbh-rect';
      div.style.cssText = `
        position: absolute;
        left: ${x}px; top: ${y}px;
        width: ${w}px; height: ${h}px;
        background: ${color.bg};
        border: 2px solid ${color.border};
        border-radius: 4px;
        box-sizing: border-box;
      `;

      this.container.appendChild(div);
    });
  },

  clear() {
    if (this.container) this.container.innerHTML = '';
  },

  destroy() {
    if (this.container) {
      this.container.remove();
      this.container = null;
    }
    this._cachedLayout = null;
  }
};
