// Selfie image quality statistics on raw RGBA pixels: brightness, contrast, sharpness, exposure.
export function analyzeSelfie(width, height, rgba, minSide = 200) {
  const n = width * height;
  const g = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    g[i] = 0.299 * rgba[o] + 0.587 * rgba[o + 1] + 0.114 * rgba[o + 2];
  }
  let sum = 0;
  for (let i = 0; i < n; i++) sum += g[i];
  const mean = sum / n;
  let sq = 0;
  let under = 0;
  let over = 0;
  for (let i = 0; i < n; i++) {
    sq += (g[i] - mean) ** 2;
    if (g[i] <= 15) under++;
    if (g[i] >= 245) over++;
  }
  const contrast = Math.sqrt(sq / n);
  const lap = [];
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      lap.push(g[i - 1] + g[i + 1] + g[i - width] + g[i + width] - 4 * g[i]);
    }
  }
  let sharp = 0;
  if (lap.length) {
    const lm = lap.reduce((a, b) => a + b, 0) / lap.length;
    sharp = lap.reduce((a, v) => a + (v - lm) ** 2, 0) / lap.length;
  }
  const underPct = (under * 100) / n;
  const overPct = (over * 100) / n;
  const issues = [];
  if (Math.min(width, height) < minSide) issues.push("image is too small");
  if (mean < 60) issues.push("too dark");
  else if (mean > 200) issues.push("too bright");
  if (sharp < 100) issues.push("blurry");
  if (contrast < 25) issues.push("low contrast");
  if (underPct > 40) issues.push("large dark areas");
  if (overPct > 20) issues.push("blown-out highlights");
  const r = (v) => Math.round(v * 1000) / 1000;
  return { width, height, brightness: r(mean), contrast: r(contrast), sharpness: r(sharp), underexposed_pct: r(underPct), overexposed_pct: r(overPct), issues, ok: issues.length === 0 };
}
