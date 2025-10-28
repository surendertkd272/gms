import React, { useState, useEffect, useMemo } from 'react';
import type { Event, Class, Entry, Rider, Horse } from '../types';
import { apiService } from '../services/api';
import { ChartBarIcon, TrophyIcon } from './Icons';

interface ReportsProps {
  onGenerateCertificates: (champion: Entry, runnerUp: Entry, classData: Class, eventData: Event) => void;
}

const Reports: React.FC<ReportsProps> = ({ onGenerateCertificates }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [horses, setHorses] = useState<Horse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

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

  const completedClasses = useMemo(() => {
    return events.flatMap(event =>
      (event.classes ?? [])
        .filter(cls => cls.status === 'completed')
        .map(cls => ({ ...cls, eventName: event.name, eventId: event.event_id }))
    );
  }, [events]);

  const selectedClassInfo = useMemo(() => {
    if (!selectedClassId) return null;
    const classData = completedClasses.find(c => c.class_id === selectedClassId);
    if (!classData) return null;

    const eventData = events.find(e => e.event_id === classData.eventId);
    if (!eventData) return null;

    const leaderboard = [...(classData.entries ?? [])]
      .filter(e => e.status === 'finished' && e.score)
      .sort((a, b) => {
        if (classData.discipline === 'show_jumping') {
          const aS = a.score!.marks.show_jumping!;
          const bS = b.score!.marks.show_jumping!;
          return aS.faults !== bS.faults ? aS.faults - bS.faults : aS.time - bS.time;
        }
        return (b.score?.calculated_percentage ?? 0) - (a.score?.calculated_percentage ?? 0);
      });
      
    return { classData, eventData, leaderboard };
  }, [selectedClassId, completedClasses, events]);

  const getRiderName = (riderId: string) => {
    const rider = riders.find(r => r.rider_id === riderId);
    return rider ? `${rider.first_name} ${rider.last_name}` : 'N/A';
  };

  const getHorseName = (horseId: string) => horses.find(h => h.horse_id === horseId)?.name ?? 'N/A';

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500">Loading reports...</div>;
  }

  return (
    <div className="flex h-full">
      <aside className="w-1/3 bg-white border-r h-full flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <ChartBarIcon className="w-6 h-6" />
            Completed Classes
          </h2>
        </div>
        <div className="flex-grow overflow-y-auto">
          {completedClasses.length > 0 ? (
            completedClasses.map(cls => (
              <button
                key={cls.class_id}
                onClick={() => setSelectedClassId(cls.class_id)}
                className={`w-full text-left p-4 border-b hover:bg-gray-50 ${selectedClassId === cls.class_id ? 'bg-blue-50' : ''}`}
              >
                <p className="font-semibold text-gray-800">{cls.category} {cls.discipline}</p>
                <p className="text-sm text-gray-500">{cls.eventName}</p>
              </button>
            ))
          ) : (
            <p className="p-4 text-sm text-gray-500">No classes have been finalized yet.</p>
          )}
        </div>
      </aside>

      <main className="w-2/3 p-8 overflow-y-auto">
        {selectedClassInfo ? (
          <div>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-3xl font-bold">{selectedClassInfo.classData.category} {selectedClassInfo.classData.discipline}</h3>
                    <p className="text-lg text-gray-600">{selectedClassInfo.eventData.name}</p>
                </div>
                {selectedClassInfo.leaderboard.length >= 2 && (
                    <button 
                        onClick={() => onGenerateCertificates(selectedClassInfo.leaderboard[0], selectedClassInfo.leaderboard[1], selectedClassInfo.classData, selectedClassInfo.eventData)}
                        className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 flex items-center gap-2"
                    >
                        <TrophyIcon className="w-5 h-5" />
                        Generate Certificates
                    </button>
                )}
            </div>
            
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-xs text-gray-700 uppercase">
                        <tr>
                            <th className="px-6 py-3 text-left">Rank</th>
                            <th className="px-6 py-3 text-left">Rider & Horse</th>
                            <th className="px-6 py-3 text-right">Final Score</th>
                        </tr>
                    </thead>
                    <tbody>
                        {selectedClassInfo.leaderboard.map((entry, index) => (
                            <tr key={entry.entry_id} className="border-b hover:bg-gray-50">
                                <td className="px-6 py-4 font-bold text-lg">{index + 1}</td>
                                <td className="px-6 py-4">
                                    <p className="font-medium text-gray-900">{getRiderName(entry.rider_id)}</p>
                                    <p className="text-gray-500">{getHorseName(entry.horse_id)}</p>
                                </td>
                                <td className="px-6 py-4 font-semibold text-right">
                                    {selectedClassInfo.classData.discipline === 'show_jumping' 
                                        ? `${entry.score?.marks.show_jumping?.faults} flt / ${entry.score?.marks.show_jumping?.time.toFixed(2)}s` 
                                        : `${entry.score?.calculated_percentage?.toFixed(2)}%`
                                    }
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

          </div>
        ) : (
          <div className="text-center text-gray-500 pt-20">
            <p>Select a completed class from the list to view the final results.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Reports;
