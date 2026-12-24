import "./App.css";

import ImageResizer from "./_components/ImageResizer";
import DescriptionImageResizer from "./_components/DescriptionImageResizer";

function App() {
  return (
    <div class="min-h-screen bg-slate-50 py-10 px-4">
      <div class="max-w-4xl mx-auto">
        <h1 class="text-2xl font-bold text-slate-800 mb-6 text-center">
          Photo & Signature Resizer
        </h1>
        <ImageResizer />
        <DescriptionImageResizer />
      </div>
    </div>
  );
}

export default App;
