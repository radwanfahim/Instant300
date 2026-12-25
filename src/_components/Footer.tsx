import { ShieldCheck, Code2, ExternalLink } from "@lucide/solid";

const PORTFOLIO_NAME = "Radwan Fahim";
const PORTFOLIO_URL = "https://radwan-fahim.netlify.app/";
const GITHUB_URL = "https://github.com/radwanfahim/Instant300";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer class="bg-white border-t border-slate-200 mt-20 ibm-plex-sans">
      <div class="max-w-4xl mx-auto px-4 py-12">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div class="space-y-4">
            <h3 class="text-xl font-bold text-slate-800 tracking-tight">
              Instant<span class="text-emerald-600">300</span>
            </h3>
            <p class="text-sm text-slate-500 leading-relaxed max-w-xs">
              The ultimate toolkit for job applications. Resize photos, optimize
              signatures, and remove backgrounds instantly.
            </p>
            <div class="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 w-fit px-3 py-1 rounded-full border border-emerald-100">
              <ShieldCheck class="w-3.5 h-3.5" />
              <span>100% Private & Local</span>
            </div>
          </div>

          <div>
            <h4 class="font-bold text-slate-800 mb-4">Tools</h4>
            <ul class="space-y-2 text-sm text-slate-600">
              <li>
                <a
                  href="/bg-remover"
                  class="hover:text-emerald-600 transition-colors"
                >
                  AI Background Remover
                </a>
              </li>
              <li>
                <a
                  href="/resizer#photo"
                  class="hover:text-emerald-600 transition-colors"
                >
                  Photo Resizer
                </a>
              </li>
              <li>
                <a
                  href="/resizer#signature"
                  class="hover:text-emerald-600 transition-colors"
                >
                  Signature Resizer
                </a>
              </li>
              <li>
                <a
                  href="/resizer"
                  class="hover:text-emerald-600 transition-colors"
                >
                  Image Compressor
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 class="font-bold text-slate-800 mb-4">Support</h4>
            <ul class="space-y-2 text-sm text-slate-600">
              <li>
                <a
                  href="/privacy"
                  class="hover:text-emerald-600 transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/terms"
                  class="hover:text-emerald-600 transition-colors"
                >
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div class="pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400">
          <p>&copy; {currentYear} Instant300. All rights reserved.</p>
          <div class="flex flex-wrap items-center justify-center gap-4">
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              class="group hover:text-emerald-600 transition-colors flex items-center gap-1 font-medium"
            >
              Created by{" "}
              <span class="text-slate-600 group-hover:text-emerald-600 transition-colors">
                {PORTFOLIO_NAME}
              </span>
              <ExternalLink class="w-3 h-3" />
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-slate-600 transition-colors flex items-center gap-1"
            >
              <Code2 class="w-4 h-4" /> GitHub
            </a>
            <span>Made with ❤️ for Job Seekers</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
