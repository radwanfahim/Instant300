export default function PrivacyPolicy() {
  return (
    <div class="max-w-3xl mx-auto px-4 py-12 ibm-plex-sans">
      <header class="text-center space-y-4 mb-10">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          100% Client-Side
        </span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Privacy Policy
        </h1>
        <p class="text-sm text-slate-500">Last updated: December 25, 2026</p>
      </header>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div class="bg-emerald-50/70 border border-emerald-100 rounded-xl p-4 text-center">
          <p class="text-sm font-bold text-emerald-900">Zero Uploads</p>
          <p class="text-xs text-emerald-700 mt-1">
            Images never leave your device
          </p>
        </div>
        <div class="bg-emerald-50/70 border border-emerald-100 rounded-xl p-4 text-center">
          <p class="text-sm font-bold text-emerald-900">No Tracking</p>
          <p class="text-xs text-emerald-700 mt-1">No cookies or analytics</p>
        </div>
        <div class="bg-emerald-50/70 border border-emerald-100 rounded-xl p-4 text-center">
          <p class="text-sm font-bold text-emerald-900">Offline AI</p>
          <p class="text-xs text-emerald-700 mt-1">
            Runs locally via WebGPU/WASM
          </p>
        </div>
      </div>

      <div class="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-100">
        <section class="p-6 sm:p-8 flex gap-4">
          <span class="shrink-0 w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center mt-0.5">
            1
          </span>
          <div class="space-y-2">
            <h2 class="text-lg font-bold text-slate-800">No Data Collection</h2>
            <p class="text-slate-600 leading-relaxed text-sm sm:text-base">
              Instant300 is a fully client-side application. We do not collect,
              store, process, or transmit any of your images, personal
              information, or usage data to our servers or any third-party
              services. All image processing happens locally in your web browser
              using WebAssembly and WebGPU.
            </p>
          </div>
        </section>

        <section class="p-6 sm:p-8 flex gap-4">
          <span class="shrink-0 w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center mt-0.5">
            2
          </span>
          <div class="space-y-2">
            <h2 class="text-lg font-bold text-slate-800">Local Processing</h2>
            <p class="text-slate-600 leading-relaxed text-sm sm:text-base">
              When you use our Photo Resizer, Signature Resizer, or AI
              Background Remover, your files never leave your device. The AI
              model used for background removal is downloaded once to your
              browser's cache and runs entirely offline after the initial
              download. No API calls are made with your image data.
            </p>
          </div>
        </section>

        <section class="p-6 sm:p-8 flex gap-4">
          <span class="shrink-0 w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center mt-0.5">
            3
          </span>
          <div class="space-y-2">
            <h2 class="text-lg font-bold text-slate-800">Browser Cache</h2>
            <p class="text-slate-600 leading-relaxed text-sm sm:text-base">
              The only data stored on your device is the AI model file
              (approximately 50–100 MB) in your browser's cache storage. This is
              standard browser behavior and can be cleared at any time through
              your browser settings. We have no access to this cache.
            </p>
          </div>
        </section>

        <section class="p-6 sm:p-8 flex gap-4">
          <span class="shrink-0 w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center mt-0.5">
            4
          </span>
          <div class="space-y-2">
            <h2 class="text-lg font-bold text-slate-800">
              Third-Party Services
            </h2>
            <p class="text-slate-600 leading-relaxed text-sm sm:text-base">
              We use Hugging Face's CDN solely to host the open-source BiRefNet
              model file. This is equivalent to downloading a static asset from
              any content delivery network. Hugging Face does not receive, view,
              or process your images.
            </p>
          </div>
        </section>

        <section class="p-6 sm:p-8 flex gap-4">
          <span class="shrink-0 w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center mt-0.5">
            5
          </span>
          <div class="space-y-2">
            <h2 class="text-lg font-bold text-slate-800">
              Cookies &amp; Tracking
            </h2>
            <p class="text-slate-600 leading-relaxed text-sm sm:text-base">
              Instant300 does not use cookies, analytics, tracking pixels, or
              any form of user surveillance. Your browsing session is completely
              anonymous.
            </p>
          </div>
        </section>

        <section class="p-6 sm:p-8 flex gap-4">
          <span class="shrink-0 w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center mt-0.5">
            6
          </span>
          <div class="space-y-2">
            <h2 class="text-lg font-bold text-slate-800">Children's Privacy</h2>
            <p class="text-slate-600 leading-relaxed text-sm sm:text-base">
              Our service does not address anyone under the age of 13. Since we
              collect no data whatsoever, there is no risk of inadvertently
              collecting children's information.
            </p>
          </div>
        </section>

        <section class="p-6 sm:p-8 flex gap-4">
          <span class="shrink-0 w-7 h-7 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center mt-0.5">
            7
          </span>
          <div class="space-y-2">
            <h2 class="text-lg font-bold text-slate-800">
              Changes to This Policy
            </h2>
            <p class="text-slate-600 leading-relaxed text-sm sm:text-base">
              We may update this Privacy Policy from time to time. Any changes
              will be posted on this page with an updated revision date.
              Continued use of Instant300 constitutes acceptance of any
              modifications.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
