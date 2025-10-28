import React, { useState, useMemo, useEffect } from 'react';
import type { ToastType, Event, Class, Entry, Score, Rider, Horse } from '../types';
import { TrophyIcon } from './Icons';
import { apiService } from '../services/api.client';

interface ScoringProps {
  showToast: (message: string, type: ToastType) => void;
}

const Scoring: React.FC<ScoringProps> = ({ showToast }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [horses, setHorses] = useState<Horse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  
  const ongoingEvents = useMemo(() => events.filter(e => (e.classes ?? []).some(c => c.status === 'ongoing')), [events]);
  const selectedEvent = useMemo(() => events.find(e => e.event_id === selectedEventId), [events, selectedEventId]);
  const availableClasses = useMemo(() => (selectedEvent?.classes ?? []).filter(c => c.status === 'ongoing'), [selectedEvent]);
  const selectedClass = useMemo(() => availableClasses.find(c => c.class_id === selectedClassId), [availableClasses, selectedClassId]);
  
  useEffect(() => {
    const fetchData = async () => {
        setIsLoading(true);
        const [eventsData, ridersData, horsesData] = await Promise.all([
            apiService.getEvents(),
            apiService.getRiders(),
            apiService.getHorses(),
        ]);
        setEvents(eventsData);
        setRiders(ridersData);
        setHorses(horsesData);
        setIsLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    setSelectedClassId(null);
    setActiveEntryId(null);
  }, [selectedEventId]);
  
  useEffect(() => {
    setActiveEntryId(null);
  }, [selectedClassId]);

  const getRiderName = (riderId: string) => {
    const rider = riders.find(r => r.rider_id === riderId);
    return rider ? `${rider.first_name} ${rider.last_name}` : 'Unknown Rider';
  };

  const getHorseName = (horseId: string) => horses.find(h => h.horse_id === horseId)?.name ?? 'Unknown Horse';
  
  const handleScoreChange = (entry: Entry, updatedMarks: Score['marks']) => {
    if (!entry.score || !selectedClass) return;
    
    // This calculation logic would live on the backend, but we simulate it here.
    let calculated_percentage;
    if (selectedClass.discipline === 'dressage' && updatedMarks.dressage) {
        const movements = updatedMarks.dressage.movements;
        const validScores = movements.filter(m => m.score !== null && !m.error);
        const totalPossible = validScores.reduce((sum, m) => sum + (10 * m.coefficient), 0);
        const totalAchieved = validScores.reduce((sum, m) => sum + (m.score! * m.coefficient), 0);
        calculated_percentage = totalPossible > 0 ? parseFloat(((totalAchieved / totalPossible) * 100).toFixed(2)) : 0;
    }

    const updatedScore: Score = { ...entry.score, marks: updatedMarks, calculated_percentage };
    
    // Update local state immediately for snappy UI
    const updatedEntries = (selectedClass.entries ?? []).map(e => e.entry_id === entry.entry_id ? {...e, score: updatedScore} : e);
    const updatedClass = {...selectedClass, entries: updatedEntries};
    const updatedEvent = {...selectedEvent!, classes: (selectedEvent!.classes ?? []).map(c => c.class_id === selectedClassId ? updatedClass : c)};
    setEvents(events.map(e => e.event_id === selectedEventId ? updatedEvent : e));
  };
  
  const handleSubmit = async (entry: Entry) => {
      if (selectedClass?.discipline === 'dressage') {
          const hasErrors = entry.score?.marks.dressage?.movements.some(m => m.error || m.score === null);
          if (hasErrors) {
              showToast('Correct all errors before submitting.', 'error');
              return;
          }
      }
      const finalScore: Score = { ...entry.score!, submitted_at: new Date().toISOString() };
      const result = await apiService.submitScore(entry.class_id, entry.entry_id, finalScore);

      if (result.success) {
          const updatedEvents = await apiService.getEvents();
          setEvents(updatedEvents);
          showToast(`Score for ${getRiderName(entry.rider_id)} submitted.`, 'success');
      } else {
          showToast(result.message || 'Failed to submit score.', 'error');
      }
  };

  const handleFinalize = async () => {
      if (!selectedEventId || !selectedClassId) return;
      
      const result = await apiService.finalizeClass(selectedClassId);
      if (result.success) {
          const updatedEvents = await apiService.getEvents();
          setEvents(updatedEvents);
          setSelectedClassId(null);
          setSelectedEventId(null);
          showToast(`Class finalized! View results in the Reports section.`, 'success');
      } else {
          showToast(result.message || 'Failed to finalize class.', 'error');
      }
  };

  const allScored = (selectedClass?.entries ?? []).every(e => e.status === 'finished');

  if (isLoading) {
      return <div className="p-8 text-center text-gray-500">Loading scoring data...</div>
  }

  return (
    <div className="p-8 flex flex-col h-full bg-gray-50">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold">Live Scoring</h2>
          <p className="text-gray-500">Select an event and class to begin scoring.</p>
        </div>
        <div className="flex gap-4">
            <select value={selectedEventId ?? ''} onChange={e => setSelectedEventId(e.target.value)} className="w-64 p-2 border rounded bg-white shadow-sm">
                <option value="" disabled>-- Select Event --</option>
                {ongoingEvents.map(e => <option key={e.event_id} value={e.event_id}>{e.name}</option>)}
            </select>
            <select value={selectedClassId ?? ''} onChange={e => setSelectedClassId(e.target.value)} className="w-64 p-2 border rounded bg-white shadow-sm" disabled={!selectedEventId}>
                <option value="" disabled>-- Select Class --</option>
                {availableClasses.map(c => <option key={c.class_id} value={c.class_id}>{c.category} {c.discipline}</option>)}
            </select>
        </div>
      </div>
     
      {selectedClass ? (
        <>
            {allScored && (
                 <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6 flex justify-between items-center">
                     <p className="font-bold">Scoring Complete for "{selectedClass.category} {selectedClass.discipline}". You can now finalize results.</p>
                    <button onClick={handleFinalize} className="bg-green-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-600">
                        Finalize & View Reports
                    </button>
                </div>
            )}
            <div className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-8 overflow-hidden">
                <div className="lg:col-span-2 bg-white rounded-lg shadow-md flex flex-col overflow-hidden">
                    <h3 className="p-4 text-xl font-semibold border-b">Start List: {selectedClass.category}</h3>
                    <div className="overflow-y-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 sticky top-0">
                                <tr>
                                    <th className="px-6 py-3">Rider & Horse</th>
                                    {selectedClass.discipline === 'show_jumping' && <><th className="px-6 py-3">Faults</th><th className="px-6 py-3">Time</th></>}
                                    <th className="px-6 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(selectedClass.entries ?? []).map(entry => (
                                    <React.Fragment key={entry.entry_id}>
                                        <tr className={`${activeEntryId === entry.entry_id ? 'bg-blue-50' : ''}`}>
                                            <td className="px-6 py-4 font-medium text-gray-900">{getRiderName(entry.rider_id)}<span className="block text-gray-500 font-normal">{getHorseName(entry.horse_id)}</span></td>
                                            {selectedClass.discipline === 'show_jumping' && (
                                                <>
                                                    <td className="px-6 py-4"><input type="number" min="0" value={entry.score?.marks.show_jumping?.faults ?? ''} onChange={e => handleScoreChange(entry, { show_jumping: { ...entry.score?.marks.show_jumping!, faults: parseInt(e.target.value) || 0 }})} className="w-20 p-1 border rounded" disabled={entry.status === 'finished'} /></td>
                                                    <td className="px-6 py-4"><input type="number" min="0" step="0.01" value={entry.score?.marks.show_jumping?.time ?? ''} onChange={e => handleScoreChange(entry, { show_jumping: { ...entry.score?.marks.show_jumping!, time: parseFloat(e.target.value) || 0 }})} className="w-24 p-1 border rounded" disabled={entry.status === 'finished'}/></td>
                                                </>
                                            )}
                                            <td className="px-6 py-4">
                                                {entry.status === 'finished' ? <span className="text-green-600 font-bold">Scored</span> : (
                                                    <>
                                                        {selectedClass.discipline === 'dressage' && <button onClick={() => setActiveEntryId(entry.entry_id === activeEntryId ? null : entry.entry_id)} className="text-blue-600 hover:underline">{activeEntryId === entry.entry_id ? 'Hide' : 'Enter Scores'}</button>}
                                                        <button onClick={() => handleSubmit(entry)} className="ml-4 bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600">Submit</button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                        {activeEntryId === entry.entry_id && selectedClass.discipline === 'dressage' && (
                                            <tr className="bg-gray-50"><td colSpan={2} className="p-4">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                                                    {entry.score?.marks.dressage?.movements.map(m => (
                                                        <div key={m.id} className="grid grid-cols-3 items-center gap-2">
                                                            <div className="col-span-2 text-xs">{m.name} (x{m.coefficient})</div>
                                                            <div>
                                                                <input type="number" min="0" max="10" step="0.5" value={m.score ?? ''}
                                                                    onChange={e => {
                                                                        const newScore = parseFloat(e.target.value);
                                                                        const newMovements = entry.score?.marks.dressage?.movements.map(mov => mov.id === m.id ? { ...mov, score: isNaN(newScore) ? null : newScore, error: (newScore < 0 || newScore > 10) ? '0-10' : undefined } : mov);
                                                                        handleScoreChange(entry, { dressage: { movements: newMovements! } });
                                                                    }}
                                                                    className={`w-full p-1 border rounded text-sm ${m.error ? 'border-red-500' : 'border-gray-300'}`}
                                                                    disabled={entry.status === 'finished'}
                                                                />
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </td></tr>
                                        )}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                {/* Live Scoreboard */}
                <div className="bg-white rounded-lg shadow-md flex flex-col overflow-hidden">
                    <h3 className="p-4 text-xl font-semibold border-b">Live Scoreboard</h3>
                    <div className="overflow-y-auto">
                        <table className="w-full text-sm">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 sticky top-0"><tr><th className="px-6 py-3">Rank</th><th className="px-6 py-3">Rider</th><th className="px-6 py-3">Score</th></tr></thead>
                            <tbody>
                                {[...(selectedClass.entries ?? [])].filter(e => e.status === 'finished')
                                    .sort((a, b) => {
                                        if (selectedClass.discipline === 'show_jumping') {
                                            const aS = a.score!.marks.show_jumping!; const bS = b.score!.marks.show_jumping!;
                                            return aS.faults !== bS.faults ? aS.faults - bS.faults : aS.time - bS.time;
                                        }
                                        return (b.score?.calculated_percentage ?? 0) - (a.score?.calculated_percentage ?? 0);
                                    }).map((entry, index) => (
                                    <tr key={entry.entry_id}>
                                        <td className="px-6 py-4 font-bold text-lg">{index + 1}</td>
                                        <td className="px-6 py-4 font-medium">{getRiderName(entry.rider_id)}</td>
                                        <td className="px-6 py-4 font-semibold">
                                            {selectedClass.discipline === 'show_jumping' ? `${entry.score?.marks.show_jumping?.faults} flt / ${entry.score?.marks.show_jumping?.time.toFixed(2)}s` : `${entry.score?.calculated_percentage?.toFixed(2)}%`}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
      ) : (
        <div className="flex-grow flex items-center justify-center bg-white rounded-lg shadow-md mt-6">
            <div className="text-center text-gray-500 p-8">
                <TrophyIcon className="w-16 h-16 mx-auto text-gray-300" />
                <h3 className="mt-4 text-xl font-semibold">No Class Selected</h3>
                <p className="mt-2 text-sm">Please select an ongoing event and class to begin.</p>
            </div>
        </div>
      )}
    </div>
  );
};

export default Scoring;
