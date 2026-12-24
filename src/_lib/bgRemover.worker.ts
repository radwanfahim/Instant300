import {
  AutoModel,
  AutoProcessor,
  RawImage,
  Tensor,
  env,
} from "@huggingface/transformers";

const MODEL = "studioludens/birefnet-lite-512";
env.allowLocalModels = false;

type Device = "webgpu" | "wasm";
let loading: Promise<{ model: any; processor: any; device: Device }> | null =
  null;
let forceWasm = false;

async function pickBackend(): Promise<{
  device: Device;
  dtype: "fp16" | "fp32";
}> {
  if (!forceWasm) {
    const adapter = await (navigator as any).gpu
      ?.requestAdapter()
      .catch(() => null);
    if (adapter) {
      return {
        device: "webgpu",
        dtype: adapter.features.has("shader-f16") ? "fp16" : "fp32",
      };
    }
  }
  return { device: "wasm", dtype: "fp16" }; 
}

async function load(id: number) {
  const { device, dtype } = await pickBackend();
  const progress_callback = (p: any) => {
    if (p.status === "progress" && p.file.endsWith(".onnx")) {
      self.postMessage({ id, progress: Math.round(p.progress) });
    }
  };
  try {
    const model = await AutoModel.from_pretrained(MODEL, {
      device,
      dtype,
      progress_callback,
    });
    const processor = await AutoProcessor.from_pretrained(MODEL);
    return { model, processor, device };
  } catch (err) {
    if (device !== "webgpu") throw err;
    forceWasm = true;
    return load(id);
  }
}

async function segment(id: number, pixels: ImageData): Promise<Float32Array> {
  loading ??= load(id);
  let session;
  try {
    session = await loading;
  } catch (err) {
    loading = null; 
    throw err;
  }
  try {
    const image = new RawImage(
      pixels.data,
      pixels.width,
      pixels.height,
      4,
    ).rgb();
    const { pixel_values } = await session.processor(image);
    const output = await session.model({ input_image: pixel_values });
    const logits = Object.values(output)[0] as Tensor;
    return Float32Array.from(
      logits.data as ArrayLike<number>,
      (v) => 1 / (1 + Math.exp(-v)),
    );
  } catch (err) {
    if (session.device !== "webgpu") throw err;
    forceWasm = true; 
    loading = null;
    return segment(id, pixels);
  }
}

let queue: Promise<unknown> = Promise.resolve(); 
self.onmessage = (e: MessageEvent<{ id: number; pixels: ImageData }>) => {
  const { id, pixels } = e.data;
  queue = queue.then(async () => {
    try {
      const mask = await segment(id, pixels);
      self.postMessage({ id, mask }, { transfer: [mask.buffer] });
    } catch (err) {
      self.postMessage({
        id,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });
};
