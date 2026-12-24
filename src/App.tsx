import "./App.css";

import ImageResizer from "./_components/ImageResizer";
import DescriptionImageResizer from "./_components/DescriptionImageResizer";
import BgRemover from "./_components/BgRemover";
import DescriptionBgRemover from "./_components/DescriptionBgRemover";

function App() {
  return (
    <div class="min-h-screen bg-slate-50 py-10 px-4">
      <div class="max-w-4xl mx-auto space-y-12">
        <div class="text-center">
          <h1 class="text-3xl font-bold text-slate-800 mb-2">Instant300</h1>
          <p class="text-slate-600">
            The ultimate toolkit for job applications.
          </p>
        </div>

        <section>
          <div>
            <h2 class="text-2xl font-bold text-slate-800 mb-6 border-b pb-2">
              Photo & Signature Resizer
            </h2>
            <ImageResizer />
          </div>

          <div class="mt-5">
            <h2 class="text-2xl font-bold text-slate-800 mb-6 border-b pb-2">
              AI Background Remover
            </h2>
            <BgRemover />
          </div>
          <DescriptionImageResizer />
          <DescriptionBgRemover />
        </section>
      </div>
    </div>
  );
}

export default App;
