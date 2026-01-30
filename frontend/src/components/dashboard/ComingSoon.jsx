import DashboardSidebar from './DashboardSidebar';
import { Construction } from 'lucide-react';

export default function ComingSoon({ role, menuItems, title, description }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role={role} menuItems={menuItems} />
      
      <div className="dashboard-content">
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
              <Construction className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold mb-4">{title}</h1>
            <p className="text-xl text-gray-600 mb-8">{description}</p>
            <div className="inline-block px-6 py-3 bg-blue-100 text-blue-700 rounded-lg font-semibold">
              🚀 Coming Soon
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
