import { Shield, Lock, Database, Mail, Globe, FileText } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="main-content animate-fade-in" data-testid="privacy-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-carib-sea to-carib-sunset flex items-center justify-center">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="font-syne text-4xl font-bold text-white mb-4">Privacy Policy</h1>
          <p className="text-slate-400">Last updated: January 5, 2026</p>
        </div>

        <div className="glass-card p-8 space-y-8">
          {/* Introduction */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-carib-sea" />
              Introduction
            </h2>
            <p className="text-slate-300 leading-relaxed">
              CaribZone Radio ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application and website (collectively, the "Service").
            </p>
          </section>

          {/* Information We Collect */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Database className="w-5 h-5 text-carib-sea" />
              Information We Collect
            </h2>
            <div className="space-y-4 text-slate-300">
              <div>
                <h3 className="font-semibold text-white mb-2">Information You Provide</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Chat username (for live chat feature)</li>
                  <li>Chat messages you send</li>
                  <li>Contact information when you reach out to us</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-2">Automatically Collected Information</h3>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Device type and operating system</li>
                  <li>Usage data (pages visited, features used)</li>
                  <li>IP address and general location</li>
                  <li>Browser type</li>
                </ul>
              </div>
            </div>
          </section>

          {/* How We Use Information */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5 text-carib-sea" />
              How We Use Your Information
            </h2>
            <ul className="list-disc list-inside space-y-2 text-slate-300 ml-4">
              <li>To provide and maintain our Service</li>
              <li>To enable the live chat feature</li>
              <li>To improve our Service and user experience</li>
              <li>To communicate with you about updates or support</li>
              <li>To monitor usage and detect technical issues</li>
              <li>To comply with legal obligations</li>
            </ul>
          </section>

          {/* Data Security */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5 text-carib-sea" />
              Data Security
            </h2>
            <p className="text-slate-300 leading-relaxed">
              We implement appropriate technical and organizational security measures to protect your personal information. However, no method of transmission over the Internet or electronic storage is 100% secure, and we cannot guarantee absolute security.
            </p>
          </section>

          {/* Third-Party Services */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">Third-Party Services</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              Our Service may contain links to third-party websites and services, including:
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-300 ml-4">
              <li>Social media platforms (for sharing)</li>
              <li>News sources (for Caribbean news aggregation)</li>
              <li>Partner radio stations</li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              We are not responsible for the privacy practices of these third parties.
            </p>
          </section>

          {/* Children's Privacy */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">Children's Privacy</h2>
            <p className="text-slate-300 leading-relaxed">
              Our Service is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If you are a parent or guardian and believe your child has provided us with personal information, please contact us.
            </p>
          </section>

          {/* Your Rights */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">Your Rights</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              Depending on your location, you may have the following rights:
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-300 ml-4">
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Object to processing of your data</li>
              <li>Data portability</li>
            </ul>
          </section>

          {/* Changes to Policy */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4">Changes to This Policy</h2>
            <p className="text-slate-300 leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="font-syne text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-carib-sea" />
              Contact Us
            </h2>
            <p className="text-slate-300 leading-relaxed">
              If you have questions about this Privacy Policy, please contact us:
            </p>
            <div className="mt-4 p-4 bg-slate-950/50 rounded-lg">
              <p className="text-white font-semibold">CaribZone Radio</p>
              <p className="text-slate-400">Email: privacy@caribzone.com</p>
              <p className="text-slate-400">Phone: (917) 417-7952</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
