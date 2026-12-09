import sharp from "sharp";
import path from "node:path";

const DIR = path.join(process.cwd(), "public/images/about-us");
const PHOTO = path.join(DIR, "landing_page.png");

const { data, info } = await sharp(PHOTO)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width: w, height: h, channels: c } = info;
const N = w * h;

const px = (i) => [data[i * c], data[i * c + 1], data[i * c + 2], data[i * c + 3]];
const inFrame = (i) => data[i * c + 3] > 40;

function isSkyLike(i) {
  const [r, g, b] = px(i);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max - min;
  const blue = b > 120 && b >= r + 18 && b >= g - 10;
  const cloud = min > 165 && sat < 70;
  return blue || cloud;
}

// Shadowed hill foliage reads dark teal; only trust that inside the hills.
const HILLS = [
  [0.05, 0.13, 0.48, 0.6],
  [0.33, 0.44, 0.42, 0.5],
];
function isGreen(i) {
  const [r, g, b] = px(i);
  if (g > r + 8 && g > b - 6 && g > 30) return true;
  const xn = (i % w) / w;
  const yn = ((i / w) | 0) / h;
  const inHill = HILLS.some(([x0, x1, y0, y1]) => xn >= x0 && xn <= x1 && yn >= y0 && yn <= y1);
  return inHill && (r + g + b) / 3 < 120 && g >= r;
}

// Sky = flood fill from the top edge of the frame through sky-like pixels,
// so structure blocks the fill and clouds count as sky.
const sky = new Uint8Array(N);
const queue = new Int32Array(N);
let qh = 0;
let qt = 0;
for (let x = 0; x < w; x++) {
  for (let y = 0; y < h * 0.5; y++) {
    const i = y * w + x;
    if (!inFrame(i)) continue;
    if (isSkyLike(i)) {
      sky[i] = 1;
      queue[qt++] = i;
    }
    break;
  }
}
while (qh < qt) {
  const i = queue[qh++];
  const x = i % w;
  const y = (i / w) | 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx;
    const ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
    const j = ny * w + nx;
    if (sky[j] || !inFrame(j) || !isSkyLike(j)) continue;
    sky[j] = 1;
    queue[qt++] = j;
  }
}

// Ground line per column: lowest sky pixel is the skyline floor; below the
// first solid run of green we treat everything as landscape.
const groundY = new Int32Array(w).fill(h);
for (let x = 0; x < w; x++) {
  let run = 0;
  for (let y = Math.floor(h * 0.6); y < h; y++) {
    const i = y * w + x;
    if (!inFrame(i)) continue;
    run = isGreen(i) ? run + 1 : 0;
    if (run >= 6) {
      groundY[x] = y - 5;
      break;
    }
  }
}

// Factory = in frame, not sky, above ground, not vegetation (hills/trees
// stay in the background plate).
const fac = new Uint8Array(N);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!inFrame(i) || sky[i] || y >= groundY[x] || isGreen(i)) continue;
    fac[i] = 1;
  }
}

// Remove isolated specks (sky noise misread as structure).
const facClean = new Uint8Array(fac);
for (let y = 2; y < h - 2; y++) {
  for (let x = 2; x < w - 2; x++) {
    const i = y * w + x;
    if (!fac[i]) continue;
    let n = 0;
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) n += fac[i + dy * w + dx];
    if (n < 6) facClean[i] = 0;
  }
}

// Drop small disconnected clusters (hill foliage fragments, sky noise) so the
// plant reads as one clean structure.
const MIN_CLUSTER = 600;
const seen = new Uint8Array(N);
const stack = new Int32Array(N);
for (let s = 0; s < N; s++) {
  if (!facClean[s] || seen[s]) continue;
  let sp = 0;
  const members = [];
  stack[sp++] = s;
  seen[s] = 1;
  while (sp) {
    const i = stack[--sp];
    members.push(i);
    const x = i % w;
    for (const j of [i - 1, i + 1, i - w, i + w]) {
      if (j < 0 || j >= N || seen[j] || !facClean[j]) continue;
      if ((j === i - 1 && x === 0) || (j === i + 1 && x === w - 1)) continue;
      seen[j] = 1;
      stack[sp++] = j;
    }
  }
  if (members.length < MIN_CLUSTER) for (const i of members) facClean[i] = 0;
}

// Only clearly blue sky seeds the background colour — clouds and shiny steel
// look alike.
function isBlueSky(i) {
  const [r, g, b] = px(i);
  return b > 150 && b >= r + 30 && g > 110;
}

// Towers poke above the frame's top edge. Recover that edge from columns
// whose topmost visible pixel is sky, interpolate across tower columns, and
// make everything above it transparent in the background.
const edge = new Float32Array(w).fill(-1);
for (let x = 0; x < w; x++) {
  for (let y = 0; y < h; y++) {
    const i = y * w + x;
    if (!inFrame(i)) continue;
    if (sky[i]) edge[x] = y;
    break;
  }
}
let prevX = -1;
for (let x = 0; x < w; x++) {
  if (edge[x] < 0) continue;
  if (prevX >= 0 && x - prevX > 1) {
    for (let k = prevX + 1; k < x; k++) {
      const t = (k - prevX) / (x - prevX);
      edge[k] = edge[prevX] * (1 - t) + edge[x] * t;
    }
  }
  prevX = x;
}

// Foliage = green pixels that sit in mostly-green neighbourhoods, so
// greenish specks on steel don't survive in the background.
const greenMap = new Uint8Array(N);
for (let i = 0; i < N; i++) greenMap[i] = isGreen(i) ? 1 : 0;
const R = 4;
const foliage = new Uint8Array(N);
for (let y = R; y < h - R; y++) {
  for (let x = R; x < w - R; x++) {
    const i = y * w + x;
    if (!greenMap[i]) continue;
    let n = 0;
    for (let dy = -R; dy <= R; dy++)
      for (let dx = -R; dx <= R; dx++) n += greenMap[i + dy * w + dx];
    // Mid-frame hill patches would float once the plant is removed.
    const grounded = y / h > 0.6 || x / w < 0.14;
    if (grounded && n > (2 * R + 1) ** 2 * 0.45) foliage[i] = 1;
  }
}

// Clean sky: a crisp vertical gradient from the photo's own blue sky (median
// per row), easing into a light horizon at the tree line. No clouds, so no
// smudges or seams where the plant used to be.
const HAZE = [206, 226, 244];
function medianSky(y0, y1) {
  const ch = [[], [], []];
  for (let y = Math.floor(h * y0); y < Math.floor(h * y1); y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!sky[i] || !isBlueSky(i)) continue;
      for (let k = 0; k < 3; k++) ch[k].push(data[i * c + k]);
    }
  return ch.map((a) => a.sort((p, q) => p - q)[a.length >> 1]);
}
const STOPS = [
  [0.04, medianSky(0, 0.15)],
  [0.32, medianSky(0.25, 0.4)],
  [0.74, HAZE],
];
const smoothstep = (t) => t * t * (3 - 2 * t);
const skyRow = Array.from({ length: h }, (_, y) => {
  const yn = y / h;
  if (yn <= STOPS[0][0]) return STOPS[0][1];
  for (let s = 0; s < STOPS.length - 1; s++) {
    const [a, ca] = STOPS[s];
    const [b, cb] = STOPS[s + 1];
    if (yn <= b) {
      const t = smoothstep((yn - a) / (b - a));
      return ca.map((v, k) => Math.round(v * (1 - t) + cb[k] * t));
    }
  }
  return HAZE;
});
console.error("sky stops", STOPS);
const site = Buffer.from(data);
const factory = Buffer.alloc(N * 4, 0);
// Grass, ground and tree line drawn above the plant so towers rise from
// behind them instead of showing a hard cut edge.
const foreground = Buffer.alloc(N * 4, 0);
for (let i = 0; i < N; i++) {
  const x = i % w;
  const y = (i / w) | 0;
  if (edge[x] >= 0 && y < edge[x] - 1) {
    site[i * c + 3] = 0;
  } else if (inFrame(i) && y < groundY[x] && !foliage[i]) {
    for (let k = 0; k < 3; k++) site[i * c + k] = skyRow[y][k];
  }
  if (inFrame(i) && (y >= groundY[x] || (foliage[i] && y > h * 0.6))) {
    for (let k = 0; k < 4; k++) foreground[i * 4 + k] = data[i * c + k];
  }
  if (!facClean[i]) continue;
  factory[i * 4] = data[i * c];
  factory[i * 4 + 1] = data[i * c + 1];
  factory[i * 4 + 2] = data[i * c + 2];
  factory[i * 4 + 3] = 255;
}

await sharp(site, { raw: { width: w, height: h, channels: c } })
  .png()
  .toFile(path.join(DIR, "landing_page-site.png"));
await sharp(factory, { raw: { width: w, height: h, channels: 4 } })
  .modulate({ brightness: 1.08, saturation: 1.05 })
  .png()
  .toFile(path.join(DIR, "landing_page-factory.png"));
await sharp(foreground, { raw: { width: w, height: h, channels: 4 } })
  .png()
  .toFile(path.join(DIR, "landing_page-foreground.png"));

// Rise mask: open above the frame's bottom edge so towers can poke out the
// top, but never slide out below the frame while rising.
const riseMask = Buffer.alloc(N * 4, 0);
for (let x = 0; x < w; x++) {
  let bottom = -1;
  for (let y = h - 1; y >= 0; y--)
    if (inFrame(y * w + x)) {
      bottom = y;
      break;
    }
  for (let y = 0; y <= bottom; y++) riseMask[(y * w + x) * 4 + 3] = 255;
}
await sharp(riseMask, { raw: { width: w, height: h, channels: 4 } })
  .png()
  .toFile(path.join(DIR, "landing_page-rise-mask.png"));

// Split the factory into tower groups at skyline gaps so each rises on its own.
const top = new Int32Array(w).fill(h);
for (let x = 0; x < w; x++)
  for (let y = 0; y < h; y++)
    if (facClean[y * w + x]) {
      top[x] = y;
      break;
    }
const cols = [];
for (let x = 0; x < w; x++) if (top[x] < h) cols.push(x);
const minX = cols[0];
const maxX = cols[cols.length - 1];
const minTop = Math.min(...top);
const ground = Math.max(...Array.from(groundY).filter((v) => v < h));

const cuts = [minX];
const span = maxX - minX;
const target = 7;
for (let k = 1; k < target; k++) {
  const ideal = minX + (span * k) / target;
  let best = ideal;
  let bestTop = -1;
  for (let x = Math.round(ideal - span / (target * 3)); x <= ideal + span / (target * 3); x++) {
    if (top[x] > bestTop) {
      bestTop = top[x];
      best = x;
    }
  }
  cuts.push(best);
}
cuts.push(maxX + 1);

const pct = (v, total) => +((v / total) * 100).toFixed(2);
console.log(
  JSON.stringify({
    width: w,
    height: h,
    groundPct: pct(ground, h),
    topPct: pct(minTop, h),
    slices: cuts.slice(0, -1).map((x0, k) => {
      const x1 = cuts[k + 1];
      let t = h;
      for (let x = x0; x < x1; x++) t = Math.min(t, top[x]);
      return { left: pct(x0, w), right: pct(w - x1, w), topPct: pct(t, h) };
    }),
  })
);
