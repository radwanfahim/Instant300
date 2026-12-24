import { createSignal } from "solid-js";

import ActionButton from "./ActionButton";
import { processImage } from "../_lib/imageProcessor";
import type { CropBox } from "../_lib/imageProcessor";
import {
  AlertCircle,
  Crop,
  Download,
  ImageIcon,
  Loader2,
  UploadCloud,
} from "@lucide/solid";

export default function ImageResizer() {
  const [originalImage, setOriginalImage] = createSignal<string | null>(null);
  const [resizedImage, setResizedImage] = createSignal<string | null>(null);
  const [fileSize, setFileSize] = createSignal<number>(0);
  const [width, setWidth] = createSignal(300);
  const [height, setHeight] = createSignal(300);
  const [maxSize, setMaxSize] = createSignal(100);
  const [error, setError] = createSignal("");
  const [autoCrop, setAutoCrop] = createSignal(true);
  const [isProcessing, setIsProcessing] = createSignal(false);

  const [isManualMode, setIsManualMode] = createSignal(false);
  const [isSelecting, setIsSelecting] = createSignal(false);
  const [startPoint, setStartPoint] = createSignal({ x: 0, y: 0 });
  const [manualCropBox, setManualCropBox] = createSignal<CropBox | null>(null);

  let imgRef: HTMLImageElement | undefined;
  let canvasRef: HTMLCanvasElement | undefined;

  const handleFileUpload = (e: Event) => {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setOriginalImage(event.target?.result as string);
      setResizedImage(null);
      setFileSize(0);
      setError("");
      setManualCropBox(null);
    };
    reader.readAsDataURL(file);
  };

  const handlePresetChange = (type: "photo" | "signature") => {
    if (type === "photo") {
      setWidth(300);
      setHeight(300);
      setMaxSize(100);
      setAutoCrop(false);
    } else {
      setWidth(300);
      setHeight(80);
      setMaxSize(60);
      setAutoCrop(true);
    }
    setManualCropBox(null);
  };

  const handleMouseDown = (e: MouseEvent) => {
    if (!isManualMode()) return;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setStartPoint({ x, y });
    setManualCropBox({ x, y, width: 0, height: 0 });
    setIsSelecting(true);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isManualMode() || !isSelecting()) return;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const currentX = Math.max(0, e.clientX - rect.left);
    const currentY = Math.max(0, e.clientY - rect.top);

    setManualCropBox({
      x: Math.min(startPoint().x, currentX),
      y: Math.min(startPoint().y, currentY),
      width: Math.abs(currentX - startPoint().x),
      height: Math.abs(currentY - startPoint().y),
    });
  };

  const handleMouseUp = () => {
    if (!isManualMode()) return;
    setIsSelecting(false);
  };

  const handleResize = async () => {
    if (!originalImage() || !canvasRef || !imgRef) return;

    setIsProcessing(true);
    setError("");

    try {
      setTimeout(async () => {
        let scaledManualCrop: CropBox | undefined = undefined;
        const crop = manualCropBox();
        if (isManualMode() && crop && crop.width > 5 && crop.height > 5) {
          const scaleX = imgRef.naturalWidth / imgRef.clientWidth;
          const scaleY = imgRef.naturalHeight / imgRef.clientHeight;
          scaledManualCrop = {
            x: crop.x * scaleX,
            y: crop.y * scaleY,
            width: crop.width * scaleX,
            height: crop.height * scaleY,
          };
        }

        const result = await processImage(imgRef, canvasRef, {
          width: width(),
          height: height(),
          maxSize: maxSize(),
          autoCrop: isManualMode() ? false : autoCrop(),
          manualCrop: scaledManualCrop,
          isSignature: height() < 150,
        });

        if (result.fileSize > maxSize()) {
          setError(
            `Even at highest quality, file size is ${result.fileSize.toFixed(
              2,
            )} KB. Please reduce dimensions.`,
          );
        }

        setResizedImage(result.dataUrl);
        setFileSize(result.fileSize);
        setIsProcessing(false);
      }, 100);
    } catch {
      setError("An error occurred while resizing.");
      setIsProcessing(false);
    }
  };

  return (
    <div class="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6 ibm-plex-sans">
      {/* Upload Box */}
      <div>
        <input
          type="file"
          id="image-signature-upload"
          accept="image/*"
          onChange={handleFileUpload}
          class="sr-only"
        />
        <label
          for="image-signature-upload"
          class="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-200 rounded-2xl cursor-pointer bg-slate-50 hover:bg-emerald-50 hover:border-emerald-400 transition-colors group"
        >
          <div class="flex flex-col items-center justify-center pt-5 pb-6">
            <div class="p-3 mb-3 rounded-full bg-emerald-100 text-emerald-600 group-hover:bg-emerald-200 transition-colors">
              <UploadCloud class="w-6 h-6" />
            </div>
            <p class="text-sm text-slate-600 font-medium mb-1 ibm-plex-sans">
              Click to select photo or signature file
            </p>
            <p class="text-xs text-slate-400 ibm-plex-sans">
              PNG, JPG, JPEG (MAX. 5MB)
            </p>
          </div>
        </label>
      </div>

      {originalImage() && (
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="space-y-4">
            {/* Quick Presets */}
            <div class="flex gap-2">
              <button
                type="button"
                onClick={() => handlePresetChange("photo")}
                class={`flex-1 py-1.5 px-3 rounded-lg border text-xs font-bold transition-all ibm-plex-sans ${
                  width() === 300 && height() === 300
                    ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                    : "border-slate-200 text-slate-600 bg-slate-50 hover:bg-slate-100"
                }`}
              >
                Passport Photo (300×300)
              </button>
              <button
                type="button"
                onClick={() => handlePresetChange("signature")}
                class={`flex-1 py-1.5 px-3 rounded-lg border text-xs font-bold transition-all ibm-plex-sans ${
                  width() === 300 && height() === 80
                    ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                    : "border-slate-200 text-slate-600 bg-slate-50 hover:bg-slate-100"
                }`}
              >
                Signature (300×80)
              </button>
            </div>

            {/* Mode selection toggle */}
            <div class="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-100">
              <div class="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="auto-crop"
                  checked={autoCrop()}
                  disabled={isManualMode()}
                  onChange={(e) =>
                    setAutoCrop((e.target as HTMLInputElement).checked)
                  }
                  class="w-4 h-4 accent-emerald-600"
                />
                <label
                  for="auto-crop"
                  class="text-xs font-bold text-slate-600 cursor-pointer ibm-plex-sans"
                >
                  Auto-crop signature
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsManualMode(!isManualMode());
                  setManualCropBox(null);
                }}
                class={`text-xs px-2.5 py-1 rounded-md font-semibold transition-colors flex items-center gap-1 ibm-plex-sans ${
                  isManualMode()
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}
              >
                <Crop class="w-3.5 h-3.5" />
                {isManualMode() ? "Manual crop active" : "Manual Crop"}
              </button>
            </div>

            <div class="grid grid-cols-3 gap-2">
              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-1 ibm-plex-sans">
                  Width (px)
                </label>
                <input
                  type="number"
                  value={width()}
                  onInput={(e) =>
                    setWidth(Number((e.target as HTMLInputElement).value))
                  }
                  class="w-full p-2 border border-slate-200 rounded-lg ibm-plex-sans text-sm"
                />
              </div>
              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-1 ibm-plex-sans">
                  Height (px)
                </label>
                <input
                  type="number"
                  value={height()}
                  onInput={(e) =>
                    setHeight(Number((e.target as HTMLInputElement).value))
                  }
                  class="w-full p-2 border border-slate-200 rounded-lg ibm-plex-sans text-sm"
                />
              </div>
              <div>
                <label class="block text-[10px] font-bold text-slate-500 mb-1 ibm-plex-sans">
                  Max KB
                </label>
                <input
                  type="number"
                  value={maxSize()}
                  onInput={(e) =>
                    setMaxSize(Number((e.target as HTMLInputElement).value))
                  }
                  class="w-full p-2 border border-slate-200 rounded-lg ibm-plex-sans text-sm"
                />
              </div>
            </div>
          </div>

          <div class="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-slate-100">
            <span class="text-xs font-bold text-slate-400 mb-2 uppercase ibm-plex-sans flex items-center justify-between w-full px-2">
              <span>Original Preview</span>
              {isManualMode() && (
                <span class="text-emerald-600 text-[10px] lowercase">
                  Drag mouse to crop
                </span>
              )}
            </span>

            <div
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{
                position: "relative",
                display: "inline-block",
                cursor: isManualMode() ? "crosshair" : "default",
                "user-select": "none",
              }}
            >
              <img
                ref={imgRef}
                src={originalImage()!}
                alt="Original File Preview"
                class="max-w-full h-auto max-h-40 object-contain block"
                crossorigin="anonymous"
                style={{
                  "pointer-events": isManualMode() ? "none" : "auto",
                }}
              />

              {isManualMode() &&
                manualCropBox() &&
                manualCropBox()!.width > 3 &&
                manualCropBox()!.height > 3 && (
                  <div
                    style={{
                      position: "absolute",
                      left: `${manualCropBox()!.x}px`,
                      top: `${manualCropBox()!.y}px`,
                      width: `${manualCropBox()!.width}px`,
                      height: `${manualCropBox()!.height}px`,
                      border: "2px dashed #059669",
                      "background-color": "rgba(5, 150, 105, 0.15)",
                      "pointer-events": "none",
                    }}
                  />
                )}
            </div>
          </div>
        </div>
      )}

      {error() && (
        <div class="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-600 text-sm">
          <AlertCircle class="w-4 h-4 shrink-0" />
          <span class="ibm-plex-sans">{error()}</span>
        </div>
      )}

      {originalImage() && (
        <ActionButton
          onClick={handleResize}
          variant="emerald"
          size="lg"
          icon={
            isProcessing() ? (
              <Loader2 class="w-5 h-5 animate-spin" />
            ) : (
              <ImageIcon class="w-5 h-5" />
            )
          }
          class="w-full"
        >
          <span class="ibm-plex-sans">
            {isProcessing() ? "Processing..." : "Resize Image or Signature"}
          </span>
        </ActionButton>
      )}

      {resizedImage() && (
        <div class="mt-8 p-6 bg-slate-50 rounded-xl border border-slate-100 text-center">
          <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 ibm-plex-sans">
            Resized Output
          </p>
          <div class="flex flex-col items-center gap-4">
            <img
              src={resizedImage()!}
              alt="Resized File Output"
              class="max-w-full h-auto border border-slate-200 bg-white p-1 rounded max-h-48 object-contain"
            />
            <p class="text-sm text-emerald-600 font-bold ibm-plex-sans">
              File Size: {fileSize().toFixed(2)} KB
            </p>
            <a href={resizedImage()!} download="resized-output.jpg">
              <ActionButton
                variant="outline"
                size="md"
                icon={<Download class="w-4 h-4" />}
                class="mt-2"
              >
                <span class="ibm-plex-sans">Download</span>
              </ActionButton>
            </a>
          </div>
        </div>
      )}

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
}
