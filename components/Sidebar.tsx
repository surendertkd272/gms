import React from 'react';
import type { AppView, UserRole } from '../types';
import { 
    DashboardIcon, 
    TrophyIcon, 
    UsersIcon, 
    ScoreboardIcon, 
    ChartBarIcon, 
    CogIcon,
    HorseIcon,
    PlusIcon
} from './Icons';

interface SidebarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  role: UserRole['name'];
  setRole: (role: UserRole['name']) => void;
  permissions: Record<AppView, Array<UserRole['name']>>;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, role, setRole, permissions }) => {
  const navItems: { view: AppView; label: string; icon: React.ReactNode }[] = [
    { view: 'dashboard', label: 'Dashboard', icon: <DashboardIcon className="h-5 w-5"/> },
    { view: 'tournaments', label: 'Tournaments', icon: <TrophyIcon className="h-5 w-5" /> },
    { view: 'scoring', label: 'Scoring', icon: <ScoreboardIcon className="h-5 w-5" /> },
    { view: 'participants', label: 'Participants', icon: <UsersIcon className="h-5 w-5" /> },
    { view: 'registration', label: 'Register for Event', icon: <PlusIcon className="h-5 w-5" /> },
    { view: 'reports', label: 'Reports', icon: <ChartBarIcon className="h-5 w-5" /> },
    { view: 'admin', label: 'Admin', icon: <CogIcon className="h-5 w-5" /> },
  ];

  const availableNavItems = navItems.filter(item => permissions[item.view]?.includes(role));
  
  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRole(e.target.value as UserRole['name']);
    // Navigate to dashboard on role change to avoid permission errors
    setView('dashboard');
  };

  return (
    <aside className="w-64 bg-gray-800 text-white flex flex-col flex-shrink-0">
      <div className="h-16 flex items-center justify-center px-4 border-b border-gray-700">
          <HorseIcon className="h-8 w-8 mr-2 text-blue-400" />
          <h1 className="text-lg font-bold whitespace-nowrap">Equestrian TSMS</h1>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-2">
        {availableNavItems.map(({ view, label, icon }) => (
          <button
            key={view}
            onClick={() => setView(view)}
            className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              (currentView === view || (currentView === 'templates' && view === 'participants') || (currentView === 'generate' && view === 'participants'))
                ? 'bg-gray-900 text-white'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            {icon}
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-700">
        <label htmlFor="role-switcher" className="block text-xs text-gray-400 mb-2">Simulate User Role</label>
        <select
          id="role-switcher"
          value={role}
          onChange={handleRoleChange}
          className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-sm"
        >
          <option value="Super Admin">Super Admin</option>
          <option value="Admin">Admin</option>
          <option value="Manager">Manager</option>
          <option value="Judge">Judge</option>
        </select>
      </div>
    </aside>
  );
};

export default Sidebar;
