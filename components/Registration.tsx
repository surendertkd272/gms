import React, { useState, useMemo, useEffect } from 'react';
import type { Event, RegistrationRequest, ToastType, Class } from '../types';
import { PlusIcon, UserIcon, HorseIcon } from './Icons';
import { apiService } from '../services/api';

interface RegistrationProps {
  showToast: (message: string, type: ToastType) => void;
}

const Registration: React.FC<RegistrationProps> = ({ showToast }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [riderFirstName, setRiderFirstName] = useState('');
  const [riderLastName, setRiderLastName] = useState('');
  const [riderEmail, setRiderEmail] = useState('');
  const [horseName, setHorseName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
        setIsLoading(true);
        const data = await apiService.getEvents();
        setEvents(data);
        setIsLoading(false);
    };
    fetchEvents();
  }, []);

  const availableClasses = useMemo(() => {
    if (!selectedEventId) return [];
    const event = events.find(e => e.event_id === selectedEventId);
    return (event?.classes ?? []).filter(c => c.status === 'upcoming' || c.status === 'ongoing');
  }, [selectedEventId, events]);

  const selectedClass = useMemo(() => {
    return availableClasses.find(c => c.class_id === selectedClassId);
  }, [selectedClassId, availableClasses]);

  const resetForm = () => {
    setSelectedEventId('');
    setSelectedClassId('');
    setRiderFirstName('');
    setRiderLastName('');
    setRiderEmail('');
    setHorseName('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass || !riderFirstName || !riderLastName || !horseName) {
      showToast('Please fill out all required fields.', 'error');
      return;
    }
    setIsSubmitting(true);
    const registrationData: RegistrationRequest = {
      rider: {
        first_name: riderFirstName,
        last_name: riderLastName,
        contact: { email: riderEmail },
      },
      horse: { name: horseName },
      class_id: selectedClassId,
      event_type: selectedClass.type,
    };
    
    const result = await apiService.createRegistration(registrationData);
    showToast(result.message, result.success ? 'success' : 'error');
    if (result.success) {
      resetForm();
    }
    setIsSubmitting(false);
  };

  return (
    <div className="p-8 bg-gray-50 h-full overflow-y-auto">
      <div className="flex items-center gap-3 mb-6">
        <PlusIcon className="w-8 h-8"/>
        <h2 className="text-3xl font-bold">Register for an Event</h2>
      </div>
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-md">
        {isLoading ? <p>Loading events...</p> : (
            <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <h3 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4">Event Selection</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="event" className="block text-sm font-medium text-gray-700">Event</label>
                    <select id="event" value={selectedEventId} onChange={e => { setSelectedEventId(e.target.value); setSelectedClassId(''); }} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white">
                    <option value="">-- Select Event --</option>
                    {events.filter(e => (e.classes ?? []).some(c => c.status === 'upcoming' || c.status === 'ongoing')).map(e => <option key={e.event_id} value={e.event_id}>{e.name}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="class" className="block text-sm font-medium text-gray-700">Class</label>
                    <select id="class" value={selectedClassId} onChange={e => setSelectedClassId(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white" disabled={!selectedEventId}>
                    <option value="">-- Select Class --</option>
                    {availableClasses.map(c => <option key={c.class_id} value={c.class_id}>{c.category} {c.discipline} ({c.type})</option>)}
                    </select>
                </div>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4 flex items-center gap-2"><UserIcon className="w-5 h-5" /> Rider Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="riderFirstName" className="block text-sm font-medium text-gray-700">First Name</label>
                    <input type="text" id="riderFirstName" value={riderFirstName} onChange={e => setRiderFirstName(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" required/>
                </div>
                <div>
                    <label htmlFor="riderLastName" className="block text-sm font-medium text-gray-700">Last Name</label>
                    <input type="text" id="riderLastName" value={riderLastName} onChange={e => setRiderLastName(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" required/>
                </div>
                <div className="md:col-span-2">
                    <label htmlFor="riderEmail" className="block text-sm font-medium text-gray-700">Email Address</label>
                    <input type="email" id="riderEmail" value={riderEmail} onChange={e => setRiderEmail(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" />
                </div>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4 flex items-center gap-2"><HorseIcon className="w-5 h-5" /> Horse Information</h3>
                <div>
                <label htmlFor="horseName" className="block text-sm font-medium text-gray-700">Horse's Name</label>
                <input type="text" id="horseName" value={horseName} onChange={e => setHorseName(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm" required/>
                </div>
            </div>

            <div className="pt-4 text-right">
                <button type="submit" disabled={isSubmitting || !selectedClassId} className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400">
                {isSubmitting ? 'Submitting...' : 'Submit Registration'}
                </button>
            </div>
            </form>
        )}
      </div>
    </div>
  );
};

export default Registration;
