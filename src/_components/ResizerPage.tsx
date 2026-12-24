import ImageResizer from "./ImageResizer";
import DescriptionImageResizer from "./DescriptionImageResizer";

export default function ResizerPage() {
  return (
    <div class="py-12 px-4 ibm-plex-sans">
      <div class="max-w-4xl mx-auto space-y-8">
        <header class="text-center space-y-5 pt-4 pb-2">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            100% Client-Side • Zero Uploads
          </span>

          <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            Photo &amp; Signature <span class="text-emerald-600">Resizer</span>
          </h1>

          <p class="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Resize photos and signatures to exact dimensions required by job
            portals like Teletalk. Everything processes locally in your browser
            — fast, free, and completely private.
          </p>

          <div class="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs font-medium text-slate-600">
            <span class="px-3 py-1 rounded-lg bg-white border border-slate-200/80 shadow-xs">
              Photo: 300×300 px
            </span>
            <span class="px-3 py-1 rounded-lg bg-white border border-slate-200/80 shadow-xs">
              Signature: 300×80 px
            </span>
            <span class="px-3 py-1 rounded-lg bg-white border border-slate-200/80 shadow-xs">
              Exact KB Compression
            </span>
          </div>
        </header>

        <div class="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100">
          <ImageResizer />
        </div>

        <DescriptionImageResizer />
      </div>
    </div>
  );
}
