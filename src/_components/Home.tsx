import { Image, Eraser } from "@lucide/solid";

export default function Home() {
  return (
    <div class="py-12 px-4 ibm-plex-sans">
      <div class="max-w-4xl mx-auto space-y-12">
        <header class="text-center space-y-4 py-8">
          <h1 class="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            Instant<span class="text-emerald-600">300</span>
          </h1>
          <p class="text-lg text-slate-600 max-w-xl mx-auto leading-relaxed">
            The ultimate toolkit for job applications. All processing happens
            locally in your browser — your images never leave your device.
          </p>
        </header>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <a
            href="/resizer"
            class="group bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer"
          >
            <div class="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center mb-4 group-hover:bg-emerald-200 transition-colors">
              <Image class="w-6 h-6 text-emerald-600" />
            </div>
            <h2 class="text-xl font-bold text-slate-800 mb-2">
              Photo & Signature Resizer
            </h2>
            <p class="text-sm text-slate-500 leading-relaxed mb-4">
              Resize photos to 300×300px and signatures to 300×80px with exact
              file size limits for government job applications.
            </p>
            <span class="text-sm font-semibold text-emerald-600 group-hover:text-emerald-700 transition-colors">
              Open Tool →
            </span>
          </a>

          <a
            href="/bg-remover"
            class="group bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer"
          >
            <div class="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center mb-4 group-hover:bg-emerald-200 transition-colors">
              <Eraser class="w-6 h-6 text-emerald-600" />
            </div>
            <h2 class="text-xl font-bold text-slate-800 mb-2">
              AI Background Remover
            </h2>
            <p class="text-sm text-slate-500 leading-relaxed mb-4">
              Remove backgrounds using BiRefNet AI running locally. Handles
              hair, complex edges, and non-white backgrounds perfectly.
            </p>
            <span class="text-sm font-semibold text-emerald-600 group-hover:text-emerald-700 transition-colors">
              Open Tool →
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
