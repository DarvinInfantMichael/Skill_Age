import { Link } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { 
  GraduationCap, Users, BookOpen, Target, TrendingUp, Award, 
  Brain, MessageSquare, FileText, BarChart, Shield, Zap,
  Check, ArrowRight, Star, Building2, User
} from 'lucide-react';

export default function LandingPage() {
  const features = [
    {
      icon: Users,
      title: 'Student Information System',
      description: 'Comprehensive student data management with real-time tracking and analytics.'
    },
    {
      icon: BookOpen,
      title: 'Learning Management System',
      description: 'Integrated LMS for course delivery, assignments, and academic performance.'
    },
    {
      icon: Target,
      title: 'Skill & Project Tracking',
      description: 'Monitor student skills development and project portfolios in real-time.'
    },
    {
      icon: FileText,
      title: 'AI Resume Scoring',
      description: 'Intelligent resume analysis with actionable improvement recommendations.'
    },
    {
      icon: TrendingUp,
      title: 'Placement Management',
      description: 'End-to-end placement tracking from drives to final offers.'
    },
    {
      icon: Brain,
      title: 'AI Recommendations',
      description: 'Personalized career guidance powered by advanced machine learning.'
    },
    {
      icon: MessageSquare,
      title: 'AI Chatbot',
      description: '24/7 intelligent assistant for students and faculty queries.'
    },
    {
      icon: BarChart,
      title: 'Advanced Analytics',
      description: 'Deep insights into academic performance and placement readiness.'
    }
  ];

  const pricing = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      features: [
        'Up to 100 students',
        'Basic SIS features',
        'Student dashboard',
        'Email support',
        'Community access'
      ],
      cta: 'Start Free',
      popular: false
    },
    {
      name: 'Pro',
      price: '$299',
      period: 'per month',
      features: [
        'Up to 1,000 students',
        'Full SIS & LMS',
        'AI Resume Scoring',
        'Placement Management',
        'Priority support',
        'Custom branding',
        'API access'
      ],
      cta: 'Start Pro Trial',
      popular: true
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: 'contact us',
      features: [
        'Unlimited students',
        'All Pro features',
        'Multi-campus support',
        'Dedicated account manager',
        'Custom integrations',
        'SLA guarantee',
        'On-premise option'
      ],
      cta: 'Request Demo',
      popular: false
    }
  ];

  const testimonials = [
    {
      name: 'Dr. Sarah Johnson',
      role: 'Dean, MIT College',
      image: '👩‍🏫',
      content: 'SkillSage AI transformed how we manage student data and placements. The AI insights are game-changing!'
    },
    {
      name: 'Prof. Michael Chen',
      role: 'HOD, Stanford University',
      image: '👨‍🏫',
      content: 'The best EdTech platform we\'ve used. Student engagement and placement rates improved by 40%.'
    },
    {
      name: 'Priya Sharma',
      role: 'Final Year Student',
      image: '👩‍🎓',
      content: 'The AI resume scoring helped me land my dream job. The career guidance is incredibly personalized!'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center animate-slideUp">
            <div className="inline-block mb-4 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
              🚀 AI-Powered EdTech Platform
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Transform Student Success
              <br />with AI Intelligence
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Complete academic and placement tracking platform for colleges, universities, and students. 
              Powered by advanced AI for personalized insights and recommendations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup" className="btn btn-primary text-lg px-8 py-4">
                Start Free <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/signup" className="btn btn-secondary text-lg px-8 py-4">
                Request Demo
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="mt-12 flex flex-wrap justify-center gap-8 items-center text-gray-600">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" />
                <span>SOC 2 Certified</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <span>4.9/5 Rating</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                <span>500+ Institutions</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful Features for Modern Education</h2>
            <p className="text-xl text-gray-600">Everything you need to track, analyze, and improve student outcomes</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="card card-hover text-center">
                  <div className="w-16 h-16 gradient-primary rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* For Colleges & Students */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12">
            {/* For Colleges */}
            <div className="card card-hover">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold">For Colleges & Universities</h3>
              </div>
              <ul className="space-y-3">
                {[
                  'Multi-tenant architecture for data isolation',
                  'Department & course management',
                  'Faculty performance tracking',
                  'Placement analytics & reporting',
                  'AI-powered student insights',
                  'Custom branding & white-label options'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link to="/signup" className="btn btn-primary mt-6 w-full justify-center">
                Get Started for Institutions
              </Link>
            </div>

            {/* For Students */}
            <div className="card card-hover">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <User className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold">For Individual Students</h3>
              </div>
              <ul className="space-y-3">
                {[
                  'Personal academic performance dashboard',
                  'Skills & certifications tracking',
                  'AI resume scoring & optimization',
                  'Placement readiness assessment',
                  'Personalized career recommendations',
                  'Free courses & learning resources'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link to="/signup" className="btn btn-primary mt-6 w-full justify-center">
                Start Free as Student
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-gray-600">Choose the plan that fits your institution's needs</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {pricing.map((plan, index) => (
              <div 
                key={index} 
                className={`card ${plan.popular ? 'ring-2 ring-blue-600 shadow-xl' : ''} relative`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-blue-600 text-white rounded-full text-sm font-semibold">
                    Most Popular
                  </div>
                )}
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-gray-600 ml-2">/ {plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link 
                  to="/signup" 
                  className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'} w-full justify-center`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Free Resources */}
      <section id="resources" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Free Learning Resources</h2>
          <p className="text-xl mb-8 opacity-90">Access our library of free courses and career guidance content</p>
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {[
              { icon: BookOpen, title: 'Free Courses', count: '50+' },
              { icon: FileText, title: 'Career Guides', count: '100+' },
              { icon: Award, title: 'Certifications', count: '20+' }
            ].map((resource, i) => {
              const Icon = resource.icon;
              return (
                <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                  <Icon className="w-12 h-12 mx-auto mb-3" />
                  <h3 className="text-2xl font-bold mb-1">{resource.count}</h3>
                  <p className="opacity-90">{resource.title}</p>
                </div>
              );
            })}
          </div>
          <Link to="/signup" className="btn bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-4">
            Explore Resources <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Trusted by Educators & Students</h2>
            <p className="text-xl text-gray-600">See what our users have to say</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="card card-hover">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-4xl">{testimonial.image}</div>
                  <div>
                    <h4 className="font-semibold">{testimonial.name}</h4>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700">{testimonial.content}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Institution?</h2>
          <p className="text-xl text-gray-600 mb-8">
            Join 500+ institutions using SkillSage AI to improve student outcomes
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup" className="btn btn-primary text-lg px-8 py-4">
              Start Free Trial <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/signup" className="btn btn-secondary text-lg px-8 py-4">
              Schedule Demo
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
