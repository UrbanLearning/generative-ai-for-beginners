import { FileText, Scale } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="main-content animate-fade-in" data-testid="terms-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-carib-sea to-carib-sunset flex items-center justify-center">
            <Scale className="w-8 h-8 text-white" />
          </div>
          <h1 className="font-syne text-4xl font-bold text-white mb-4">Terms of Service</h1>
          <p className="text-slate-400">Last updated: January 5, 2026</p>
        </div>

        <div className="glass-card p-8 space-y-8">
          {/* Agreement */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">1. Agreement to Terms</h2>
            <p className="text-slate-300 leading-relaxed">
              By accessing or using CaribZone Radio ("the Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our Service.
            </p>
          </section>

          {/* Use of Service */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">2. Use of Service</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              You agree to use the Service only for lawful purposes and in accordance with these Terms. You agree not to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-300 ml-4">
              <li>Use the Service in any way that violates applicable laws</li>
              <li>Post or transmit harmful, offensive, or inappropriate content in chat</li>
              <li>Attempt to interfere with the proper working of the Service</li>
              <li>Impersonate any person or entity</li>
              <li>Use the Service for commercial purposes without permission</li>
            </ul>
          </section>

          {/* Chat Guidelines */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">3. Chat Community Guidelines</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              When using our live chat feature, you agree to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-300 ml-4">
              <li>Be respectful to other users</li>
              <li>Not post spam, advertisements, or promotional content</li>
              <li>Not share personal information of others</li>
              <li>Not use hate speech or discriminatory language</li>
              <li>Not post illegal or harmful content</li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              We reserve the right to remove any content and ban users who violate these guidelines.
            </p>
          </section>

          {/* Intellectual Property */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">4. Intellectual Property</h2>
            <p className="text-slate-300 leading-relaxed">
              The Service and its original content, features, and functionality are owned by CaribZone Radio and are protected by international copyright, trademark, and other intellectual property laws. The music streamed through our Service is licensed and all rights belong to the respective copyright holders.
            </p>
          </section>

          {/* Disclaimer */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">5. Disclaimer</h2>
            <p className="text-slate-300 leading-relaxed">
              The Service is provided "as is" without warranties of any kind. We do not guarantee uninterrupted or error-free operation. We are not responsible for any content posted by users in the chat feature or content from third-party news sources.
            </p>
          </section>

          {/* Limitation of Liability */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">6. Limitation of Liability</h2>
            <p className="text-slate-300 leading-relaxed">
              To the maximum extent permitted by law, CaribZone Radio shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Service.
            </p>
          </section>

          {/* Changes */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">7. Changes to Terms</h2>
            <p className="text-slate-300 leading-relaxed">
              We reserve the right to modify these Terms at any time. We will provide notice of significant changes by posting the new Terms on this page. Your continued use of the Service after changes constitutes acceptance of the new Terms.
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">8. Contact Us</h2>
            <p className="text-slate-300 leading-relaxed">
              If you have questions about these Terms, please contact us:
            </p>
            <div className="mt-4 p-4 bg-slate-950/50 rounded-lg">
              <p className="text-white font-semibold">CaribZone Radio</p>
              <p className="text-slate-400">Email: legal@caribzone.com</p>
              <p className="text-slate-400">Phone: (917) 417-7952</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
