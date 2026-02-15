import { Link } from 'react-router-dom';
import { Menu, X, GraduationCap } from 'lucide-react';
import { useState } from 'react';

export default function Navbar({ minimal = false }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-b border-gray-200 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-2xl font-bold">
            <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              SkillSage AI
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {!minimal && (
              <>
                <a href="/#features" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                  Features
                </a>
                <a href="/#pricing" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                  Pricing
                </a>
                <a href="/#resources" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                  Resources
                </a>
              </>
            )}
            <Link to="/login" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Login
            </Link>
            <Link to="/signup" className="btn btn-primary">
              Start Free
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 animate-slideDown">
            <div className="flex flex-col gap-4">
              {!minimal && (
                <>
                  <a href="/#features" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                    Features
                  </a>
                  <a href="/#pricing" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                    Pricing
                  </a>
                  <a href="/#resources" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                    Resources
                  </a>
                </>
              )}
              <Link to="/login" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary w-full justify-center">
                Start Free
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

