/**
 * Extract a balanced accent RGB tuple from an album cover via Canvas sampling.
 * Clamps luminance to preserve readability on dark (#09090B) and light (#F5F5F7) surfaces.
 */
export async function extractAccentRgb(
  src: string,
  fallback: [number, number, number] = [30, 215, 96],
): Promise<[number, number, number]> {
  if (typeof window === 'undefined' || !src) return fallback;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 24;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(fallback);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let weightSum = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const sat = max === 0 ? 0 : (max - min) / max;
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          // Favor chromatic midtones over pure black/white corners
          if (lum < 0.08 || lum > 0.92) continue;
          const weight = 0.35 + sat * 1.65;
          rSum += r * weight;
          gSum += g * weight;
          bSum += b * weight;
          weightSum += weight;
        }

        if (weightSum === 0) {
          resolve(fallback);
          return;
        }

        const avgR = Math.round(Math.min(220, Math.max(32, rSum / weightSum)));
        const avgG = Math.round(Math.min(220, Math.max(32, gSum / weightSum)));
        const avgB = Math.round(Math.min(220, Math.max(32, bSum / weightSum)));
        resolve([avgR, avgG, avgB]);
      } catch {
        resolve(fallback);
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = src;
  });
}

export function rgbString(rgb: [number, number, number], alpha?: number): string {
  if (alpha === undefined) {
    return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  }
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}
