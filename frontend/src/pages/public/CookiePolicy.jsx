import { Link } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import { Cookie } from "lucide-react";

const Section = ({ title, children }) => (
  <section className="mb-10">
    <h2 className="text-xl font-bold text-gray-900 mb-3 pb-2 border-b border-gray-100">
      {title}
    </h2>
    <div className="text-gray-600 leading-relaxed space-y-3">{children}</div>
  </section>
);

const CookieTable = ({ rows }) => (
  <div className="overflow-x-auto mt-3 mb-2 rounded-lg border border-gray-200">
    <table className="w-full text-sm">
      <thead className="bg-gray-50">
        <tr>
          {["Name", "Provider", "Purpose", "Expiry"].map((h) => (
            <th
              key={h}
              className="text-left px-4 py-2 font-semibold text-gray-700 border-b border-gray-200"
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
            <td className="px-4 py-2 font-mono text-xs text-violet-700">
              {row[0]}
            </td>
            <td className="px-4 py-2">{row[1]}</td>
            <td className="px-4 py-2">{row[2]}</td>
            <td className="px-4 py-2 text-gray-500">{row[3]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default function CookiePolicy() {
  return (
    <>
      <Navbar minimal />
      <main className="min-h-screen bg-gray-50 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-2xl mb-4">
              <Cookie className="w-8 h-8 text-amber-600" />
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 mb-3">
              Cookie Policy
            </h1>
            <p className="text-gray-500 text-sm">
              Last updated: <strong>March 12, 2026</strong>
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
            <p className="text-gray-600 mb-8 leading-relaxed">
              This Cookie Policy explains how SkillSage AI uses cookies and
              similar tracking technologies when you visit our platform. By
              continuing to use the Platform, you consent to our use of cookies
              as described in this policy.
            </p>

            <Section title="1. What Are Cookies?">
              <p>
                Cookies are small text files placed on your device by websites
                you visit. They are widely used to make websites work, improve
                efficiency, and provide information to site owners. Cookies can
                be &ldquo;session cookies&rdquo; (deleted when you close your
                browser) or &ldquo;persistent cookies&rdquo; (remain until they
                expire or you delete them).
              </p>
            </Section>

            <Section title="2. Cookies We Use">
              <p>
                <strong>Strictly Necessary Cookies</strong> — These cookies are
                essential for the Platform to function and cannot be disabled.
              </p>
              <CookieTable
                rows={[
                  [
                    "skillsage_token",
                    "SkillSage AI",
                    "Stores your authentication JWT token to keep you signed in",
                    "Session / 30 days",
                  ],
                  [
                    "skillsage_user",
                    "SkillSage AI",
                    "Stores basic user metadata for faster page loads",
                    "Session",
                  ],
                ]}
              />

              <p className="mt-4">
                <strong>Functional Cookies</strong> — These cookies remember
                your preferences to improve your experience.
              </p>
              <CookieTable
                rows={[
                  [
                    "sidebar_collapsed",
                    "SkillSage AI",
                    "Remembers whether you have collapsed the navigation sidebar",
                    "1 year",
                  ],
                  [
                    "theme_pref",
                    "SkillSage AI",
                    "Stores your display theme preference",
                    "1 year",
                  ],
                ]}
              />

              <p className="mt-4">
                <strong>Analytics Cookies</strong> — These cookies help us
                understand how visitors use the Platform so we can improve it.
                They do not identify you personally.
              </p>
              <CookieTable
                rows={[
                  [
                    "_ga",
                    "Google Analytics",
                    "Distinguishes unique users and sessions",
                    "2 years",
                  ],
                  [
                    "_gid",
                    "Google Analytics",
                    "Distinguishes users",
                    "24 hours",
                  ],
                ]}
              />
            </Section>

            <Section title="3. Third-Party Cookies">
              <p>
                Some features of the Platform may set cookies from third-party
                services such as Microsoft Azure (for AI and communication
                services). These are governed by the respective third-party
                privacy policies.
              </p>
            </Section>

            <Section title="4. Managing Cookies">
              <p>
                You can control or delete cookies through your browser settings.
                Be aware that disabling certain cookies may affect the
                functionality of the Platform:
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>
                  <a
                    href="https://support.google.com/chrome/answer/95647"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-600 hover:underline"
                  >
                    Chrome
                  </a>
                </li>
                <li>
                  <a
                    href="https://support.mozilla.org/en-US/kb/cookies-information-websites-store-on-your-computer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-600 hover:underline"
                  >
                    Firefox
                  </a>
                </li>
                <li>
                  <a
                    href="https://support.apple.com/en-gb/guide/safari/sfri11471/mac"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-600 hover:underline"
                  >
                    Safari
                  </a>
                </li>
                <li>
                  <a
                    href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-600 hover:underline"
                  >
                    Microsoft Edge
                  </a>
                </li>
              </ul>
            </Section>

            <Section title="5. Local Storage">
              <p>
                In addition to cookies, SkillSage AI uses browser{" "}
                <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono">
                  localStorage
                </code>{" "}
                to store user authentication tokens and preferences. This is not
                transmitted to external servers and remains on your device until
                you sign out or clear your browser data.
              </p>
            </Section>

            <Section title="6. Updates to This Policy">
              <p>
                We may update this Cookie Policy from time to time. Changes will
                be reflected on this page with an updated &ldquo;Last
                updated&rdquo; date.
              </p>
            </Section>

            <Section title="7. Contact">
              <p>
                For questions about our cookie usage, contact{" "}
                <a
                  href="mailto:privacy@skillsage.ai"
                  className="text-amber-600 hover:underline"
                >
                  privacy@skillsage.ai
                </a>
                .
              </p>
            </Section>
          </div>

          <div className="mt-8 flex flex-wrap gap-4 justify-center text-sm text-gray-500">
            <Link
              to="/privacy"
              className="hover:text-amber-600 transition-colors"
            >
              Privacy Policy
            </Link>
            <span>·</span>
            <Link
              to="/terms"
              className="hover:text-amber-600 transition-colors"
            >
              Terms of Service
            </Link>
            <span>·</span>
            <Link to="/" className="hover:text-amber-600 transition-colors">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
