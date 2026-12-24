import ImageResizer from "./ImageResizer";
import DescriptionImageResizer from "./DescriptionImageResizer";

export default function ResizerPage() {
  return (
    <div class="py-12 px-4">
      <div class="max-w-4xl mx-auto space-y-8">
        <header class="text-center space-y-3 py-6">
          <h1 class="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Photo & Signature Resizer
          </h1>
          <p class="text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            Resize your photos and signatures to exact dimensions required by
            job portals like Teletalk. Works entirely in your browser — no
            uploads, 100% private.
          </p>
        </header>

        <div class="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-100">
          <ImageResizer />
        </div>

        <DescriptionImageResizer />
      </div>
    </div>
  );
}
