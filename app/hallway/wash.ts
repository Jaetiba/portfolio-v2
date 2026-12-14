import { clamp, smooth } from "./geometry";

function valueNoise(width: number, height: number, seed: number) {
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const field = new Float32Array(width * height);
  for (const [cells, amp] of [
    [9, 0.5],
    [26, 0.3],
    [70, 0.14],
  ]) {
    const stride = cells + 1;
    const step = cells / width;
    const grid = Float32Array.from(
      { length: stride * (Math.ceil(height * step) + 1) },
      random,
    );
    for (let y = 0; y < height; y++) {
      const row = Math.floor(y * step);
      const fy = smooth(0, 1, y * step - row);
      for (let x = 0; x < width; x++) {
        const col = Math.floor(x * step);
        const fx = smooth(0, 1, x * step - col);
        const i = row * stride + col;
        const top = grid[i] + fx * (grid[i + 1] - grid[i]);
        const bottom =
          grid[i + stride] + fx * (grid[i + stride + 1] - grid[i + stride]);
        field[y * width + x] += amp * (top + fy * (bottom - top));
      }
    }
  }
  for (let i = 0; i < field.length; i++) field[i] += 0.06 * (random() - 0.5);
  return field;
}

export function prepareWash(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const width = (canvas.width = Math.min(420, Math.round(innerWidth / 3.2)));
  const height = (canvas.height = Math.round(
    (width * innerHeight) / innerWidth,
  ));
  const image = ctx.createImageData(width, height);
  const fa = valueNoise(width, height, 7),
    fb = valueNoise(width, height, 91);
  image.data.fill(30);
  for (let i = 0; i < fa.length; i++) {
    const yn = Math.floor(i / width) / height;
    fa[i] = 1 - yn + 0.42 * fa[i] - 0.21;
    fb[i] = yn + 0.42 * fb[i] - 0.21;
  }
  let lastRise = -1,
    lastWear = -1;
  return function drawWash(v: number, reduced: boolean) {
    const rise = reduced ? Number(v >= 40) : smooth(8, 100, v);
    const wear = reduced
      ? Number(v <= 110)
      : v < 300
        ? 1 - 0.7 * smooth(110, 240, v)
        : 0.3 * (1 - smooth(300, 470, v));
    const r = Math.round(rise * 400),
      w = Math.round(wear * 400);
    if (
      r === lastRise &&
      w === lastWear &&
      canvas.hidden === (rise <= 0 || wear <= 0)
    )
      return;
    lastRise = r;
    lastWear = w;
    canvas.hidden = rise <= 0 || wear <= 0;
    if (canvas.hidden) return;
    const a = rise * 1.45 - 0.05,
      e = wear * 1.5 - 0.12;
    for (let i = 0; i < fa.length; i++) {
      image.data[i * 4 + 3] =
        255 * clamp((a - fa[i]) / 0.018) * clamp((e - fb[i]) / 0.018);
    }
    ctx.putImageData(image, 0, 0);
  };
}
