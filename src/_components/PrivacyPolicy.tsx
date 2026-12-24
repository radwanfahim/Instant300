export default function PrivacyPolicy() {
  return (
    <div class="max-w-3xl mx-auto px-4 py-12 prose prose-slate prose-headings:text-slate-800 prose-a:text-emerald-600">
      <h1>Privacy Policy</h1>
      <p class="text-sm text-slate-500">Last updated: December 25, 2026</p>

      <section>
        <h2>1. No Data Collection</h2>
        <p>
          Instant300 is a fully client-side application. We do not collect,
          store, process, or transmit any of your images, personal information,
          or usage data to our servers or any third-party services. All image
          processing happens locally in your web browser using WebAssembly and
          WebGPU.
        </p>
      </section>

      <section>
        <h2>2. Local Processing</h2>
        <p>
          When you use our Photo Resizer, Signature Resizer, or AI Background
          Remover, your files never leave your device. The AI model used for
          background removal is downloaded once to your browser's cache and runs
          entirely offline after the initial download. No API calls are made
          with your image data.
        </p>
      </section>

      <section>
        <h2>3. Browser Cache</h2>
        <p>
          The only data stored on your device is the AI model file
          (approximately 50–100 MB) in your browser's cache storage. This is
          standard browser behavior and can be cleared at any time through your
          browser settings. We have no access to this cache.
        </p>
      </section>

      <section>
        <h2>4. Third-Party Services</h2>
        <p>
          We use Hugging Face's CDN solely to host the open-source BiRefNet
          model file. This is equivalent to downloading a static asset from any
          content delivery network. Hugging Face does not receive, view, or
          process your images.
        </p>
      </section>

      <section>
        <h2>5. Cookies & Tracking</h2>
        <p>
          Instant300 does not use cookies, analytics, tracking pixels, or any
          form of user surveillance. Your browsing session is completely
          anonymous.
        </p>
      </section>

      <section>
        <h2>6. Children's Privacy</h2>
        <p>
          Our service does not address anyone under the age of 13. Since we
          collect no data whatsoever, there is no risk of inadvertently
          collecting children's information.
        </p>
      </section>

      <section>
        <h2>7. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy from time to time. Any changes will
          be posted on this page with an updated revision date. Continued use of
          Instant300 constitutes acceptance of any modifications.
        </p>
      </section>

      <section>
        <h2>8. Contact Us</h2>
        <p>
          If you have questions about this Privacy Policy, please contact us
          at:{" "}
        </p>
      </section>
    </div>
  );
}
