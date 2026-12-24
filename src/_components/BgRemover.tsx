import { createEffect, createSignal, onSettled, Show } from "solid-js";
import { Upload, Download, Loader2, Wand2 } from "@lucide/solid";
import ActionButton from "./ActionButton";
import { getMask, renderCutout } from "../_lib/bgRemover";

const CHECKER =
  "repeating-conic-gradient(#e2e8f0 0 25%, #fff 0 50%) 0 0 / 20px 20px";

export default function BgRemover() {
  const [image, setImage] = createSignal<ImageBitmap | null>(null);
  const [preview, setPreview] = createSignal("");
  const [mask, setMask] = createSignal<Float32Array | null>(null);
  const [isProcessing, setIsProcessing] = createSignal(false);
  const [progress, setProgress] = createSignal(0);
  const [cleanup, setCleanup] = createSignal(20);
  const [error, setError] = createSignal("");
  let canvas: HTMLCanvasElement | undefined;
  let fileName = "image";
  let run = 0;

  const detect = async (source = image()) => {
    if (!source) return;
    const current = ++run;
    setIsProcessing(true);
    setProgress(0);
    setError("");
    try {
      const result = await getMask(
        source,
        (p) => current === run && setProgress(p),
      );
      if (current === run) setMask(result);
    } catch (err) {
      console.error(err);
      if (current === run)
        setError(
          "Couldn't remove the background. Check your connection and try again.",
        );
    } finally {
      if (current === run) setIsProcessing(false);
    }
  };

  const loadFile = async (file?: File | null) => {
    if (!file) return;
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      run++;
      image()?.close();
      URL.revokeObjectURL(preview());
      fileName = file.name.replace(/\.[^.]+$/, "") || "image";
      setMask(null);
      setImage(bitmap);
      setPreview(URL.createObjectURL(file));
      detect(bitmap);
    } catch {
      setError("This file can't be read as an image. Try a JPG, PNG or WebP.");
    }
  };

  createEffect(
    () => [image(), mask(), cleanup()] as const,
    ([source, result, amount]) => {
      if (canvas && source && result)
        renderCutout(canvas, source, result, amount, 1200);
    },
  );

  const download = () => {
    const full = document.createElement("canvas");
    renderCutout(full, image()!, mask()!, cleanup());
    full.toBlob((blob) => {
      if (!blob) return setError("This image is too large to export.");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${fileName}-no-bg.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, "image/png");
  };

  onSettled(() => {
    const onPaste = (e: ClipboardEvent) => loadFile(e.clipboardData?.files[0]);
    window.addEventListener("paste", onPaste);
    return () => {
      window.removeEventListener("paste", onPaste);
      run++;
      image()?.close();
      URL.revokeObjectURL(preview());
    };
  });

  return (
    <div class="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6 ibm-plex-sans">
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          loadFile(e.dataTransfer?.files[0]);
        }}
        class="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer bg-slate-50 hover:bg-emerald-50 hover:border-emerald-400 focus-within:border-emerald-500 transition-colors"
      >
        <input
          type="file"
          accept="image/*"
          class="sr-only"
          onChange={(e) => {
            loadFile(e.currentTarget.files?.[0]);
            e.currentTarget.value = "";
          }}
        />
        <Upload class="w-6 h-6 text-emerald-600 mb-2" />
        <span class="text-sm font-medium text-slate-600">
          Choose, drop or paste an image
        </span>
        <span class="text-xs text-slate-500 mt-1">
          Your image stays on this device
        </span>
      </label>

      <Show when={error()}>
        <div
          role="alert"
          class="text-rose-600 text-sm bg-rose-50 p-3 rounded-lg"
        >
          {error()}
        </div>
      </Show>

      <Show when={image()}>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div class="border border-slate-200 rounded-xl bg-slate-50 h-64 flex items-center justify-center overflow-hidden">
            <img
              src={preview()}
              alt="Original"
              class="max-h-full max-w-full object-contain"
            />
          </div>
          <div
            class="border border-slate-200 rounded-xl h-64 flex items-center justify-center overflow-hidden relative"
            style={{ background: CHECKER }}
          >
            <canvas
              ref={canvas}
              aria-label="Result"
              class={["max-h-full max-w-full", { invisible: !mask() }]}
            />
            <Show when={isProcessing()}>
              <div
                role="status"
                class="absolute inset-0 bg-white/90 flex flex-col items-center justify-center gap-2 text-sm text-slate-600"
              >
                <Loader2 class="w-8 h-8 animate-spin text-emerald-600" />
                {progress() > 0 && progress() < 100
                  ? `Downloading model ${progress()}%`
                  : "Removing background"}
              </div>
            </Show>
          </div>
        </div>

        <Show when={mask()}>
          <label class="block text-sm text-slate-600">
            Edge cleanup
            <input
              type="range"
              min="0"
              max="100"
              value={cleanup()}
              onInput={(e) => setCleanup(Number(e.currentTarget.value))}
              class="w-full accent-emerald-600"
            />
          </label>
          <ActionButton
            onClick={download}
            variant="emerald"
            size="lg"
            icon={<Download class="w-5 h-5" />}
            class="w-full"
          >
            Download PNG
          </ActionButton>
        </Show>

        <Show when={!mask() && !isProcessing()}>
          <ActionButton
            onClick={() => detect()}
            variant="emerald"
            size="lg"
            icon={<Wand2 class="w-5 h-5" />}
            class="w-full"
          >
            Try again
          </ActionButton>
        </Show>
      </Show>
    </div>
  );
}
