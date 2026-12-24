import BgRemover from "./BgRemover";
import DescriptionBgRemover from "./DescriptionBgRemover";

export default function BgRemoverPage() {
  return (
    <div class="py-12 px-4">
      <div class="max-w-4xl mx-auto space-y-8">
        <header class="text-center space-y-3 py-6">
          <h1 class="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            AI Background Remover
          </h1>
          <p class="text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            Remove backgrounds instantly using BiRefNet AI running locally in
            your browser. Perfect for creating clean passport photos and
            signature cutouts.
          </p>
        </header>

        <div class="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100">
          <BgRemover />
        </div>

        <DescriptionBgRemover />
      </div>
    </div>
  );
}
