
import React, { useState, useEffect } from 'react';
import type { Event, Class, ToastType, Discipline, EventType } from '../types';
import { TrophyIcon, ChevronDownIcon, PlusIcon, XIcon } from './Icons';
import { apiService } from '../services/api.client';

interface TournamentsProps {
    showToast: (message: string, type: ToastType) => void;
}

const getTournamentStatus = (event: Event) => {
    const now = new Date();
    const startDate = new Date(event.start_date!);
    const endDate = new Date(event.end_date!);
    endDate.setHours(23, 59, 59);

    if (now < startDate) return { label: 'Upcoming', color: 'yellow' };
    if (now > endDate) return { label: 'Completed', color: 'blue' };
    return { label: 'Ongoing', color: 'green' };
};

const TournamentCard: React.FC<{ 
    event: Event; 
    onEdit: (event: Event) => void;
    onDuplicate: (event: Event) => void;
}> = ({ event, onEdit, onDuplicate }) => {
    const [isOpen, setIsOpen] = useState(true);
    const status = getTournamentStatus(event);
    const canEdit = status.label === 'Upcoming';

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="flex justify-between items-center p-4 bg-gray-50">
                <button
                    className="flex-1 flex justify-between items-center text-left hover:bg-gray-100 rounded-md px-2 py-1"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-xl font-semibold text-gray-800">{event.name}</h3>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full bg-${status.color}-100 text-${status.color}-800`}>
                                {status.label}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500">{event.venue} | {new Date(event.start_date!).toLocaleDateString()} - {new Date(event.end_date!).toLocaleDateString()}</p>
                    </div>
                    <ChevronDownIcon className={`w-6 h-6 transform transition-transform ${isOpen ? '' : '-rotate-90'}`} />
                </button>
                <div className="flex gap-2">
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            onDuplicate(event);
                        }}
                        className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-50 rounded-md"
                        title="Create a copy of this tournament"
                    >
                        Duplicate
                    </button>
                    {canEdit && (
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit(event);
                            }}
                            className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-md"
                        >
                            Edit
                        </button>
                    )}
                </div>
            </div>
            {isOpen && (
                <div className="p-4 border-t">
                    <h4 className="font-semibold mb-2">Classes ({event.classes?.length ?? 0})</h4>
                    {(event.classes ?? []).length > 0 ? (
                        <ul className="space-y-2">
                            {(event.classes ?? []).map((cls: Class) => (
                                <li key={cls.class_id} className="p-3 bg-gray-50 rounded-md flex justify-between items-center text-sm">
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {cls.category} - {cls.discipline} ({cls.type})
                                        </p>
                                        <p className="text-gray-600 text-xs">
                                            {cls.age_category} | {cls.skill_level || 'Any Level'} | 
                                            {cls.type !== 'individual' && cls.rules?.team_size ? ` Team of ${cls.rules.team_size}` : ''}
                                        </p>
                                        <p className="text-gray-600">Starts: {new Date(cls.start_time).toLocaleString()}</p>
                                    </div>
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${
                                        cls.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                                        cls.status === 'ongoing' ? 'bg-green-100 text-green-800' :
                                        'bg-yellow-100 text-yellow-800'
                                    }`}>
                                        {cls.status}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-gray-500">No classes scheduled for this event yet.</p>
                    )}
                </div>
            )}
        </div>
    );
};

const CreateTournamentWizard: React.FC<{ 
    onClose: () => void; 
    onSave: (event: Omit<Event, 'event_id' | 'classes'> & { classes: Omit<Class, 'class_id' | 'event_id' | 'entries'>[], event_id?: string }) => void;
    editEvent?: Event;
}> = ({ onClose, onSave, editEvent }) => {
    const [step, setStep] = useState(1);
    const [isDirty, setIsDirty] = useState(false);
    const [eventDetails, setEventDetails] = useState(
        editEvent 
            ? { name: editEvent.name, venue: editEvent.venue, start_date: editEvent.start_date, end_date: editEvent.end_date }
            : { name: '', venue: '', start_date: '', end_date: '' }
    );
    const [classes, setClasses] = useState<Omit<Class, 'class_id' | 'event_id' | 'entries' | 'status'>[]>(
        editEvent
            ? (editEvent.classes ?? []).map(c => ({
                discipline: c.discipline,
                category: c.category,
                type: c.type,
                start_time: c.start_time
              }))
            : []
    );

    const handleNext = () => setStep(s => s + 1);
    const handleBack = () => setStep(s => s - 1);

    const handleAddClass = () => {
        setClasses([...classes, {
            discipline: 'show_jumping',
            category: '',
            type: 'individual',
            age_category: 'Open',
            skill_level: 'novice',
            start_time: '',
            requirements: {
                min_age: 0,
                max_age: 100,
                min_experience: 0
            },
            rules: {
                team_size: 0,
                substitutes_allowed: 0,
                time_limit: 0
            }
        }]);
        setIsDirty(true);
    };
    
    const handleClassChange = (index: number, field: string, value: string) => {
        const newClasses = [...classes];
        (newClasses[index] as any)[field] = value;
        setClasses(newClasses);
        setIsDirty(true);
    };

    const handleRemoveClass = (index: number) => {
        // If editing and the class has entries, show warning
        if (editEvent && ((editEvent.classes ?? [])[index]?.entries ?? [])?.length > 0) {
            if (!confirm('This class has registered entries. Are you sure you want to remove it?')) {
                return;
            }
        }
        
        setClasses(classes.filter((_, i) => i !== index));
        setIsDirty(true);
    };

    const handleEventDetailsChange = (field: string, value: string) => {
        setEventDetails(prev => ({...prev, [field]: value}));
        setIsDirty(true);
    };

    const handleClose = () => {
        if (isDirty) {
            if (window.confirm('You have unsaved changes. Are you sure you want to close?')) {
                onClose();
            }
        } else {
            onClose();
        }
    };

    const handleSave = () => {
        // Comprehensive validation
        const errors = [];
        if (!eventDetails.name?.trim()) errors.push('Event name is required');
        if (!eventDetails.venue?.trim()) errors.push('Venue is required');
        if (!eventDetails.start_date) errors.push('Start date is required');
        if (!eventDetails.end_date) errors.push('End date is required');
        
        // Date validation
        if (eventDetails.start_date && eventDetails.end_date) {
            const start = new Date(eventDetails.start_date);
            const end = new Date(eventDetails.end_date);
            if (end < start) {
                errors.push('End date cannot be before start date');
            }
            if (start < new Date()) {
                errors.push('Start date cannot be in the past');
            }
        }

        // Class validation
        classes.forEach((cls, index) => {
            if (!cls.category?.trim()) errors.push(`Class ${index + 1}: Category is required`);
            if (!cls.start_time) errors.push(`Class ${index + 1}: Start time is required`);
            
            // Validate class time is within event dates
            if (cls.start_time && eventDetails.start_date && eventDetails.end_date) {
                const classTime = new Date(cls.start_time);
                const eventStart = new Date(eventDetails.start_date);
                const eventEnd = new Date(eventDetails.end_date);
                eventEnd.setHours(23, 59, 59);

                if (classTime < eventStart || classTime > eventEnd) {
                    errors.push(`Class ${index + 1}: Start time must be within event dates`);
                }
            }
        });

        if (errors.length > 0) {
            alert(errors.join('\n'));
            return;
        }

        onSave({ 
            ...eventDetails, 
            classes: classes.map(c => ({...c, status: 'upcoming'})),
            ...(editEvent ? { event_id: editEvent.event_id } : {})
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="text-xl font-semibold">{editEvent ? 'Edit Tournament' : 'Create New Tournament'}</h3>
                    <button onClick={handleClose}><XIcon className="w-6 h-6 text-gray-500 hover:text-gray-800" /></button>
                </div>
                
                <div className="p-6">
                    {step === 1 && (
                        <div className="space-y-4">
                            <h4 className="font-bold text-lg">Step 1: Event Details</h4>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Event Name</label>
                                <input 
                                    type="text" 
                                    value={eventDetails.name} 
                                    onChange={e => handleEventDetailsChange('name', e.target.value)} 
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Venue</label>
                                <input 
                                    type="text" 
                                    value={eventDetails.venue} 
                                    onChange={e => handleEventDetailsChange('venue', e.target.value)} 
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Start Date</label>
                                    <input 
                                        type="date" 
                                        value={eventDetails.start_date} 
                                        onChange={e => handleEventDetailsChange('start_date', e.target.value)} 
                                        className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">End Date</label>
                                    <input 
                                        type="date" 
                                        value={eventDetails.end_date} 
                                        onChange={e => handleEventDetailsChange('end_date', e.target.value)} 
                                        className="mt-1 block w-full p-2 border border-gray-300 rounded-md" 
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div>
                            <h4 className="font-bold text-lg mb-4">Step 2: Add Classes</h4>
                            <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                                {classes.map((cls, index) => (
                                    <div key={index} className="p-3 border rounded-md relative">
                                        <button onClick={() => handleRemoveClass(index)} className="absolute top-2 right-2 text-red-500 hover:text-red-700">
                                            <XIcon className="w-5 h-5"/>
                                        </button>
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-xs">Discipline</label>
                                                    <select value={cls.discipline} onChange={e => handleClassChange(index, 'discipline', e.target.value)} className="w-full p-1 border rounded bg-white">
                                                        <option value="show_jumping">Show Jumping</option>
                                                        <option value="dressage">Dressage</option>
                                                        <option value="eventing">Eventing</option>
                                                        <option value="endurance">Endurance</option>
                                                        <option value="tent_pegging">Tent Pegging</option>
                                                        <option value="hack">Hack</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-xs">Category</label>
                                                    <input type="text" value={cls.category} onChange={e => handleClassChange(index, 'category', e.target.value)} className="w-full p-1 border rounded" placeholder="e.g., Novice Dressage" />
                                                </div>
                                            </div>
                                            
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-xs">Type</label>
                                                    <select value={cls.type} onChange={e => handleClassChange(index, 'type', e.target.value)} className="w-full p-1 border rounded bg-white">
                                                        <option value="individual">Individual</option>
                                                        <option value="pair">Pair</option>
                                                        <option value="team">Team</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-xs">Age Category</label>
                                                    <select value={cls.age_category} onChange={e => handleClassChange(index, 'age_category', e.target.value)} className="w-full p-1 border rounded bg-white">
                                                        <option value="Children">Children</option>
                                                        <option value="Junior">Junior</option>
                                                        <option value="Young Rider">Young Rider</option>
                                                        <option value="Open">Open</option>
                                                        <option value="Senior">Senior</option>
                                                        <option value="Ladies">Ladies</option>
                                                        <option value="All Ages">All Ages</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-xs">Skill Level</label>
                                                    <select value={cls.skill_level} onChange={e => handleClassChange(index, 'skill_level', e.target.value)} className="w-full p-1 border rounded bg-white">
                                                        <option value="novice">Novice</option>
                                                        <option value="intermediate">Intermediate</option>
                                                        <option value="advanced">Advanced</option>
                                                        <option value="elite">Elite</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-xs">Max Participants</label>
                                                    <input type="number" value={cls.max_participants || ''} onChange={e => handleClassChange(index, 'max_participants', e.target.value)} className="w-full p-1 border rounded" placeholder="Leave empty for no limit" />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-xs">Start Time</label>
                                                    <input type="datetime-local" value={cls.start_time} onChange={e => handleClassChange(index, 'start_time', e.target.value)} className="w-full p-1 border rounded" />
                                                </div>
                                                {cls.type !== 'individual' && (
                                                    <div>
                                                        <label className="text-xs">Team Size</label>
                                                        <input type="number" value={cls.rules?.team_size || ''} onChange={e => {
                                                            const rules = { ...(cls.rules || {}), team_size: parseInt(e.target.value) };
                                                            handleClassChange(index, 'rules', JSON.stringify(rules));
                                                        }} className="w-full p-1 border rounded" min="2" />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-xs">Minimum Age</label>
                                                    <input type="number" value={cls.requirements?.min_age || ''} onChange={e => {
                                                        const requirements = { ...(cls.requirements || {}), min_age: parseInt(e.target.value) };
                                                        handleClassChange(index, 'requirements', JSON.stringify(requirements));
                                                    }} className="w-full p-1 border rounded" />
                                                </div>
                                                <div>
                                                    <label className="text-xs">Maximum Age</label>
                                                    <input type="number" value={cls.requirements?.max_age || ''} onChange={e => {
                                                        const requirements = { ...(cls.requirements || {}), max_age: parseInt(e.target.value) };
                                                        handleClassChange(index, 'requirements', JSON.stringify(requirements));
                                                    }} className="w-full p-1 border rounded" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button onClick={handleAddClass} className="mt-4 text-sm text-blue-600 hover:underline flex items-center gap-1"><PlusIcon className="w-4 h-4" /> Add Class</button>
                        </div>
                    )}
                </div>

                <div className="flex justify-between items-center p-4 border-t bg-gray-50">
                    <div>
                        {step > 1 && <button onClick={handleBack} className="px-4 py-2 text-sm text-gray-700 bg-white border rounded-md hover:bg-gray-50">Back</button>}
                    </div>
                    <div>
                        {step === 1 && <button onClick={handleNext} className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700">Next</button>}
                        {step === 2 && <button onClick={handleSave} className="px-4 py-2 text-sm text-white bg-green-600 rounded-md hover:bg-green-700">Save Tournament</button>}
                    </div>
                </div>
            </div>
        </div>
    );
};

const Tournaments: React.FC<TournamentsProps> = ({ showToast }) => {
    const [events, setEvents] = useState<Event[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<Event | undefined>();
    const [filterStatus, setFilterStatus] = useState<'all' | 'upcoming' | 'ongoing' | 'completed'>('all');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchEvents = async () => {
        setIsLoading(true);
        const data = await apiService.getEvents();
        setEvents(data);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const handleDuplicate = (event: Event) => {
        // Create a new event object with the same details but new dates
        const today = new Date();
        const startDate = new Date(event.start_date!);
        const endDate = new Date(event.end_date!);
        const daysDiff = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
        
        const newStartDate = new Date(today);
        newStartDate.setDate(today.getDate() + 7); // Schedule for next week
        const newEndDate = new Date(newStartDate);
        newEndDate.setDate(newStartDate.getDate() + daysDiff);
        
        const duplicatedEvent: Event = {
            ...event,
            name: `${event.name} (Copy)`,
            start_date: newStartDate.toISOString().split('T')[0],
            end_date: newEndDate.toISOString().split('T')[0],
            classes: (event.classes ?? []).map(cls => ({
                ...cls,
                start_time: '', // Reset start time as it needs to be rescheduled
                entries: [], // Remove entries from the duplicate
                status: 'upcoming' as const
            })) as Class[]
        };
        delete duplicatedEvent.event_id; // Remove the original event ID
        setEditingEvent(duplicatedEvent);
        setIsWizardOpen(true);
    };

    const handleSaveTournament = async (eventData: Omit<Event, 'event_id' | 'classes'> & { classes: Omit<Class, 'class_id' | 'event_id' | 'entries'>[], event_id?: string }) => {
        const result = eventData.event_id 
            ? await apiService.updateEvent(eventData as Event)
            : await apiService.createEvent(eventData);
            
        if (result.success) {
            showToast(`Tournament ${eventData.event_id ? 'updated' : 'created'} successfully!`, 'success');
            fetchEvents(); // Re-fetch all events to show the changes
        } else {
            showToast(result.message || `Failed to ${eventData.event_id ? 'update' : 'create'} tournament.`, 'error');
        }
        setEditingEvent(undefined);
        setIsWizardOpen(false);
    };
    
    return (
        <div className="p-8 bg-gray-50 h-full overflow-y-auto">
            <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <TrophyIcon className="w-8 h-8 text-yellow-500" />
                        <h2 className="text-3xl font-bold">Tournaments</h2>
                    </div>
                    <button onClick={() => setIsWizardOpen(true)} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center gap-2">
                        <PlusIcon className="w-5 h-5" />
                        Create Tournament
                    </button>
                </div>
                
                <div className="flex gap-4 items-center">
                    <div className="flex-1">
                        <input
                            type="text"
                            placeholder="Search tournaments..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-2 border rounded-md"
                        />
                    </div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as any)}
                        className="px-4 py-2 border rounded-md bg-white"
                    >
                        <option value="all">All Tournaments</option>
                        <option value="upcoming">Upcoming</option>
                        <option value="ongoing">Ongoing</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
            </div>

            {isLoading ? <p>Loading tournaments...</p> : (
                <div className="space-y-6">
                    {events.length > 0 ? events
                        .filter(event => {
                            const status = getTournamentStatus(event).label.toLowerCase();
                            if (filterStatus !== 'all' && status !== filterStatus) return false;
                            
                            if (searchTerm) {
                                const searchLower = searchTerm.toLowerCase();
                                return (
                                    event.name?.toLowerCase().includes(searchLower) ||
                                    event.venue?.toLowerCase().includes(searchLower) ||
                                    (event.classes ?? []).some(cls =>
                                        cls.category.toLowerCase().includes(searchLower) ||
                                        cls.discipline.toLowerCase().includes(searchLower)
                                    )
                                );
                            }
                            return true;
                        })
                        .sort((a, b) => new Date(a.start_date!).getTime() - new Date(b.start_date!).getTime())
                        .map(event => (
                            <TournamentCard 
                                key={event.event_id} 
                                event={event} 
                                onEdit={(event) => {
                                    setEditingEvent(event);
                                    setIsWizardOpen(true);
                                }}
                                onDuplicate={handleDuplicate}
                            />
                        )) : (
                            <p className="text-center text-gray-500">
                                {searchTerm || filterStatus !== 'all'
                                    ? "No tournaments match your search criteria."
                                    : "No tournaments found. Create one to get started!"}
                            </p>
                        )}
                </div>
            )}

            {isWizardOpen && (
                <CreateTournamentWizard 
                    onClose={() => {
                        setIsWizardOpen(false);
                        setEditingEvent(undefined);
                    }} 
                    onSave={handleSaveTournament}
                    editEvent={editingEvent}
                />
            )}
        </div>
    );
};

export default Tournaments;