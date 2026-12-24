export default function DescriptionImageResizer() {
  return (
    <div class="mt-10 prose prose-slate max-w-none text-sm text-slate-600 leading-relaxed space-y-6">
      <div class="pt-8 border-t border-slate-200 ibm-plex-sans space-y-4">
        <h2 class="text-lg font-bold text-slate-800 mb-2">
          About Photo & Signature Resizer Tool
        </h2>
        <p>
          When applying for government, private, or bank jobs online,
          maintaining the specific photo and signature sizes is mandatory.
          Usually, photos require 300 × 300 pixels (max 100 KB) and signatures
          require 300 × 80 pixels (max 60 KB). Applications through portals like
          Teletalk can be rejected if the correct dimensions and file sizes are
          not met. Using our free tool, you can easily change the dimensions and
          compress the file size of your images according to the required
          limits, making your application process seamless.
        </p>
        <p>
          This tool works entirely in your browser (Client-side). Therefore,
          your personal photos or signature images are never uploaded to any
          external server, ensuring your data is 100% safe and private. Simply
          select your file, use the quick presets or input your custom size, and
          instantly download the resized image.
        </p>

        <h3 class="text-base font-bold text-slate-800">
          How to Resize Your Photo or Signature
        </h3>
        <ol class="list-decimal pl-5 space-y-1">
          <li>
            Click the upload area above to select your photo or signature file.
          </li>
          <li>
            Click on the quick preset buttons: "Passport Photo (300×300)" or
            "Signature (300×80)" for instant setup.
          </li>
          <li>
            Alternatively, you can manually enter the width, height, and maximum
            file size (in KB) mentioned in the job circular.
          </li>
          <li>
            For signatures, you can keep the "Auto-crop signature" feature
            checked, or click "Manual Crop" to drag your mouse directly over the
            preview image and select the exact area you want to crop.
          </li>
          <li>Click the resize button to process the image.</li>
          <li>
            Check the final output in the preview, then click the download
            button to save it.
          </li>
        </ol>

        <h3 class="text-base font-bold text-slate-800">
          Common Photo & Signature Requirements
        </h3>
        <p>
          Most government job applications in Bangladesh ask for the following
          sizes. However, requirements can differ from one circular to another,
          so always read the official notice carefully before applying.
        </p>
        <div class="overflow-x-auto">
          <table class="min-w-full text-left text-sm border border-slate-200 mt-4">
            <thead class="bg-slate-50 text-slate-800">
              <tr>
                <th class="px-3 py-2 border-b border-slate-200">Item</th>
                <th class="px-3 py-2 border-b border-slate-200">
                  Dimensions (pixels)
                </th>
                <th class="px-3 py-2 border-b border-slate-200">
                  Max file size
                </th>
                <th class="px-3 py-2 border-b border-slate-200">Format</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="px-3 py-2 border-b border-slate-100">
                  Passport Photo
                </td>
                <td class="px-3 py-2 border-b border-slate-100">300 × 300</td>
                <td class="px-3 py-2 border-b border-slate-100">100 KB</td>
                <td class="px-3 py-2 border-b border-slate-100">JPG / JPEG</td>
              </tr>
              <tr>
                <td class="px-3 py-2">Signature</td>
                <td class="px-3 py-2">300 × 80</td>
                <td class="px-3 py-2">60 KB</td>
                <td class="px-3 py-2">JPG / JPEG</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 class="text-base font-bold text-slate-800 mt-6">
          Tips for a Clean, Accepted Application Image
        </h3>
        <ul class="list-disc pl-5 space-y-1">
          <li>
            <strong>For Photos:</strong> Wear formal attire and use a plain,
            light-colored background (usually white or light blue). Do not
            upload selfies.
          </li>
          <li>
            <strong>For Signatures:</strong> Sign clearly on a plain white sheet
            of paper using a black or dark blue pen.
          </li>
          <li>
            Use the same signature you plan to use at the exam hall and on your
            certificates, to avoid mismatches later.
          </li>
          <li>
            Do not over-compress just to hit the file size limit. Check the
            preview to make sure the face or signature is still clear before
            downloading.
          </li>
          <li>
            Prepare your photo and signature in advance instead of waiting for
            the last day, when portals are usually slow and overloaded.
          </li>
        </ul>
      </div>
    </div>
  );
}
