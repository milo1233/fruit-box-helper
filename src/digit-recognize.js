// Digit recognition - reads game data directly from CreateJS objects
// Game stores cells as named properties: mg['mk' + kk] where kk = row*17 + col + 1

FBH.digitRecognize = {

  async loadTemplates() {
    FBH.utils.log('Using direct game data access (no OCR needed)');
    return true;
  },

  /**
   * Get the mg container (game grid) from CreateJS display list
   * Always looks up fresh - no caching (game may rebuild display list)
   */
  _getMgContainer() {
    try {
      const root = window.exportRoot;
      if (!root || !root.mm) return null;

      const mm = root.mm;
      // Try direct named property first
      let mg = mm.mg;
      if (!mg && mm.children) {
        for (let i = 0; i < mm.numChildren; i++) {
          if (mm.children[i].name === 'mg') {
            mg = mm.children[i];
            break;
          }
        }
      }

      // Verify mg has cell data via named property (mk1 = first cell)
      if (mg && mg.mk1 && typeof mg.mk1.nu === 'number') {
        return mg;
      }
      return null;
    } catch (e) {
      return null;
    }
  },

  /**
   * Check if the game board is ready
   */
  isGameReady() {
    return !!this._getMgContainer();
  },

  /**
   * Get a cell by row/col using named property access (safe against children reordering)
   * kk = row * 17 + col + 1 (1-based)
   */
  _getCell(mg, row, col) {
    const kk = row * 17 + col + 1;
    return mg['mk' + kk] || null;
  },

  /**
   * Read all digits directly from the game's internal data
   * Returns number[][] (0 = empty/removed, 1-9 = digit)
   */
  recognize() {
    const mg = this._getMgContainer();
    if (!mg) {
      FBH.utils.warn('Game board not ready');
      return null;
    }

    const cols = 17;
    const rows = 10;
    const grid = [];

    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        const cell = this._getCell(mg, r, c);
        if (!cell || cell.flDroped) {
          row.push(0);
        } else {
          row.push(cell.nu || 0);
        }
      }
      grid.push(row);
    }

    return grid;
  }
};
