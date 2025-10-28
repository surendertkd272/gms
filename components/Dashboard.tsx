import React from 'react';
import type { AppView, UserRole } from '../types';
import { TrophyIcon, UsersIcon, ChartBarIcon, CogIcon } from './Icons';

interface DashboardProps {
  setView: (view: AppView) => void;
  // FIX: Changed type from UserRole to UserRole['name'] to accept a string role name.
  // This resolves errors where an object was being rendered or compared to a string.
  role: UserRole['name'];
}

const Dashboard: React.FC<DashboardProps> = ({ setView, role }) => {
  return (
    <div className="p-8">
      <h2 className="text-3xl font-bold mb-2">Equestrian TSMS Dashboard</h2>
      <p className="text-lg text-gray-600 mb-8">
        Welcome, <span className="font-semibold text-blue-600">{role}</span>. Here's an overview of the system.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card: Tournaments */}
        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow flex flex-col">
          <TrophyIcon className="w-10 h-10 text-yellow-500 mb-3" />
          <h3 className="text-xl font-semibold mb-2">Tournaments</h3>
          <p className="text-gray-600 mb-4 flex-grow">
            Create new tournaments, manage schedules, and view ongoing event statuses.
          </p>
          <button
            onClick={() => setView('tournaments')}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors mt-auto"
          >
            Manage Tournaments
          </button>
        </div>

        {/* Card: Participants */}
        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow flex flex-col">
          <UsersIcon className="w-10 h-10 text-green-500 mb-3" />
          <h3 className="text-xl font-semibold mb-2">Participants & Accreditation</h3>
          <p className="text-gray-600 mb-4 flex-grow">
            Manage participant data, sync with accreditation, and issue ID cards.
          </p>
          <button
            onClick={() => setView('participants')}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors mt-auto"
          >
            Manage Participants
          </button>
        </div>
        
        {/* Card: Reports */}
        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow flex flex-col">
          <ChartBarIcon className="w-10 h-10 text-purple-500 mb-3" />
          <h3 className="text-xl font-semibold mb-2">Reports & Analytics</h3>
          <p className="text-gray-600 mb-4 flex-grow">
            Generate leaderboards, export results, and track historical performance.
          </p>
          <button
            onClick={() => setView('reports')}
            className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 transition-colors mt-auto"
          >
            View Reports
          </button>
        </div>
        
        {/* Card: Admin Settings */}
        {role === 'Super Admin' && (
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow flex flex-col">
            <CogIcon className="w-10 h-10 text-gray-500 mb-3" />
            <h3 className="text-xl font-semibold mb-2">Admin Settings</h3>
            <p className="text-gray-600 mb-4 flex-grow">
              Configure system settings, manage user roles, and define permissions.
            </p>
            <button
              onClick={() => setView('admin')}
              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors mt-auto"
            >
              Go to Settings
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
