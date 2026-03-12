import { Link } from "react-router-dom";
import {
  Sparkles,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-3 mb-4 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl blur-md opacity-50"></div>
                <div className="relative w-11 h-11 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-6 h-6 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <span className="text-2xl font-bold tracking-tight">
                <span className="text-white">Skill</span>
                <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                  Sage
                </span>
                <span className="text-violet-400 ml-1 text-lg font-light">
                  AI
                </span>
              </span>
            </Link>
            <p className="text-gray-400 mb-6 leading-relaxed">
              Empowering institutions and students with AI-driven academic
              excellence and career success.
            </p>
            <div className="flex gap-3">
              {[
                { Icon: Facebook, href: "#", hover: "hover:bg-blue-600" },
                { Icon: Twitter, href: "#", hover: "hover:bg-sky-500" },
                { Icon: Linkedin, href: "#", hover: "hover:bg-blue-700" },
                {
                  Icon: Instagram,
                  href: "#",
                  hover:
                    "hover:bg-gradient-to-br hover:from-purple-600 hover:to-pink-600",
                },
              ].map(({ Icon, href, hover }, i) => (
                <a
                  key={i}
                  href={href}
                  className={`w-10 h-10 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center ${hover} transition-all duration-300 hover:scale-110`}
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-white font-bold mb-4 text-lg">Product</h3>
            <ul className="space-y-3">
              {["Features", "Pricing", "Integrations", "API", "Changelog"].map(
                (item, i) => (
                  <li key={i}>
                    <a
                      href={`#${item.toLowerCase()}`}
                      className="text-gray-400 hover:text-violet-400 transition-colors duration-200 flex items-center gap-2 group"
                    >
                      <span className="w-0 group-hover:w-2 h-0.5 bg-violet-400 transition-all duration-200"></span>
                      {item}
                    </a>
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white font-bold mb-4 text-lg">Resources</h3>
            <ul className="space-y-3">
              {[
                "Free Courses",
                "Career Guidance",
                "Blog",
                "Help Center",
                "Community",
              ].map((item, i) => (
                <li key={i}>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-violet-400 transition-colors duration-200 flex items-center gap-2 group"
                  >
                    <span className="w-0 group-hover:w-2 h-0.5 bg-violet-400 transition-all duration-200"></span>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-bold mb-4 text-lg">Contact</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 group hover:text-violet-400 transition-colors cursor-pointer">
                <Mail className="w-5 h-5 text-violet-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm">support@skillsage.ai</span>
              </li>
              <li className="flex items-start gap-3 group hover:text-violet-400 transition-colors cursor-pointer">
                <Phone className="w-5 h-5 text-violet-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm">+1 (555) 123-4567</span>
              </li>
              <li className="flex items-start gap-3 group hover:text-violet-400 transition-colors cursor-pointer">
                <MapPin className="w-5 h-5 text-violet-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm">San Francisco, CA</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            &copy; 2026 SkillSage AI. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <Link
              to="/privacy"
              className="text-gray-500 hover:text-violet-400 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="text-gray-500 hover:text-violet-400 transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              to="/cookies"
              className="text-gray-500 hover:text-violet-400 transition-colors"
            >
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
