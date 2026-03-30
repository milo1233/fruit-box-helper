// Shared utility functions for Fruit Box Helper

const FBH = window.FBH || {};
window.FBH = FBH;

FBH.utils = {
  /**
   * Debounce a function call
   */
  debounce(fn, delay) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  },

  /**
   * Convert RGBA ImageData to grayscale Uint8Array
   */
  toGrayscale(imageData) {
    const { data, width, height } = imageData;
    const gray = new Uint8Array(width * height);
    for (let i = 0; i < gray.length; i++) {
      const offset = i * 4;
      gray[i] = 0.299 * data[offset] + 0.587 * data[offset + 1] + 0.114 * data[offset + 2];
    }
    return gray;
  },

  /**
   * Convert RGB to HSV
   * Returns { h: 0-360, s: 0-1, v: 0-1 }
   */
  rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    const s = max === 0 ? 0 : d / max;
    const v = max;

    if (d !== 0) {
      if (max === r) h = ((g - b) / d + 6) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h, s, v };
  },

  /**
   * Compute standard deviation of a numeric array
   */
  stddev(arr) {
    const n = arr.length;
    if (n === 0) return 0;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += arr[i];
    const mean = sum / n;
    let variance = 0;
    for (let i = 0; i < n; i++) variance += (arr[i] - mean) ** 2;
    return Math.sqrt(variance / n);
  },

  /**
   * Resize grayscale image data to target dimensions using nearest-neighbor
   */
  resizeGrayscale(gray, srcW, srcH, dstW, dstH) {
    const result = new Uint8Array(dstW * dstH);
    const xRatio = srcW / dstW;
    const yRatio = srcH / dstH;
    for (let y = 0; y < dstH; y++) {
      const srcY = Math.floor(y * yRatio);
      for (let x = 0; x < dstW; x++) {
        const srcX = Math.floor(x * xRatio);
        result[y * dstW + x] = gray[srcY * srcW + srcX];
      }
    }
    return result;
  },

  /**
   * Extract a sub-region from ImageData, returns new ImageData
   */
  extractRegion(imageData, x, y, w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    const ctx = canvas.getContext('2d');
    ctx.putImageData(imageData, 0, 0);
    return ctx.getImageData(x, y, w, h);
  },

  log(...args) {
    console.log('[FBH]', ...args);
  },

  warn(...args) {
    console.warn('[FBH]', ...args);
  }
};
