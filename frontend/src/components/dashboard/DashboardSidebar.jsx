import { Link, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';

export default function DashboardSidebar({ role, menuItems }) {
  const location = useLocation();

  const getRoleName = () => {
    switch(role) {
      case 'super-admin': return 'Super Admin';
      case 'institution-admin': return 'Institution Admin';
      case 'faculty': return 'Faculty';
      case 'student': return 'Student';
      case 'placement-officer': return 'Placement Officer';
      default: return 'User';
    }
  };

  const getRoleColor = () => {
    switch(role) {
      case 'super-admin': return 'from-purple-600 to-pink-600';
      case 'institution-admin': return 'from-blue-600 to-cyan-600';
      case 'faculty': return 'from-green-600 to-teal-600';
      case 'student': return 'from-orange-600 to-yellow-600';
      case 'placement-officer': return 'from-indigo-600 to-purple-600';
      default: return 'from-gray-600 to-gray-800';
    }
  };

  return (
    <div className="sidebar">
      {/* Logo & Role */}
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold mb-2">SkillSage AI</h2>
        <div className={`inline-block px-3 py-1 rounded-full text-white text-sm font-semibold bg-gradient-to-r ${getRoleColor()}`}>
          {getRoleName()}
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={index}
              to={item.path}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        <button 
          onClick={() => window.location.href = '/login'}
          className="sidebar-link w-full text-red-600 hover:bg-red-50"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
