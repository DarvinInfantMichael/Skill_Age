import { Link } from "react-router-dom";
import { Menu, X, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";

export default function Navbar({ minimal = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Different styles for minimal vs full navbar
  const navBgClass = minimal
    ? "bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm"
    : scrolled
      ? "bg-gray-950/80 backdrop-blur-xl border-b border-white/10 shadow-lg"
      : "bg-transparent";

  const logoTextClass = minimal ? "text-gray-900" : "text-white";
  const menuButtonClass = minimal
    ? "hover:bg-gray-100 text-gray-900"
    : "hover:bg-white/10 text-white";
  const mobileMenuBorder = minimal ? "border-gray-200" : "border-white/10";

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navBgClass}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-xl blur-md opacity-75 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative w-11 h-11 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" strokeWidth={2.5} />
              </div>
            </div>
            <span className="text-2xl font-bold tracking-tight">
              <span className={logoTextClass}>Skill</span>
              <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                Sage
              </span>
              <span
                className={`${minimal ? "text-violet-600" : "text-violet-400"} ml-1 text-lg font-light`}
              >
                AI
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {!minimal && (
              <>
                <a href="/#features" className="nav-link">
                  Features
                </a>
                <a href="/#pricing" className="nav-link">
                  Pricing
                </a>
                <a href="/#resources" className="nav-link">
                  Resources
                </a>
              </>
            )}
            <Link
              to="/login"
              className={minimal ? "nav-link-light ml-2" : "nav-link ml-2"}
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="ml-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/50 hover:scale-105"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`md:hidden p-2.5 rounded-xl transition-colors ${menuButtonClass}`}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div
            className={`md:hidden py-6 animate-slideDown border-t ${mobileMenuBorder}`}
          >
            <div className="flex flex-col gap-2">
              {!minimal && (
                <>
                  <a href="/#features" className="nav-link-mobile">
                    Features
                  </a>
                  <a href="/#pricing" className="nav-link-mobile">
                    Pricing
                  </a>
                  <a href="/#resources" className="nav-link-mobile">
                    Resources
                  </a>
                </>
              )}
              <Link
                to="/login"
                className={
                  minimal ? "nav-link-mobile-light" : "nav-link-mobile"
                }
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="mt-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold rounded-xl text-center hover:from-violet-500 hover:to-fuchsia-500 transition-all"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
