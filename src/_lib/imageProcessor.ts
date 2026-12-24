export type OutputFormat = "jpeg" | "webp" | "png";

export interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ResizeOptions {
  width: number;
  height: number;
  maxSize: number;
  autoCrop: boolean;
  manualCrop?: CropBox;
  whitenBackground?: boolean;
  isSignature?: boolean;
  format?: OutputFormat;
  deskew?: boolean;
  removeShadows?: boolean;
  autoLevels?: boolean;
  sharpen?: number;
  padding?: number;
  minQuality?: number;
  maxQuality?: number;
}

export interface ProcessResult {
  dataUrl: string;
  blob: Blob;
  fileSize: number;
  quality: number | null;
  format: OutputFormat;
  width: number;
  height: number;
  skewAngle: number;
  cropBox: CropBox;
  withinLimit: boolean;
}

const CONFIG = {
  analysisSize: 800,
  maxSourceSide: 3000,
  ink: {
    minContrast: 28,
    contrastFactor: 0.9,
    borderFraction: 0.02,
    edgeTrim: 0.004,
    minInkPixels: 20,
  },
  skew: {
    minInkPixels: 50,
    maxSamples: 15000,
    maxAngle: 6,
    coarseStep: 0.5,
    fineStep: 0.1,
    minAngle: 0.4,
    minImprovement: 1.02,
  },
  illumination: {
    gridDivisions: 24,
    minBlock: 8,
    floorFactor: 0.7,
  },
  levels: {
    lowPercentile: 0.005,
    highPercentile: 0.995,
    minRange: 40,
  },
  signature: {
    whiteMargin: 12,
    inkPercentile: 0.002,
    minInkRange: 20,
  },
  background: {
    nearDist: 25,
    farDist: 55,
    edgeNearDist: 35,
    edgeFarDist: 70,
    edgeRadius: 0.55,
    borderFraction: 0.03,
  },
  defaultPadding: { signature: 8, document: 12 },
  defaultSharpen: 0.35,
  searchIterations: 7,
} as const;

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function get2d(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas context not found");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return ctx;
}

function releaseCanvas(c: HTMLCanvasElement) {
  c.width = 0;
  c.height = 0;
}

function fillWhite(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, w, h);
}

function readPixels(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): ImageData {
  try {
    return ctx.getImageData(0, 0, w, h);
  } catch {
    throw new Error(
      "Unable to read image pixels. The image may be blocked by CORS.",
    );
  }
}

const luma = (r: number, g: number, b: number) =>
  (r * 77 + g * 150 + b * 29) >> 8;

const clamp255 = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

function lumaHistogram(px: Uint8ClampedArray): Uint32Array {
  const hist = new Uint32Array(256);
  for (let i = 0; i < px.length; i += 4) {
    hist[luma(px[i], px[i + 1], px[i + 2])]++;
  }
  return hist;
}

function percentile(hist: Uint32Array, total: number, p: number): number {
  const target = total * p;
  let acc = 0;
  for (let i = 0; i < 256; i++) {
    acc += hist[i];
    if (acc >= target) return i;
  }
  return 255;
}

function otsuThreshold(hist: Uint32Array, total: number): number {
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sumB = 0,
    wB = 0,
    best = -1,
    threshold = 127;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (!wB) continue;
    const wF = total - wB;
    if (!wF) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const variance = wB * wF * (mB - mF) * (mB - mF);
    if (variance > best) {
      best = variance;
      threshold = t;
    }
  }
  return threshold;
}

interface InkAnalysis {
  w: number;
  h: number;
  scale: number;
  mask: Uint8Array;
  found: boolean;
  box: { minX: number; minY: number; maxX: number; maxY: number };
}

function makeAnalysisCanvas(source: HTMLCanvasElement) {
  const scale = Math.min(
    1,
    CONFIG.analysisSize / Math.max(source.width, source.height),
  );
  const c = createCanvas(source.width * scale, source.height * scale);
  const ctx = get2d(c);
  fillWhite(ctx, c.width, c.height);
  ctx.drawImage(source, 0, 0, c.width, c.height);
  return { canvas: c, scale };
}

function trimmedRange(counts: Uint32Array, trim: number): [number, number] {
  let total = 0;
  for (let i = 0; i < counts.length; i++) total += counts[i];
  if (!total) return [-1, -1];
  const cut = total * trim;
  let acc = 0;
  let lo = 0;
  for (let i = 0; i < counts.length; i++) {
    acc += counts[i];
    if (acc > cut) {
      lo = i;
      break;
    }
  }
  acc = 0;
  let hi = counts.length - 1;
  for (let i = counts.length - 1; i >= 0; i--) {
    acc += counts[i];
    if (acc > cut) {
      hi = i;
      break;
    }
  }
  return [lo, hi];
}

function analyzeInk(canvas: HTMLCanvasElement, scale: number): InkAnalysis {
  const w = canvas.width;
  const h = canvas.height;
  const { data } = readPixels(get2d(canvas), w, h);

  const gray = new Uint8Array(w * h);
  const hist = new Uint32Array(256);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const g = luma(data[i], data[i + 1], data[i + 2]);
    gray[p] = g;
    hist[g]++;
  }

  const otsu = otsuThreshold(hist, w * h);

  const bw = Math.max(
    1,
    Math.round(Math.min(w, h) * CONFIG.ink.borderFraction),
  );
  let borderSum = 0,
    borderCount = 0;
  const addBorder = (x: number, y: number) => {
    borderSum += gray[y * w + x];
    borderCount++;
  };
  for (let y = 0; y < h; y++) {
    if (y < bw || y >= h - bw) {
      for (let x = 0; x < w; x++) addBorder(x, y);
    } else {
      for (let x = 0; x < Math.min(bw, w); x++) addBorder(x, y);
      for (let x = Math.max(bw, w - bw); x < w; x++) addBorder(x, y);
    }
  }
  const bgGray = borderCount ? borderSum / borderCount : 255;
  const contrast = Math.max(
    CONFIG.ink.minContrast,
    Math.abs(bgGray - otsu) * CONFIG.ink.contrastFactor,
  );

  const mask = new Uint8Array(w * h);
  const rowCounts = new Uint32Array(h);
  const colCounts = new Uint32Array(w);
  let total = 0;
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const diff = gray[row + x] - bgGray;
      if (diff > contrast || diff < -contrast) {
        mask[row + x] = 1;
        rowCounts[y]++;
        colCounts[x]++;
        total++;
      }
    }
  }

  const [minY, maxY] = trimmedRange(rowCounts, CONFIG.ink.edgeTrim);
  const [minX, maxX] = trimmedRange(colCounts, CONFIG.ink.edgeTrim);
  const found =
    total >= CONFIG.ink.minInkPixels &&
    minX >= 0 &&
    minY >= 0 &&
    maxX > minX &&
    maxY > minY;

  return { w, h, scale, mask, found, box: { minX, minY, maxX, maxY } };
}

function detectSkew(analysis: InkAnalysis): number {
  const { mask, w, h } = analysis;
  const cfg = CONFIG.skew;

  let total = 0;
  for (let i = 0; i < mask.length; i++) total += mask[i];
  if (total < cfg.minInkPixels) return 0;

  const stride = Math.max(1, Math.floor(total / cfg.maxSamples));
  const capacity = Math.ceil(total / stride);
  const xs = new Int16Array(capacity);
  const ys = new Int16Array(capacity);
  let n = 0;
  let seen = 0;
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      if (mask[row + x]) {
        if (seen % stride === 0 && n < capacity) {
          xs[n] = x;
          ys[n] = y;
          n++;
        }
        seen++;
      }
    }
  }

  const bins = new Uint32Array(w + h + 4);
  const offset = w + 1;
  const score = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    bins.fill(0);
    for (let i = 0; i < n; i++) {
      const idx = Math.round(ys[i] * cos - xs[i] * sin) + offset;
      if (idx >= 0 && idx < bins.length) bins[idx]++;
    }
    let s = 0;
    for (let i = 0; i < bins.length; i++) s += bins[i] * bins[i];
    return s;
  };

  const base = score(0);
  let bestAngle = 0;
  let bestScore = base;

  for (let a = -cfg.maxAngle; a <= cfg.maxAngle; a += cfg.coarseStep) {
    const s = score(a);
    if (s > bestScore) {
      bestScore = s;
      bestAngle = a;
    }
  }
  const center = bestAngle;
  for (
    let a = center - cfg.coarseStep;
    a <= center + cfg.coarseStep;
    a += cfg.fineStep
  ) {
    const s = score(a);
    if (s > bestScore) {
      bestScore = s;
      bestAngle = a;
    }
  }

  if (
    Math.abs(bestAngle) < cfg.minAngle ||
    bestScore / Math.max(base, 1) < cfg.minImprovement
  ) {
    return 0;
  }
  return bestAngle;
}

function rotateCanvas(src: HTMLCanvasElement, deg: number): HTMLCanvasElement {
  const out = createCanvas(src.width, src.height);
  const ctx = get2d(out);
  fillWhite(ctx, out.width, out.height);
  ctx.translate(out.width / 2, out.height / 2);
  ctx.rotate((-deg * Math.PI) / 180);
  ctx.drawImage(src, -src.width / 2, -src.height / 2);
  return out;
}

function stepDownscale(
  src: HTMLCanvasElement,
  target: HTMLCanvasElement,
): void {
  let cur = src;
  while (cur.width > target.width * 2 && cur.height > target.height * 2) {
    const next = createCanvas(
      Math.ceil(cur.width / 2),
      Math.ceil(cur.height / 2),
    );
    get2d(next).drawImage(cur, 0, 0, next.width, next.height);
    if (cur !== src) releaseCanvas(cur);
    cur = next;
  }
  const ctx = get2d(target);
  fillWhite(ctx, target.width, target.height);
  ctx.drawImage(cur, 0, 0, target.width, target.height);
  if (cur !== src) releaseCanvas(cur);
}

function flattenIllumination(px: Uint8ClampedArray, w: number, h: number) {
  const block = Math.max(
    CONFIG.illumination.minBlock,
    Math.round(Math.min(w, h) / CONFIG.illumination.gridDivisions),
  );
  const gw = Math.ceil(w / block);
  const gh = Math.ceil(h / block);
  const grid = new Float32Array(gw * gh * 3);

  const colCell = new Int32Array(w);
  for (let x = 0; x < w; x++) colCell[x] = Math.floor(x / block);

  for (let y = 0; y < h; y++) {
    const rowBase = Math.floor(y / block) * gw;
    let i = y * w * 4;
    for (let x = 0; x < w; x++, i += 4) {
      const gi = (rowBase + colCell[x]) * 3;
      if (px[i] > grid[gi]) grid[gi] = px[i];
      if (px[i + 1] > grid[gi + 1]) grid[gi + 1] = px[i + 1];
      if (px[i + 2] > grid[gi + 2]) grid[gi + 2] = px[i + 2];
    }
  }

  const smooth = new Float32Array(grid.length);
  for (let gy = 0; gy < gh; gy++) {
    for (let gx = 0; gx < gw; gx++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0,
          cnt = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = gy + dy;
          if (ny < 0 || ny >= gh) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = gx + dx;
            if (nx < 0 || nx >= gw) continue;
            sum += grid[(ny * gw + nx) * 3 + c];
            cnt++;
          }
        }
        smooth[(gy * gw + gx) * 3 + c] = sum / cnt;
      }
    }
  }

  const lumas = new Float32Array(gw * gh);
  for (let k = 0; k < lumas.length; k++) {
    lumas[k] =
      0.299 * smooth[k * 3] +
      0.587 * smooth[k * 3 + 1] +
      0.114 * smooth[k * 3 + 2];
  }
  lumas.sort();
  const floorV =
    lumas[Math.floor(lumas.length / 2)] * CONFIG.illumination.floorFactor;

  const x0s = new Int32Array(w);
  const x1s = new Int32Array(w);
  const txs = new Float32Array(w);
  for (let x = 0; x < w; x++) {
    const fx = Math.min(gw - 1, Math.max(0, (x + 0.5) / block - 0.5));
    const x0 = Math.floor(fx);
    x0s[x] = x0;
    x1s[x] = Math.min(gw - 1, x0 + 1);
    txs[x] = fx - x0;
  }

  for (let y = 0; y < h; y++) {
    const fy = Math.min(gh - 1, Math.max(0, (y + 0.5) / block - 0.5));
    const y0 = Math.floor(fy);
    const y1 = Math.min(gh - 1, y0 + 1);
    const ty = fy - y0;
    const r0 = y0 * gw;
    const r1 = y1 * gw;
    let i = y * w * 4;
    for (let x = 0; x < w; x++, i += 4) {
      const tx = txs[x];
      const w00 = (1 - tx) * (1 - ty);
      const w01 = tx * (1 - ty);
      const w10 = (1 - tx) * ty;
      const w11 = tx * ty;
      const a = (r0 + x0s[x]) * 3;
      const b = (r0 + x1s[x]) * 3;
      const d = (r1 + x0s[x]) * 3;
      const e = (r1 + x1s[x]) * 3;
      for (let c = 0; c < 3; c++) {
        let bg =
          smooth[a + c] * w00 +
          smooth[b + c] * w01 +
          smooth[d + c] * w10 +
          smooth[e + c] * w11;
        if (bg < floorV) bg = floorV;
        if (bg < 1) bg = 1;
        const v = (px[i + c] * 255) / bg;
        px[i + c] = v > 255 ? 255 : v;
      }
    }
  }
}

function applyLut(px: Uint8ClampedArray, lut: Uint8ClampedArray) {
  for (let i = 0; i < px.length; i += 4) {
    px[i] = lut[px[i]];
    px[i + 1] = lut[px[i + 1]];
    px[i + 2] = lut[px[i + 2]];
  }
}

function autoLevels(px: Uint8ClampedArray) {
  const total = px.length / 4;
  const hist = lumaHistogram(px);
  const lo = percentile(hist, total, CONFIG.levels.lowPercentile);
  const hi = percentile(hist, total, CONFIG.levels.highPercentile);
  if (hi - lo < CONFIG.levels.minRange || (lo <= 3 && hi >= 252)) return;
  const lut = new Uint8ClampedArray(256);
  const range = hi - lo;
  for (let v = 0; v < 256; v++) lut[v] = ((v - lo) * 255) / range;
  applyLut(px, lut);
}

function extractSignaturePureWhite(
  px: Uint8ClampedArray,
  w: number,
  h: number,
) {
  flattenIllumination(px, w, h);

  const hist = lumaHistogram(px);
  const total = px.length / 4;

  const bgLevel = percentile(hist, total, 0.5);
  const whiteStart = bgLevel - CONFIG.signature.whiteMargin;
  const inkLow = percentile(hist, total, CONFIG.signature.inkPercentile);
  const range = whiteStart - inkLow;

  const lut = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) {
    if (v >= whiteStart) lut[v] = 255;
    else if (range < CONFIG.signature.minInkRange) lut[v] = v;
    else lut[v] = clamp255(((v - inkLow) * 255) / range);
  }

  for (let i = 0; i < px.length; i += 4) {
    const g = lut[luma(px[i], px[i + 1], px[i + 2])];
    px[i] = g;
    px[i + 1] = g;
    px[i + 2] = g;
  }
}

function smartNormalizeBackground(px: Uint8ClampedArray, w: number, h: number) {
  flattenIllumination(px, w, h);

  const cfg = CONFIG.background;
  const bw = Math.max(2, Math.round(Math.min(w, h) * cfg.borderFraction));
  let rSum = 0,
    gSum = 0,
    bSum = 0,
    count = 0;
  const addBorder = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    rSum += px[i];
    gSum += px[i + 1];
    bSum += px[i + 2];
    count++;
  };
  for (let y = 0; y < h; y++) {
    if (y < bw || y >= h - bw) {
      for (let x = 0; x < w; x++) addBorder(x, y);
    } else {
      for (let x = 0; x < Math.min(bw, w); x++) addBorder(x, y);
      for (let x = Math.max(bw, w - bw); x < w; x++) addBorder(x, y);
    }
  }
  const bgR = count ? rSum / count : 255;
  const bgG = count ? gSum / count : 255;
  const bgB = count ? bSum / count : 255;

  const cx = w / 2;
  const cy = h / 2;
  const maxDist = Math.sqrt(cx * cx + cy * cy);
  const edgeRadiusSq = (cfg.edgeRadius * maxDist) ** 2;

  const nearSq = cfg.nearDist ** 2;
  const farSq = cfg.farDist ** 2;
  const eNearSq = cfg.edgeNearDist ** 2;
  const eFarSq = cfg.edgeFarDist ** 2;

  const dx2 = new Float32Array(w);
  for (let x = 0; x < w; x++) {
    const dx = x - cx;
    dx2[x] = dx * dx;
  }

  for (let y = 0; y < h; y++) {
    const dy = y - cy;
    const dy2 = dy * dy;
    let i = y * w * 4;
    for (let x = 0; x < w; x++, i += 4) {
      const distSq = dx2[x] + dy2;
      const isEdge = distSq > edgeRadiusSq;
      const nSq = isEdge ? eNearSq : nearSq;
      const fSq = isEdge ? eFarSq : farSq;

      const dr = px[i] - bgR;
      const dg = px[i + 1] - bgG;
      const db = px[i + 2] - bgB;
      const d2 = dr * dr + dg * dg + db * db;

      if (d2 >= fSq) continue;

      let whiten = 1;
      if (d2 > nSq) {
        const near = Math.sqrt(nSq);
        const far = Math.sqrt(fSq);
        whiten = 1 - (Math.sqrt(d2) - near) / (far - near);
      }
      px[i] += (255 - px[i]) * whiten;
      px[i + 1] += (255 - px[i + 1]) * whiten;
      px[i + 2] += (255 - px[i + 2]) * whiten;
    }
  }
}

function sharpen(px: Uint8ClampedArray, w: number, h: number, amount: number) {
  const src = new Uint8ClampedArray(px);
  const stride = w * 4;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * stride + x * 4;
      for (let c = 0; c < 3; c++) {
        const v = src[i + c];
        px[i + c] =
          v +
          amount *
            (4 * v -
              src[i + c - 4] -
              src[i + c + 4] -
              src[i + c - stride] -
              src[i + c + stride]);
      }
    }
  }
}

function toBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image encoding failed"))),
      mime,
      quality,
    );
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("Read failed"));
    reader.readAsDataURL(blob);
  });
}

const kb = (b: Blob) => b.size / 1024;

async function encodeToLimit(
  canvas: HTMLCanvasElement,
  format: OutputFormat,
  maxSize: number,
  minQuality: number,
  maxQuality: number,
): Promise<{ blob: Blob; quality: number | null }> {
  let mime = `image/${format}`;
  let blob = await toBlob(canvas, mime, maxQuality);

  if (blob.type !== mime) {
    mime = "image/jpeg";
    blob = await toBlob(canvas, mime, maxQuality);
  }

  if (mime === "image/png" && kb(blob) > maxSize) {
    mime = "image/jpeg";
    blob = await toBlob(canvas, mime, maxQuality);
  }

  if (mime === "image/png") return { blob, quality: null };

  let quality = maxQuality;
  if (kb(blob) > maxSize) {
    const floor = await toBlob(canvas, mime, minQuality);
    blob = floor;
    quality = minQuality;

    if (kb(floor) <= maxSize) {
      let low = minQuality;
      let high = maxQuality;
      for (let i = 0; i < CONFIG.searchIterations; i++) {
        const mid = (low + high) / 2;
        const attempt = await toBlob(canvas, mime, mid);
        if (kb(attempt) <= maxSize) {
          blob = attempt;
          quality = mid;
          low = mid;
        } else {
          high = mid;
        }
      }
    }
  }
  return { blob, quality };
}

async function loadSource(imgElement: HTMLImageElement) {
  if (!imgElement.complete || imgElement.naturalWidth === 0) {
    try {
      await imgElement.decode();
    } catch {
      throw new Error("Image failed to load");
    }
  }
  const naturalW = imgElement.naturalWidth;
  const naturalH = imgElement.naturalHeight;
  if (!naturalW || !naturalH) throw new Error("Image has no dimensions");

  const capScale = Math.min(
    1,
    CONFIG.maxSourceSide / Math.max(naturalW, naturalH),
  );
  const source = createCanvas(naturalW * capScale, naturalH * capScale);
  const sctx = get2d(source);
  fillWhite(sctx, source.width, source.height);
  sctx.drawImage(imgElement, 0, 0, source.width, source.height);
  return { source, capScale };
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function computeCrop(
  srcW: number,
  srcH: number,
  analysis: InkAnalysis,
  opts: {
    manualCrop?: CropBox;
    autoCrop: boolean;
    capScale: number;
    padding?: number;
    isSignature: boolean;
    targetRatio: number;
  },
): Rect {
  let x = 0,
    y = 0,
    w = srcW,
    h = srcH;

  if (opts.manualCrop) {
    const m = opts.manualCrop;
    x = Math.max(0, m.x * opts.capScale);
    y = Math.max(0, m.y * opts.capScale);
    w = Math.min(srcW - x, m.width * opts.capScale);
    h = Math.min(srcH - y, m.height * opts.capScale);
  } else if (opts.autoCrop && analysis.found) {
    const base =
      opts.padding ??
      (opts.isSignature
        ? CONFIG.defaultPadding.signature
        : CONFIG.defaultPadding.document);
    const pad = base * Math.max(1, Math.max(srcW, srcH) / 1000);
    const inv = 1 / analysis.scale;
    x = Math.max(0, analysis.box.minX * inv - pad);
    y = Math.max(0, analysis.box.minY * inv - pad);
    w = Math.min(srcW, (analysis.box.maxX + 1) * inv + pad) - x;
    h = Math.min(srcH, (analysis.box.maxY + 1) * inv + pad) - y;
  }

  const currentRatio = w / h;
  if (currentRatio < opts.targetRatio) {
    const newW = h * opts.targetRatio;
    x -= (newW - w) / 2;
    w = newW;
  } else if (currentRatio > opts.targetRatio) {
    const newH = w / opts.targetRatio;
    y -= (newH - h) / 2;
    h = newH;
  }
  return { x, y, w, h };
}

function renderRegion(
  source: HTMLCanvasElement,
  crop: Rect,
  skewDeg: number,
): HTMLCanvasElement {
  const region = createCanvas(crop.w, crop.h);
  const ctx = get2d(region);
  fillWhite(ctx, region.width, region.height);

  ctx.save();
  ctx.scale(region.width / crop.w, region.height / crop.h);
  ctx.translate(-crop.x, -crop.y);
  ctx.translate(source.width / 2, source.height / 2);
  ctx.rotate((-skewDeg * Math.PI) / 180);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  ctx.restore();
  return region;
}

function cropBoxInOriginalSpace(
  crop: Rect,
  srcW: number,
  srcH: number,
  skewDeg: number,
  capScale: number,
): CropBox {
  if (skewDeg === 0) {
    return {
      x: crop.x / capScale,
      y: crop.y / capScale,
      width: crop.w / capScale,
      height: crop.h / capScale,
    };
  }
  const a = (skewDeg * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const cx = srcW / 2;
  const cy = srcH / 2;
  const corners: [number, number][] = [
    [crop.x, crop.y],
    [crop.x + crop.w, crop.y],
    [crop.x, crop.y + crop.h],
    [crop.x + crop.w, crop.y + crop.h],
  ];
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const [px, py] of corners) {
    const dx = px - cx;
    const dy = py - cy;
    const ox = dx * cos - dy * sin + cx;
    const oy = dx * sin + dy * cos + cy;
    minX = Math.min(minX, ox);
    minY = Math.min(minY, oy);
    maxX = Math.max(maxX, ox);
    maxY = Math.max(maxY, oy);
  }
  return {
    x: minX / capScale,
    y: minY / capScale,
    width: (maxX - minX) / capScale,
    height: (maxY - minY) / capScale,
  };
}

export async function processImage(
  imgElement: HTMLImageElement,
  canvasElement: HTMLCanvasElement,
  options: ResizeOptions,
): Promise<ProcessResult> {
  const {
    width,
    height,
    maxSize,
    autoCrop,
    manualCrop,
    whitenBackground = false,
    isSignature = false,
    format = "jpeg",
    deskew = autoCrop && !isSignature,
    removeShadows = whitenBackground && !isSignature,
    autoLevels: levelsEnabled = !isSignature,
    sharpen: sharpenOption,
    padding,
    minQuality = 0.15,
    maxQuality = 0.95,
  } = options;

  if (!canvasElement.getContext("2d")) {
    throw new Error("Canvas context not found");
  }

  const { source, capScale } = await loadSource(imgElement);
  const srcW = source.width;
  const srcH = source.height;

  const needsAnalysis = autoCrop || deskew;
  let analysis: InkAnalysis = {
    w: 0,
    h: 0,
    scale: 1,
    mask: new Uint8Array(0),
    found: false,
    box: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
  };
  let skewAngle = 0;

  if (needsAnalysis && !manualCrop) {
    const small = makeAnalysisCanvas(source);
    analysis = analyzeInk(small.canvas, small.scale);

    if (deskew && analysis.found) {
      skewAngle = detectSkew(analysis);
      if (skewAngle !== 0) {
        const rotated = rotateCanvas(small.canvas, skewAngle);
        analysis = analyzeInk(rotated, small.scale);
        releaseCanvas(rotated);
      }
    }
    releaseCanvas(small.canvas);
  }

  const crop = computeCrop(srcW, srcH, analysis, {
    manualCrop,
    autoCrop,
    capScale,
    padding,
    isSignature,
    targetRatio: width / height,
  });

  const region = renderRegion(source, crop, skewAngle);
  releaseCanvas(source);

  canvasElement.width = width;
  canvasElement.height = height;
  stepDownscale(region, canvasElement);
  const downscaleRatio = width / region.width;
  releaseCanvas(region);

  const sharpenAmount =
    sharpenOption ??
    (downscaleRatio < 0.85 && !isSignature ? CONFIG.defaultSharpen : 0);

  const needsPixelWork =
    isSignature ||
    removeShadows ||
    levelsEnabled ||
    whitenBackground ||
    sharpenAmount > 0;

  if (needsPixelWork) {
    const ctx = get2d(canvasElement);
    const imageData = readPixels(ctx, width, height);
    const px = imageData.data;
    if (isSignature) {
      extractSignaturePureWhite(px, width, height);
    } else {
      if (whitenBackground) smartNormalizeBackground(px, width, height);
      else if (removeShadows) flattenIllumination(px, width, height);
      if (levelsEnabled) autoLevels(px);
    }
    if (sharpenAmount > 0) sharpen(px, width, height, sharpenAmount);
    ctx.putImageData(imageData, 0, 0);
  }

  const { blob, quality } = await encodeToLimit(
    canvasElement,
    format,
    maxSize,
    minQuality,
    maxQuality,
  );
  const dataUrl = await blobToDataUrl(blob);

  return {
    dataUrl,
    blob,
    fileSize: kb(blob),
    quality,
    format: blob.type.replace("image/", "") as OutputFormat,
    width,
    height,
    skewAngle,
    cropBox: cropBoxInOriginalSpace(crop, srcW, srcH, skewAngle, capScale),
    withinLimit: kb(blob) <= maxSize,
  };
}
