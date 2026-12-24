export default function Navbar() {
  return (
    <nav class="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div class="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <a
          href="/"
          class="text-xl font-bold text-slate-800 tracking-tight hover:text-emerald-600 transition-colors"
        >
          Instant<span class="text-emerald-600">300</span>
        </a>

        <div class="flex gap-6 text-sm font-medium text-slate-600">
          <a
            href="/resizer"
            class="hover:text-emerald-600 transition-colors cursor-pointer"
          >
            Resizer
          </a>
          <a
            href="/bg-remover"
            class="hover:text-emerald-600 transition-colors cursor-pointer"
          >
            BG Remover
          </a>
          <a
            href="/privacy"
            class="hover:text-emerald-600 transition-colors cursor-pointer"
          >
            Privacy
          </a>
          <a
            href="/terms"
            class="hover:text-emerald-600 transition-colors cursor-pointer"
          >
            Terms
          </a>
        </div>
      </div>
    </nav>
  );
}
