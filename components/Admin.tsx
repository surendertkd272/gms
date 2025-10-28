import React, { useState } from 'react';
import { PlusIcon, CogIcon, XIcon, CheckCircleIcon } from './Icons';
import type { UserRole, ToastType } from '../types';

const initialUserRoles: UserRole[] = [
  {
    name: 'Super Admin',
    description: 'Has unrestricted access to all system features, including user management and system configuration.',
    permissions: ['Create Tournaments', 'Manage Participants', 'Generate Reports', 'Manage Users', 'System Settings', 'Edit Roles'],
  },
  {
    name: 'Admin',
    description: 'Manages tournaments, participants, and templates. Can generate reports but cannot change system-wide settings.',
    permissions: ['Create Tournaments', 'Manage Participants', 'Generate Reports', 'Manage Templates'],
  },
  {
    name: 'Manager',
    description: 'Oversees specific events. Can manage participants and view reports for their assigned events.',
    permissions: ['Manage Participants', 'View Reports'],
  },
  {
    name: 'Judge',
    description: 'Can only access the scoring module to enter and finalize scores for assigned classes.',
    permissions: ['Live Scoring', 'Finalize Results'],
  },
];

const allPermissions = [
    'Create Tournaments', 'Manage Participants', 'Generate Reports', 
    'Manage Users', 'System Settings', 'Edit Roles', 
    'Manage Templates', 'Live Scoring', 'Finalize Results', 'View Reports'
];

interface AdminProps {
    showToast: (message: string, type: ToastType) => void;
}

const Admin: React.FC<AdminProps> = ({ showToast }) => {
  const [roles, setRoles] = useState<UserRole[]>(initialUserRoles);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<UserRole | null>(null);

  const openModal = (role: UserRole | null = null) => {
    if (role) {
      setEditingRole(JSON.parse(JSON.stringify(role)));
    } else {
      setEditingRole({ name: '' as any, description: '', permissions: [] });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingRole(null);
  };

  const handleSaveRole = () => {
    if (!editingRole || !editingRole.name) {
      showToast('Role name cannot be empty.', 'error');
      return;
    }

    const isEditing = roles.some(r => r.name === editingRole.name);
    if (isEditing) {
      setRoles(roles.map(r => r.name === editingRole.name ? editingRole : r));
      showToast(`Role '${editingRole.name}' updated successfully.`, 'success');
    } else {
      // For new roles, we need to assert the type since it starts empty.
      const newRole = editingRole as UserRole;
      if (roles.some(r => r.name === newRole.name)) {
          showToast(`Role with name '${newRole.name}' already exists.`, 'error');
          return;
      }
      setRoles([...roles, newRole]);
      showToast(`Role '${newRole.name}' created successfully.`, 'success');
    }
    closeModal();
  };
  
  const handlePermissionToggle = (permission: string) => {
      if (!editingRole) return;
      const newPermissions = editingRole.permissions.includes(permission)
        ? editingRole.permissions.filter(p => p !== permission)
        : [...editingRole.permissions, permission];
      setEditingRole({ ...editingRole, permissions: newPermissions });
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold flex items-center gap-3">
          <CogIcon className="w-8 h-8"/>
          Admin Settings
        </h2>
      </div>
      
      <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">User Roles & Permissions</h3>
             <button onClick={() => openModal()} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center gap-2 text-sm">
                <PlusIcon className="w-4 h-4" />
                Define New Role
            </button>
          </div>
          <p className="text-gray-600 mb-6">Define roles and manage what users can see and do within the system.</p>

          <div className="space-y-4">
            {roles.map(role => (
                <div key={role.name} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                        <div>
                            <h4 className="text-lg font-bold">{role.name}</h4>
                            <p className="text-sm text-gray-500 mt-1 mb-3">{role.description}</p>
                        </div>
                        <button onClick={() => openModal(role)} className="text-sm text-blue-600 hover:underline">Edit</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {role.permissions.map(p => (
                            <span key={p} className="px-2 py-1 text-xs font-medium text-green-800 bg-green-100 rounded-full">{p}</span>
                        ))}
                    </div>
                </div>
            ))}
          </div>
      </div>
      
      {isModalOpen && editingRole && (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="text-xl font-semibold">{editingRole.name ? 'Edit Role' : 'Create New Role'}</h3>
                    <button onClick={closeModal}><XIcon className="w-6 h-6 text-gray-500 hover:text-gray-800" /></button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Role Name</label>
                        <input type="text" value={editingRole.name} 
                               onChange={e => setEditingRole({...editingRole, name: e.target.value as UserRole['name']})} 
                               className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
                               disabled={roles.some(r => r.name === editingRole.name)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea value={editingRole.description} 
                                  onChange={e => setEditingRole({...editingRole, description: e.target.value})}
                                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" rows={3}/>
                    </div>
                    <div>
                        <h4 className="block text-sm font-medium text-gray-700 mb-2">Permissions</h4>
                        <div className="grid grid-cols-2 gap-2">
                            {allPermissions.map(p => (
                                <label key={p} className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100 cursor-pointer">
                                    <input type="checkbox"
                                           checked={editingRole.permissions.includes(p)}
                                           onChange={() => handlePermissionToggle(p)}
                                           className="h-4 w-4 text-blue-600 border-gray-300 rounded" />
                                    <span className="text-sm">{p}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="flex justify-end items-center p-4 border-t bg-gray-50">
                    <button onClick={closeModal} className="px-4 py-2 text-sm text-gray-700 bg-white border rounded-md hover:bg-gray-50 mr-2">Cancel</button>
                    <button onClick={handleSaveRole} className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 flex items-center gap-2">
                        <CheckCircleIcon className="w-5 h-5" /> Save Role
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
