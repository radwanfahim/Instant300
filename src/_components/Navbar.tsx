import { createSignal, For, Show } from "solid-js";

const NAV_LINKS = [
  { href: "/resizer", label: "Resizer" },
  { href: "/bg-remover", label: "BG Remover" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = createSignal(false);

  const linkClass =
    "hover:text-emerald-600 transition-colors cursor-pointer data-[active]:text-emerald-600 data-[active]:font-semibold";

  const mobileLinkClass =
    "block py-2 text-base font-medium text-slate-600 hover:text-emerald-600 transition-colors cursor-pointer data-[active]:text-emerald-600 data-[active]:font-semibold";

  const closeMenu = () => setIsOpen(false);

  return (
    <nav class="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 ibm-plex-sans">
      <div class="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <a
          href="/"
          class="text-xl font-bold text-slate-800 tracking-tight hover:text-emerald-600 transition-colors"
          onClick={closeMenu}
        >
          Instant<span class="text-emerald-600">300</span>
        </a>

        <div class="hidden sm:flex gap-6 text-sm font-medium text-slate-600">
          <For each={NAV_LINKS}>
            {(item) => (
              <a href={item.href} class={linkClass}>
                {item.label}
              </a>
            )}
          </For>
        </div>

        <button
          type="button"
          class="sm:hidden p-2 -mr-2 text-slate-600 hover:text-emerald-600 transition-colors rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen() ? "true" : "false"}
          onClick={() => {
            setIsOpen((prev) => !prev);
          }}
        >
          <Show
            when={isOpen()}
            fallback={
              <svg
                class="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            }
          >
            <svg
              class="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </Show>
        </button>
      </div>

      <Show when={isOpen()}>
        <div class="sm:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md px-4 py-3 space-y-1">
          <For each={NAV_LINKS}>
            {(item) => (
              <a href={item.href} class={mobileLinkClass} onClick={closeMenu}>
                {item.label}
              </a>
            )}
          </For>
        </div>
      </Show>
    </nav>
  );
}
