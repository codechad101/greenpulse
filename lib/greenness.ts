// The excess green index of a pixel is 2g - r - b, where r, g and b are its shares of red, green and
// blue. It is 0 for grey and does not change when the whole pixel gets brighter or darker.
const THRESHOLD = 0.1;

export function isGreen(red: number, green: number, blue: number): boolean {
  const total = red + green + blue;
  return total > 0 && (2 * green - red - blue) / total > THRESHOLD;
}

/**
 * Return the share of green pixels, from 0 to 1, and fade the others so that people can see what was
 * counted. `pixels` holds red, green, blue and opacity for each pixel, as a canvas gives them.
 */
export function measureGreen(pixels: Uint8ClampedArray): number {
  let green = 0;
  let visible = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] === 0) continue;
    visible += 1;
    if (isGreen(pixels[i], pixels[i + 1], pixels[i + 2])) {
      green += 1;
    } else {
      const grey = 200 + (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 15;
      pixels.fill(grey, i, i + 3);
    }
  }
  return visible === 0 ? 0 : green / visible;
}
