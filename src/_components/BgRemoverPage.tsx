import BgRemover from "./BgRemover";
import DescriptionBgRemover from "./DescriptionBgRemover";

export default function BgRemoverPage() {
  return (
    <div class="py-12 px-4 ibm-plex-sans">
      <div class="max-w-4xl mx-auto space-y-8">
        <header class="text-center space-y-5 pt-4 pb-2">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            BiRefNet AI • Runs Offline in Browser
          </span>

          <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            AI Background <span class="text-emerald-600">Remover</span>
          </h1>

          <p class="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Remove backgrounds instantly using BiRefNet AI running locally on
            your device. Perfect for clean passport photos and sharp signature
            cutouts — no uploads, 100% private.
          </p>

          <div class="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs font-medium text-slate-600">
            <span class="px-3 py-1 rounded-lg bg-white border border-slate-200/80 shadow-xs">
              WebGPU / WASM Accelerated
            </span>
            <span class="px-3 py-1 rounded-lg bg-white border border-slate-200/80 shadow-xs">
              Transparent PNG Output
            </span>
            <span class="px-3 py-1 rounded-lg bg-white border border-slate-200/80 shadow-xs">
              Zero Server Uploads
            </span>
          </div>
        </header>

        <div class="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100">
          <BgRemover />
        </div>

        <DescriptionBgRemover />
      </div>
    </div>
  );
}
