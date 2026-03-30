// Grid info provider - just returns rows/cols
// Coordinate calculations moved to overlay.js (reads directly from game objects)

FBH.gridDetect = {
  GAME_COLS: 17,
  GAME_ROWS: 10,

  getGrid() {
    return { rows: this.GAME_ROWS, cols: this.GAME_COLS };
  },

  invalidate() {
    // no-op, kept for API compatibility
  }
};
