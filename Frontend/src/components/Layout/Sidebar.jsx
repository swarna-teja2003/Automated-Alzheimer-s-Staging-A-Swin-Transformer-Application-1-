import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { X, LayoutDashboard, Users, Calendar, FileText, Brain, MessageCircle, Stethoscope, UserPlus, ClipboardList } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();

  const getNavigationItems = () => {
    switch (user?.role) {
      case 'admin':
        return [
          { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
          { name: 'Users', href: '/admin/users', icon: Users },
          { name: 'Appointments', href: '/admin/appointments', icon: Calendar },
          { name: 'AI Support', href: '/chat', icon: MessageCircle },
        ];
      case 'doctor':
        return [
          { name: 'Dashboard', href: '/doctor/dashboard', icon: LayoutDashboard },
          { name: 'Appointments', href: '/doctor/appointments', icon: Calendar },
          { name: 'Patients', href: '/doctor/patients', icon: Users },
          { name: 'Disease Prediction', href: '/doctor/disease-prediction', icon: Brain },
          { name: 'Ask AI', href: '/chat', icon: MessageCircle },
        ];
      case 'patient':
        return [
          { name: 'Dashboard', href: '/patient/dashboard', icon: LayoutDashboard },
          { name: 'Book Appointment', href: '/patient/book-appointment', icon: UserPlus },
          { name: 'My Appointments', href: '/patient/appointments', icon: Calendar },
          { name: 'Medical Reports', href: '/patient/reports', icon: FileText },
          { name: 'Ask AI', href: '/chat', icon: MessageCircle },
        ];
      default:
        return [];
    }
  };

  const navigationItems = getNavigationItems();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center">
            <Stethoscope className="h-8 w-8 text-primary-600" />
            <span className="ml-2 text-xl font-bold text-gray-900">HealthCare</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 lg:hidden"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-8 px-4">
          <ul className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              
              return (
                <li key={item.name}>
                  <NavLink
                    to={item.href}
                    onClick={onClose}
                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
                      isActive
                        ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-600'
                        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon className={`h-5 w-5 mr-3 ${isActive ? 'text-primary-600' : 'text-gray-500'}`} />
                    {item.name}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User info at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
              <span className="text-white font-medium text-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-600 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;