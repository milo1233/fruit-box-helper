// Canvas capture and change detection

FBH.capture = {
  previousData: null,

  /**
   * Capture the full canvas pixel data
   */
  getImageData(canvas) {
    const ctx = canvas.getContext('2d');
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  },

  /**
   * Fast change detection by sampling every Nth pixel
   */
  hasChanged(canvas, sampleStep = 50) {
    const ctx = canvas.getContext('2d');
    const current = ctx.getImageData(0, 0, canvas.width, canvas.height);

    if (!this.previousData) {
      this.previousData = current;
      return true;
    }

    const prev = this.previousData.data;
    const curr = current.data;

    if (prev.length !== curr.length) {
      this.previousData = current;
      return true;
    }

    for (let i = 0; i < curr.length; i += sampleStep * 4) {
      if (curr[i] !== prev[i] || curr[i + 1] !== prev[i + 1] || curr[i + 2] !== prev[i + 2]) {
        this.previousData = current;
        return true;
      }
    }

    return false;
  },

  /**
   * Reset the stored previous frame
   */
  reset() {
    this.previousData = null;
  }
};
