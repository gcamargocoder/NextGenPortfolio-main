// Generates aligned Float32Array point clouds (all same length) so shapes can be morphed by lerping matching indices.

function fibonacciSphereDirections(count: number): Float32Array {
  const dirs = new Float32Array(count * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(count - 1, 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;
    dirs[i * 3] = x;
    dirs[i * 3 + 1] = y;
    dirs[i * 3 + 2] = z;
  }

  return dirs;
}

export function generateSpherePoints(count: number, radius = 2.2): Float32Array {
  const dirs = fibonacciSphereDirections(count);
  const out = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const x = dirs[i * 3];
    const y = dirs[i * 3 + 1];
    const z = dirs[i * 3 + 2];
    const noise = 0.97 + 0.06 * Math.sin(x * 12.3 + z * 7.1);
    out[i * 3] = x * radius * noise;
    out[i * 3 + 1] = y * radius * 0.92 * noise;
    out[i * 3 + 2] = z * radius * noise;
  }

  return out;
}

export function generateCrystalPoints(count: number, radius = 2.4): Float32Array {
  const dirs = fibonacciSphereDirections(count);
  const out = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const x = dirs[i * 3];
    const y = dirs[i * 3 + 1];
    const z = dirs[i * 3 + 2];
    const facet =
      0.78 +
      0.42 * Math.abs(Math.sin(x * 5.2) * Math.cos(y * 4.4) * Math.sin(z * 5.8));
    const r = radius * facet;
    out[i * 3] = x * r;
    out[i * 3 + 1] = y * r;
    out[i * 3 + 2] = z * r;
  }

  return out;
}

export function generateHelixPoints(
  count: number,
  radius = 1.5,
  height = 5.2,
  turns = 3.2
): Float32Array {
  const out = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const t = i / Math.max(count - 1, 1);
    const strand = i % 2;
    const wobble = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const jitter = (wobble - 0.5) * 0.18;
    const angle = t * turns * Math.PI * 2 + strand * Math.PI;
    const r = radius + jitter;
    out[i * 3] = Math.cos(angle) * r;
    out[i * 3 + 1] = (t - 0.5) * height;
    out[i * 3 + 2] = Math.sin(angle) * r;
  }

  return out;
}

export function generateTextPoints(
  text: string,
  count: number,
  targetWidth = 5.2
): Float32Array {
  const out = new Float32Array(count * 3);

  if (typeof document === "undefined") {
    // Server-side fallback: collapse to origin, will be overwritten on client mount.
    return out;
  }

  const canvasSize = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) return out;

  ctx.clearRect(0, 0, canvasSize, canvasSize);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold ${Math.floor(canvasSize * 0.42)}px "Arial", sans-serif`;
  ctx.fillText(text, canvasSize / 2, canvasSize / 2 + canvasSize * 0.03);

  const imageData = ctx.getImageData(0, 0, canvasSize, canvasSize).data;
  const candidates: Array<[number, number]> = [];
  const step = 3;

  for (let py = 0; py < canvasSize; py += step) {
    for (let px = 0; px < canvasSize; px += step) {
      const alpha = imageData[(py * canvasSize + px) * 4 + 3];
      if (alpha > 128) {
        candidates.push([px - canvasSize / 2, -(py - canvasSize / 2)]);
      }
    }
  }

  if (candidates.length === 0) return out;

  const scale = targetWidth / canvasSize;

  for (let i = 0; i < count; i++) {
    const [px, py] = candidates[i % candidates.length];
    const jitterX = ((Math.sin(i * 91.345) * 43758.5453) % 1) * step;
    const jitterY = ((Math.cos(i * 51.123) * 12543.231) % 1) * step;
    out[i * 3] = (px + jitterX) * scale;
    out[i * 3 + 1] = (py + jitterY) * scale;
    out[i * 3 + 2] = (((Math.sin(i * 17.77) * 5647.11) % 1)) * 0.5;
  }

  return out;
}
