import { Link } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import { Shield } from "lucide-react";

const Section = ({ title, children }) => (
  <section className="mb-10">
    <h2 className="text-xl font-bold text-gray-900 mb-3 pb-2 border-b border-gray-100">
      {title}
    </h2>
    <div className="text-gray-600 leading-relaxed space-y-3">{children}</div>
  </section>
);

export default function PrivacyPolicy() {
  return (
    <>
      <Navbar minimal />
      <main className="min-h-screen bg-gray-50 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-violet-100 rounded-2xl mb-4">
              <Shield className="w-8 h-8 text-violet-600" />
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 mb-3">
              Privacy Policy
            </h1>
            <p className="text-gray-500 text-sm">
              Last updated: <strong>March 12, 2026</strong>
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
            <p className="text-gray-600 mb-8 leading-relaxed">
              SkillSage AI (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or
              &ldquo;us&rdquo;) is committed to protecting your privacy. This
              Privacy Policy explains how we collect, use, disclose, and
              safeguard your information when you use our platform.
            </p>

            <Section title="1. Information We Collect">
              <p>
                <strong>Account Information:</strong> When you register, we
                collect your name, email address, institution details, and role
                (student, faculty, recruiter, etc.).
              </p>
              <p>
                <strong>Profile Data:</strong> Academic records, skills,
                projects, internships, certifications, and career preferences
                you voluntarily provide.
              </p>
              <p>
                <strong>Usage Data:</strong> Pages visited, features used,
                session duration, and interactions with AI tools.
              </p>
              <p>
                <strong>Communications:</strong> Messages sent to our AI
                assistant, resume uploads, and support inquiries.
              </p>
              <p>
                <strong>Technical Data:</strong> IP address, browser type,
                device identifiers, and cookies as described in our Cookie
                Policy.
              </p>
            </Section>

            <Section title="2. How We Use Your Information">
              <ul className="list-disc list-inside space-y-2">
                <li>To provide and maintain the SkillSage AI platform</li>
                <li>
                  To personalise your academic and career guidance experience
                </li>
                <li>
                  To generate AI-powered recommendations, readiness scores, and
                  resume analysis
                </li>
                <li>
                  To connect students with placement opportunities and
                  recruiters (with your consent)
                </li>
                <li>
                  To send transactional emails (e.g. password reset, account
                  notifications)
                </li>
                <li>To improve our AI models and platform features</li>
                <li>To comply with legal obligations</li>
              </ul>
            </Section>

            <Section title="3. Sharing of Information">
              <p>We do not sell your personal data. We may share it with:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>
                  <strong>Your institution:</strong> Administrators of your
                  enrolled institution can view aggregated analytics and student
                  profiles as permitted by your institution agreement.
                </li>
                <li>
                  <strong>Recruiters:</strong> Only profile data you explicitly
                  mark as visible to recruiters will be shared.
                </li>
                <li>
                  <strong>Service providers:</strong> Trusted third-party
                  providers (e.g. cloud hosting, AI APIs, analytics) under
                  strict data processing agreements.
                </li>
                <li>
                  <strong>Legal authorities:</strong> Where required by law or
                  to protect our rights.
                </li>
              </ul>
            </Section>

            <Section title="4. Data Retention">
              <p>
                We retain your data for as long as your account is active or as
                needed to provide services. AI chat sessions are automatically
                deleted after 4 hours. You may request deletion of your account
                and associated data at any time by contacting{" "}
                <a
                  href="mailto:privacy@skillsage.ai"
                  className="text-violet-600 hover:underline"
                >
                  privacy@skillsage.ai
                </a>
                .
              </p>
            </Section>

            <Section title="5. Security">
              <p>
                We implement industry-standard security measures including
                encrypted transmission (TLS), hashed passwords (bcrypt),
                role-based access control, and regular security audits. No
                method of transmission over the internet is 100% secure;
                however, we strive to use commercially acceptable means to
                protect your information.
              </p>
            </Section>

            <Section title="6. Your Rights">
              <p>Depending on your jurisdiction, you may have the right to:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Access the personal data we hold about you</li>
                <li>Correct inaccurate or incomplete data</li>
                <li>Request erasure of your data</li>
                <li>Restrict or object to processing</li>
                <li>Data portability</li>
              </ul>
              <p>
                To exercise these rights, contact us at{" "}
                <a
                  href="mailto:privacy@skillsage.ai"
                  className="text-violet-600 hover:underline"
                >
                  privacy@skillsage.ai
                </a>
                .
              </p>
            </Section>

            <Section title="7. Third-Party Services">
              <p>
                Our platform uses Azure OpenAI, Azure Communication Services,
                and other Azure cloud services. Their use is governed by{" "}
                <a
                  href="https://privacy.microsoft.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-violet-600 hover:underline"
                >
                  Microsoft&rsquo;s Privacy Statement
                </a>
                .
              </p>
            </Section>

            <Section title="8. Changes to This Policy">
              <p>
                We may update this Privacy Policy from time to time. We will
                notify you of significant changes by posting the new policy on
                this page and updating the &ldquo;Last updated&rdquo; date.
                Continued use of the platform after changes constitutes
                acceptance of the revised policy.
              </p>
            </Section>

            <Section title="9. Contact Us">
              <p>
                For privacy-related questions, contact us at{" "}
                <a
                  href="mailto:privacy@skillsage.ai"
                  className="text-violet-600 hover:underline"
                >
                  privacy@skillsage.ai
                </a>{" "}
                or write to: SkillSage AI, San Francisco, CA.
              </p>
            </Section>
          </div>

          <div className="mt-8 flex flex-wrap gap-4 justify-center text-sm text-gray-500">
            <Link
              to="/terms"
              className="hover:text-violet-600 transition-colors"
            >
              Terms of Service
            </Link>
            <span>·</span>
            <Link
              to="/cookies"
              className="hover:text-violet-600 transition-colors"
            >
              Cookie Policy
            </Link>
            <span>·</span>
            <Link to="/" className="hover:text-violet-600 transition-colors">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
