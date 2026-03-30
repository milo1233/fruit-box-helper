// Rectangle sum finder using 2D prefix sums
// Prioritizes removing large numbers (9→8→7) which have fewer pairing options

FBH.solver = {
  solve(grid, topN = 3) {
    const R = grid.length;
    if (R === 0) return [];
    const C = grid[0].length;

    const prefix = Array.from({ length: R + 1 }, () => new Int32Array(C + 1));
    const countPrefix = Array.from({ length: R + 1 }, () => new Int32Array(C + 1));

    for (let i = 1; i <= R; i++) {
      for (let j = 1; j <= C; j++) {
        const val = grid[i - 1][j - 1];
        prefix[i][j] = val + prefix[i - 1][j] + prefix[i][j - 1] - prefix[i - 1][j - 1];
        countPrefix[i][j] = (val > 0 ? 1 : 0) + countPrefix[i - 1][j] + countPrefix[i][j - 1] - countPrefix[i - 1][j - 1];
      }
    }

    const results = [];

    for (let r1 = 0; r1 < R; r1++) {
      for (let c1 = 0; c1 < C; c1++) {
        for (let r2 = r1; r2 < R; r2++) {
          for (let c2 = c1; c2 < C; c2++) {
            const sum = this._rectSum(prefix, r1, c1, r2, c2);
            if (sum > 10) break;

            if (sum === 10) {
              const nonEmpty = this._rectSum(countPrefix, r1, c1, r2, c2);
              if (nonEmpty > 0) {
                // Find the max value in this rectangle (for priority sorting)
                let maxVal = 0;
                for (let r = r1; r <= r2; r++) {
                  for (let c = c1; c <= c2; c++) {
                    if (grid[r][c] > maxVal) maxVal = grid[r][c];
                  }
                }
                results.push({ r1, c1, r2, c2, appleCount: nonEmpty, maxValue: maxVal });
              }
            }
          }
        }
      }
    }

    // Priority: largest number first (9 has fewest options),
    // then fewest cells (8+2 > 8+1+1 — preserves small numbers for other combos)
    results.sort((a, b) => b.maxValue - a.maxValue || a.appleCount - b.appleCount);

    return results.slice(0, topN);
  },

  _rectSum(prefix, r1, c1, r2, c2) {
    return prefix[r2 + 1][c2 + 1] - prefix[r1][c2 + 1] - prefix[r2 + 1][c1] + prefix[r1][c1];
  }
};
