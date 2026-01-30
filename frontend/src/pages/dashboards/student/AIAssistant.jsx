import DashboardSidebar from '../../../components/dashboard/DashboardSidebar';
import { 
  LayoutDashboard, BookOpen, Award, Briefcase, MessageSquare, Settings, FileText,
  Send, Bot, User, Sparkles, TrendingUp, Target, Lightbulb
} from 'lucide-react';
import { useState } from 'react';

export default function AIAssistant() {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard/student' },
    { icon: BookOpen, label: 'Academics', path: '/dashboard/student/academics' },
    { icon: Award, label: 'Skills & Projects', path: '/dashboard/student/skills' },
    { icon: FileText, label: 'Resume', path: '/dashboard/student/resume' },
    { icon: Briefcase, label: 'Placements', path: '/dashboard/student/placements' },
    { icon: MessageSquare, label: 'AI Assistant', path: '/dashboard/student/assistant' },
    { icon: Settings, label: 'Settings', path: '/dashboard/student/settings' }
  ];

  const [messages] = useState([
    {
      type: 'bot',
      text: 'Hello! I\'m your AI Academic and Career Assistant. How can I help you today?',
      time: '10:00 AM'
    },
    {
      type: 'user',
      text: 'What skills should I focus on for placements?',
      time: '10:01 AM'
    },
    {
      type: 'bot',
      text: 'Based on your profile and current market trends, I recommend focusing on:\n\n1. **Cloud Technologies** (AWS, Azure) - High demand\n2. **System Design** - Essential for senior roles\n3. **Data Structures & Algorithms** - Interview preparation\n4. **React & Node.js** - Your current strength, keep building\n\nWould you like personalized learning resources for any of these?',
      time: '10:01 AM'
    },
    {
      type: 'user',
      text: 'Yes, please share resources for System Design',
      time: '10:02 AM'
    },
    {
      type: 'bot',
      text: 'Great choice! Here are curated resources for System Design:\n\n📚 **Courses:**\n• Grokking the System Design Interview\n• System Design Primer (GitHub)\n\n📺 **YouTube Channels:**\n• Gaurav Sen\n• Tech Dummies\n\n📖 **Books:**\n• Designing Data-Intensive Applications\n\nStart with the GitHub primer - it\'s free and comprehensive!',
      time: '10:02 AM'
    }
  ]);

  const quickActions = [
    { icon: TrendingUp, label: 'Career Guidance', color: 'blue' },
    { icon: Target, label: 'Skill Assessment', color: 'purple' },
    { icon: Lightbulb, label: 'Project Ideas', color: 'orange' },
    { icon: BookOpen, label: 'Study Plan', color: 'green' }
  ];

  const suggestions = [
    'How can I improve my resume?',
    'Best companies for freshers?',
    'Prepare for technical interviews',
    'Trending tech skills in 2026'
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={menuItems} />
      
      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">AI Assistant 🤖</h1>
              <p className="text-gray-600">Your personal academic and career advisor</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                className={`card hover:shadow-lg transition-all duration-300 hover:scale-105 text-center`}
              >
                <div className={`w-12 h-12 bg-gradient-to-br from-${action.color}-500 to-${action.color}-600 rounded-lg flex items-center justify-center mx-auto mb-3`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="font-semibold text-sm">{action.label}</span>
              </button>
            );
          })}
        </div>

        {/* Chat Interface */}
        <div className="card h-[600px] flex flex-col">
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-3 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.type === 'bot' 
                      ? 'bg-gradient-to-br from-blue-500 to-purple-500' 
                      : 'bg-gradient-to-br from-green-500 to-emerald-500'
                  }`}>
                    {message.type === 'bot' ? (
                      <Bot className="w-6 h-6 text-white" />
                    ) : (
                      <User className="w-6 h-6 text-white" />
                    )}
                  </div>
                  <div>
                    <div className={`p-4 rounded-2xl ${
                      message.type === 'bot'
                        ? 'bg-gray-100 text-gray-800'
                        : 'bg-gradient-to-br from-blue-500 to-purple-500 text-white'
                    }`}>
                      <p className="text-sm whitespace-pre-line">{message.text}</p>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 px-2">{message.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Suggestions */}
          <div className="px-6 py-3 border-t border-gray-200">
            <p className="text-xs text-gray-600 mb-2">Suggested questions:</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs hover:bg-blue-100 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="p-6 border-t border-gray-200">
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Ask me anything about academics or career..."
                className="flex-1 form-input"
              />
              <button className="btn btn-primary">
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
