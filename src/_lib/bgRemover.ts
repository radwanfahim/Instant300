const SIZE = 512;
const MAX_PIXELS = 16_000_000;

type Job = {
  resolve: (m: Float32Array) => void;
  reject: (e: Error) => void;
  onProgress?: (p: number) => void;
};
let worker: Worker | null = null;
let nextId = 0;
const jobs = new Map<number, Job>();

function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL("./bgRemover.worker.ts", import.meta.url), {
    type: "module",
  });
  worker.onmessage = ({ data }) => {
    const job = jobs.get(data.id);
    if (!job) return;
    if (data.progress !== undefined) return job.onProgress?.(data.progress);
    jobs.delete(data.id);
    data.error ? job.reject(new Error(data.error)) : job.resolve(data.mask);
  };
  worker.onerror = (e) => {
    jobs.forEach((j) =>
      j.reject(new Error(e.message || "Worker failed to start")),
    );
    jobs.clear();
    worker?.terminate();
    worker = null;
  };
  return worker;
}

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export function getMask(image: ImageBitmap, onProgress?: (p: number) => void) {
  const ctx = makeCanvas(SIZE, SIZE).getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.drawImage(image, 0, 0, SIZE, SIZE);
  const pixels = ctx.getImageData(0, 0, SIZE, SIZE);
  return new Promise<Float32Array>((resolve, reject) => {
    const id = ++nextId;
    jobs.set(id, { resolve, reject, onProgress });
    getWorker().postMessage({ id, pixels }, [pixels.data.buffer]);
  });
}

export function renderCutout(
  target: HTMLCanvasElement,
  image: ImageBitmap,
  mask: Float32Array,
  cleanup: number,
  maxSide = Infinity,
) {
  const scale = Math.min(
    1,
    maxSide / Math.max(image.width, image.height),
    Math.sqrt(MAX_PIXELS / (image.width * image.height)),
  );
  target.width = Math.round(image.width * scale);
  target.height = Math.round(image.height * scale);

  const low = (cleanup / 100) * 0.45;
  const alpha = new ImageData(SIZE, SIZE);
  for (let i = 0; i < mask.length; i++) {
    alpha.data[i * 4 + 3] = ((mask[i] - low) / (1 - 2 * low)) * 255;
  }
  const maskCanvas = makeCanvas(SIZE, SIZE);
  maskCanvas.getContext("2d")!.putImageData(alpha, 0, 0);

  const ctx = target.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, target.width, target.height);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(maskCanvas, 0, 0, target.width, target.height);
}
