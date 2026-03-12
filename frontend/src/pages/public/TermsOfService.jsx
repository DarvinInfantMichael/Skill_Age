import { Link } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import { FileText } from "lucide-react";

const Section = ({ title, children }) => (
  <section className="mb-10">
    <h2 className="text-xl font-bold text-gray-900 mb-3 pb-2 border-b border-gray-100">
      {title}
    </h2>
    <div className="text-gray-600 leading-relaxed space-y-3">{children}</div>
  </section>
);

export default function TermsOfService() {
  return (
    <>
      <Navbar minimal />
      <main className="min-h-screen bg-gray-50 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 mb-3">
              Terms of Service
            </h1>
            <p className="text-gray-500 text-sm">
              Last updated: <strong>March 12, 2026</strong>
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
            <p className="text-gray-600 mb-8 leading-relaxed">
              These Terms of Service (&ldquo;Terms&rdquo;) govern your access to
              and use of SkillSage AI (&ldquo;the Platform&rdquo;). By creating
              an account or using the Platform, you agree to be bound by these
              Terms. If you do not agree, please do not use the Platform.
            </p>

            <Section title="1. Eligibility">
              <p>
                You must be at least 16 years of age to use SkillSage AI. By
                using the Platform, you represent that you meet this
                requirement. If you are registering on behalf of an institution,
                you represent that you have authority to bind that institution
                to these Terms.
              </p>
            </Section>

            <Section title="2. Account Responsibilities">
              <ul className="list-disc list-inside space-y-2">
                <li>
                  You are responsible for maintaining the confidentiality of
                  your account credentials.
                </li>
                <li>
                  You agree to provide accurate, current, and complete
                  information during registration.
                </li>
                <li>
                  You must notify us immediately of any unauthorised use of your
                  account.
                </li>
                <li>
                  You may not share your account with others or create multiple
                  accounts for deceptive purposes.
                </li>
              </ul>
            </Section>

            <Section title="3. Acceptable Use">
              <p>You agree not to:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>
                  Use the Platform for any unlawful purpose or in violation of
                  applicable laws
                </li>
                <li>Upload malicious code, viruses, or harmful content</li>
                <li>
                  Scrape, crawl, or extract data from the Platform without
                  written permission
                </li>
                <li>
                  Attempt to gain unauthorised access to any system or data
                </li>
                <li>
                  Impersonate any person or entity, or misrepresent your
                  affiliation
                </li>
                <li>
                  Use AI-generated content from the Platform to deceive
                  employers or institutions
                </li>
              </ul>
            </Section>

            <Section title="4. AI Services Disclaimer">
              <p>
                SkillSage AI uses artificial intelligence to provide career
                guidance, resume analysis, placement readiness scores, and
                recommendations. These are informational tools only and do not
                constitute professional career, legal, or academic advice. We do
                not guarantee specific outcomes such as job placement or
                admission results.
              </p>
              <p>
                AI-generated content may occasionally contain errors or
                inaccuracies. You should independently verify important
                information before making career decisions.
              </p>
            </Section>

            <Section title="5. Intellectual Property">
              <p>
                All content, trademarks, and technology on the Platform are
                owned by or licensed to SkillSage AI. You are granted a limited,
                non-exclusive, non-transferable license to use the Platform for
                its intended purpose.
              </p>
              <p>
                You retain ownership of the data and content you upload (e.g.
                resumes, projects). By uploading content, you grant us a limited
                license to process and display it within the Platform to provide
                our services.
              </p>
            </Section>

            <Section title="6. Termination">
              <p>
                We reserve the right to suspend or terminate your account at any
                time if you violate these Terms or if required by law. You may
                delete your account at any time from your account settings. Upon
                termination, your right to use the Platform ceases immediately.
              </p>
            </Section>

            <Section title="7. Limitation of Liability">
              <p>
                To the maximum extent permitted by law, SkillSage AI and its
                affiliates shall not be liable for any indirect, incidental,
                special, consequential, or punitive damages arising from your
                use of (or inability to use) the Platform, even if advised of
                the possibility of such damages.
              </p>
            </Section>

            <Section title="8. Indemnification">
              <p>
                You agree to indemnify and hold SkillSage AI harmless from any
                claims, damages, obligations, losses, liabilities, and expenses
                arising out of your use of the Platform or violation of these
                Terms.
              </p>
            </Section>

            <Section title="9. Governing Law">
              <p>
                These Terms are governed by the laws of the State of California,
                United States, without regard to its conflict of law provisions.
                Any disputes shall be resolved exclusively in the courts of San
                Francisco, California.
              </p>
            </Section>

            <Section title="10. Changes to These Terms">
              <p>
                We may modify these Terms at any time. Changes will be effective
                upon posting to the Platform with an updated &ldquo;Last
                updated&rdquo; date. Your continued use of the Platform after
                changes constitutes acceptance of the modified Terms.
              </p>
            </Section>

            <Section title="11. Contact">
              <p>
                For questions about these Terms, contact us at{" "}
                <a
                  href="mailto:legal@skillsage.ai"
                  className="text-blue-600 hover:underline"
                >
                  legal@skillsage.ai
                </a>
                .
              </p>
            </Section>
          </div>

          <div className="mt-8 flex flex-wrap gap-4 justify-center text-sm text-gray-500">
            <Link
              to="/privacy"
              className="hover:text-blue-600 transition-colors"
            >
              Privacy Policy
            </Link>
            <span>·</span>
            <Link
              to="/cookies"
              className="hover:text-blue-600 transition-colors"
            >
              Cookie Policy
            </Link>
            <span>·</span>
            <Link to="/" className="hover:text-blue-600 transition-colors">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
