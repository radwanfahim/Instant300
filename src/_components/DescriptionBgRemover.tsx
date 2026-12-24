export default function DescriptionBgRemover() {
  return (
    <div class="mt-8 prose prose-slate max-w-none text-sm text-slate-600 leading-relaxed space-y-4 ibm-plex-sans">
      <h3 class="text-lg font-bold text-slate-800">
        Why use our AI Background Remover?
      </h3>
      <p>
        Many job applications require a plain white or light-colored background.
        Instead of trying to find a perfect wall or using expensive photo
        editing software, our tool uses advanced AI (BiRefNet) to automatically
        detect you and remove the background instantly.
      </p>

      <h3 class="text-lg font-bold text-slate-800 mt-6">How it works</h3>
      <ul class="list-disc pl-5 space-y-2">
        <li>
          <strong>100% Private:</strong> The AI model runs directly in your
          browser. Your photo is <strong>never</strong> uploaded to any server.
        </li>
        <li>
          <strong>Smart Detection:</strong> It recognizes human shapes, hair,
          and edges much better than simple color-based tools.
        </li>
        <li>
          <strong>High Quality:</strong> Downloads a transparent PNG that you
          can place on any colored background required by the job portal.
        </li>
      </ul>

      <div class="bg-emerald-50 border border-emerald-100 rounded-lg p-4 mt-4">
        <p class="text-emerald-800 text-xs font-medium">
          💡 <strong>Pro Tip:</strong> After removing the background, you can
          use the "Photo Resizer" tool above to add a white background and
          resize it to 300x300px for your final application.
        </p>
      </div>
    </div>
  );
}
