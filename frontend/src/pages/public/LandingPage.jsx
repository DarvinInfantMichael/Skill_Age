import { Link } from "react-router-dom";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import {
  GraduationCap,
  Users,
  BookOpen,
  Target,
  TrendingUp,
  Award,
  Brain,
  MessageSquare,
  FileText,
  BarChart,
  Shield,
  Zap,
  Check,
  ArrowRight,
  Star,
  Building2,
  User,
  Sparkles,
  Rocket,
  TrendingUp as TrendUp,
  Clock,
  CheckCircle2,
  Globe,
} from "lucide-react";

export default function LandingPage() {
  const features = [
    {
      icon: Users,
      title: "Student Information System",
      description:
        "Comprehensive student data management with real-time tracking and analytics.",
    },
    {
      icon: BookOpen,
      title: "Learning Management System",
      description:
        "Integrated LMS for course delivery, assignments, and academic performance.",
    },
    {
      icon: Target,
      title: "Skill & Project Tracking",
      description:
        "Monitor student skills development and project portfolios in real-time.",
    },
    {
      icon: FileText,
      title: "AI Resume Scoring",
      description:
        "Intelligent resume analysis with actionable improvement recommendations.",
    },
    {
      icon: TrendingUp,
      title: "Placement Management",
      description: "End-to-end placement tracking from drives to final offers.",
    },
    {
      icon: Brain,
      title: "AI Recommendations",
      description:
        "Personalized career guidance powered by advanced machine learning.",
    },
    {
      icon: MessageSquare,
      title: "AI Chatbot",
      description:
        "24/7 intelligent assistant for students and faculty queries.",
    },
    {
      icon: BarChart,
      title: "Advanced Analytics",
      description:
        "Deep insights into academic performance and placement readiness.",
    },
  ];

  const pricing = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      features: [
        "Up to 100 students",
        "Basic SIS features",
        "Student dashboard",
        "Email support",
        "Community access",
      ],
      cta: "Start Free",
      popular: false,
    },
    {
      name: "Pro",
      price: "$299",
      period: "per month",
      features: [
        "Up to 1,000 students",
        "Full SIS & LMS",
        "AI Resume Scoring",
        "Placement Management",
        "Priority support",
        "Custom branding",
        "API access",
      ],
      cta: "Start Pro Trial",
      popular: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "contact us",
      features: [
        "Unlimited students",
        "All Pro features",
        "Multi-campus support",
        "Dedicated account manager",
        "Custom integrations",
        "SLA guarantee",
        "On-premise option",
      ],
      cta: "Request Demo",
      popular: false,
    },
  ];

  const testimonials = [
    {
      name: "Dr. Sarah Johnson",
      role: "Dean, MIT College",
      image: "👩‍🏫",
      content:
        "SkillSage AI transformed how we manage student data and placements. The AI insights are game-changing!",
    },
    {
      name: "Prof. Michael Chen",
      role: "HOD, Stanford University",
      image: "👨‍🏫",
      content:
        "The best EdTech platform we've used. Student engagement and placement rates improved by 40%.",
    },
    {
      name: "Priya Sharma",
      role: "Final Year Student",
      image: "👩‍🎓",
      content:
        "The AI resume scoring helped me land my dream job. The career guidance is incredibly personalized!",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-violet-950/20 to-gray-950">
          <div className="absolute top-20 left-10 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-20 right-10 w-96 h-96 bg-fuchsia-600/20 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-40"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 bg-violet-500/10 border border-violet-500/20 text-violet-300 rounded-full text-sm font-medium backdrop-blur-sm">
              <Sparkles className="w-4 h-4" />
              <span>Powered by Advanced AI Technology</span>
            </div>

            <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight">
              <span className="text-white">Elevate Your</span>
              <br />
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-violet-400 bg-clip-text text-transparent animate-gradient">
                Academic Journey
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto leading-relaxed">
              The intelligent platform connecting institutions, students, and
              recruiters.
              <span className="block mt-2 text-gray-500">
                Experience next-generation academic and career management.
              </span>
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link
                to="/signup"
                className="group relative px-8 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold rounded-xl text-lg hover:shadow-2xl hover:shadow-violet-500/50 transition-all duration-300 hover:scale-105 overflow-hidden"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  Get Started Free
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-fuchsia-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </Link>
              <Link
                to="/signup"
                className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-semibold rounded-xl text-lg backdrop-blur-sm transition-all duration-300 hover:border-white/20"
              >
                Watch Demo
              </Link>
            </div>

            {/* Social Proof Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {[
                { value: "500+", label: "Institutions", icon: Building2 },
                { value: "50K+", label: "Active Students", icon: Users },
                { value: "95%", label: "Placement Rate", icon: TrendUp },
                { value: "24/7", label: "AI Support", icon: Clock },
              ].map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div key={i} className="text-center group">
                    <Icon className="w-8 h-8 text-violet-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                    <div className="text-3xl md:text-4xl font-bold text-white mb-1">
                      {stat.value}
                    </div>
                    <div className="text-sm text-gray-400">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-1/4 left-10 w-20 h-20 bg-violet-500/10 rounded-2xl rotate-12 animate-float"></div>
        <div
          className="absolute bottom-1/4 right-20 w-32 h-32 bg-fuchsia-500/10 rounded-2xl -rotate-12 animate-float"
          style={{ animationDelay: "1s" }}
        ></div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-950 to-gray-900"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-block mb-4 px-4 py-2 bg-violet-500/10 border border-violet-500/20 text-violet-300 rounded-full text-sm font-medium">
              Platform Capabilities
            </div>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 text-white">
              Everything You Need,
              <span className="block bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                All in One Place
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Powerful tools that work together seamlessly to transform your
              institution's efficiency
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="group relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative bg-gray-900/50 backdrop-blur-sm border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all duration-300 h-full">
                    <div className="w-14 h-14 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-violet-500/20 group-hover:scale-110 transition-transform duration-300">
                      <Icon className="w-7 h-7 text-white" strokeWidth={2} />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* For Colleges & Students */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8 bg-gray-950 overflow-hidden">
        {/* Background gradient for subtle variation */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900/50 via-gray-950 to-gray-900/50"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid md:grid-cols-2 gap-8">
            {/* For Colleges */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-cyan-600/20 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-white/10 rounded-3xl p-8 hover:border-white/20 transition-all duration-300">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <Building2 className="w-8 h-8 text-white" strokeWidth={2} />
                  </div>
                  <h3 className="text-3xl font-bold text-white">
                    For Institutions
                  </h3>
                </div>
                <ul className="space-y-4 mb-8">
                  {[
                    "Multi-tenant architecture for data isolation",
                    "Department & course management",
                    "Faculty performance tracking",
                    "Placement analytics & reporting",
                    "AI-powered student insights",
                    "Custom branding & white-label options",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-300">{item}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-2 w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/50"
                >
                  Get Started for Institutions
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* For Students */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-white/10 rounded-3xl p-8 hover:border-white/20 transition-all duration-300">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/20">
                    <User className="w-8 h-8 text-white" strokeWidth={2} />
                  </div>
                  <h3 className="text-3xl font-bold text-white">
                    For Students
                  </h3>
                </div>
                <ul className="space-y-4 mb-8">
                  {[
                    "Personal academic performance dashboard",
                    "Skills & certifications tracking",
                    "AI resume scoring & optimization",
                    "Placement readiness assessment",
                    "Personalized career recommendations",
                    "Free courses & learning resources",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-300">{item}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-2 w-full px-6 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/50"
                >
                  Start Free as Student
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section
        id="pricing"
        className="relative py-24 px-4 sm:px-6 lg:px-8 bg-gray-950"
      >
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block mb-4 px-4 py-2 bg-violet-500/10 border border-violet-500/20 text-violet-300 rounded-full text-sm font-medium">
              Flexible Plans
            </div>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 text-white">
              Pricing That Scales
              <span className="block bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                With Your Growth
              </span>
            </h2>
            <p className="text-xl text-gray-400">
              Transparent pricing. No hidden fees. Cancel anytime.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricing.map((plan, index) => (
              <div
                key={index}
                className={`group relative ${plan.popular ? "md:-mt-4 md:mb-4" : ""}`}
              >
                {plan.popular && (
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-6 py-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-full text-sm font-bold shadow-lg z-10">
                    Most Popular
                  </div>
                )}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${plan.popular ? "from-violet-600/30 to-fuchsia-600/30" : "from-gray-700/30 to-gray-800/30"} rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                ></div>
                <div
                  className={`relative bg-gray-900/80 backdrop-blur-sm border ${plan.popular ? "border-violet-500/50" : "border-white/10"} rounded-3xl p-8 hover:border-violet-500/50 transition-all duration-300 h-full flex flex-col`}
                >
                  <h3 className="text-2xl font-bold text-white mb-3">
                    {plan.name}
                  </h3>
                  <div className="mb-8">
                    <span className="text-5xl font-bold text-white">
                      {plan.price}
                    </span>
                    <span className="text-gray-400 ml-2">/ {plan.period}</span>
                  </div>
                  <ul className="space-y-4 mb-8 flex-grow">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/signup"
                    className={`inline-flex items-center justify-center gap-2 w-full px-6 py-4 font-semibold rounded-xl transition-all duration-300 ${
                      plan.popular
                        ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white hover:shadow-lg hover:shadow-violet-500/50"
                        : "bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/20"
                    }`}
                  >
                    {plan.cta}
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Free Resources */}
      <section
        id="resources"
        className="relative py-24 px-4 sm:px-6 lg:px-8 bg-gray-950 overflow-hidden"
      >
        {/* Animated background pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-0 right-1/4 w-96 h-96 bg-fuchsia-600/20 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1.5s" }}
          ></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block mb-4 px-4 py-2 bg-violet-500/10 border border-violet-500/20 text-violet-300 rounded-full text-sm font-medium backdrop-blur-sm">
              Free for Everyone
            </div>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 text-white">
              Premium Learning Resources
              <span className="block text-4xl md:text-5xl mt-2 bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                at Zero Cost
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Access our comprehensive library of courses, guides, and
              certifications
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {[
              {
                icon: BookOpen,
                title: "Free Courses",
                count: "50+",
                desc: "Industry-relevant courses",
              },
              {
                icon: FileText,
                title: "Career Guides",
                count: "100+",
                desc: "Expert career advice",
              },
              {
                icon: Award,
                title: "Certifications",
                count: "20+",
                desc: "Recognized certificates",
              },
            ].map((resource, i) => {
              const Icon = resource.icon;
              return (
                <div key={i} className="group relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-600/30 to-fuchsia-600/30 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-violet-500/50 transition-all duration-300 hover:scale-105">
                    <Icon
                      className="w-12 h-12 text-violet-400 mx-auto mb-4 group-hover:scale-110 transition-transform"
                      strokeWidth={2}
                    />
                    <h3 className="text-4xl font-bold text-white mb-1">
                      {resource.count}
                    </h3>
                    <p className="text-xl text-white/90 font-semibold mb-2">
                      {resource.title}
                    </p>
                    <p className="text-gray-400 text-sm">{resource.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center">
            <Link
              to="/signup"
              className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold rounded-xl text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-violet-500/50 hover:scale-105"
            >
              Explore Resources
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8 bg-gray-950 overflow-hidden">
        {/* Subtle background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-950 via-gray-900/50 to-gray-950"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block mb-4 px-4 py-2 bg-violet-500/10 border border-violet-500/20 text-violet-300 rounded-full text-sm font-medium">
              Success Stories
            </div>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 text-white">
              Loved by Thousands
              <span className="block bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                Across the Globe
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="group relative">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 to-fuchsia-600/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-3xl p-8 hover:border-white/20 transition-all duration-300 h-full flex flex-col">
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-5 h-5 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                  <p className="text-gray-300 text-lg leading-relaxed mb-8 flex-grow">
                    "{testimonial.content}"
                  </p>
                  <div className="flex items-center gap-4 pt-6 border-t border-white/10">
                    <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-full flex items-center justify-center text-2xl shadow-lg">
                      {testimonial.image}
                    </div>
                    <div>
                      <h4 className="font-bold text-white">
                        {testimonial.name}
                      </h4>
                      <p className="text-sm text-gray-400">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8 bg-gray-950 overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-violet-950/30 to-gray-950">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-violet-600/20 to-fuchsia-600/20 rounded-full blur-3xl animate-pulse"></div>
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="mb-8">
            <Rocket
              className="w-16 h-16 text-violet-400 mx-auto mb-6 animate-bounce"
              strokeWidth={2}
            />
          </div>
          <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-8 text-white leading-tight">
            Ready to Transform Your
            <span className="block bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              Institution's Future?
            </span>
          </h2>
          <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto">
            Join 500+ institutions and 50,000+ students already using SkillSage
            AI to achieve remarkable outcomes
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/signup"
              className="group relative px-10 py-5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold rounded-xl text-lg hover:shadow-2xl hover:shadow-violet-500/50 transition-all duration-300 hover:scale-105 overflow-hidden"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                Start Free Trial
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-fuchsia-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </Link>
            <Link
              to="/signup"
              className="px-10 py-5 bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/20 font-bold rounded-xl text-lg backdrop-blur-sm transition-all duration-300"
            >
              Schedule Demo
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="mt-16 flex flex-wrap justify-center gap-8 items-center">
            {[
              { icon: Shield, text: "Enterprise Security" },
              { icon: Globe, text: "Global Reach" },
              { icon: Zap, text: "Lightning Fast" },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="flex items-center gap-2 text-gray-400">
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{item.text}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
