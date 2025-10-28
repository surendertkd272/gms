import React, { useState, useEffect } from 'react';
import type { Rider, Accreditation, AppView } from '../types';
import { UsersIcon, TemplateIcon, GenerateIdIcon } from './Icons';
import DataViewer from './DataViewer';
import { apiService } from '../services/api.client';

interface DataUploaderProps {
  setView: (view: AppView) => void;
}

const DataUploader: React.FC<DataUploaderProps> = ({ setView }) => {
  const [riders, setRiders] = useState<Rider[]>([]);
  const [accreditations, setAccreditations] = useState<Accreditation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const ridersData = await apiService.getRiders();
      const accreditationsData = await apiService.getAccreditations();
      setRiders(ridersData);
      setAccreditations(accreditationsData);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  return (
    <div className="h-full flex flex-col">
        <div className="p-8 border-b bg-white">
            <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
                <h2 className="text-2xl font-semibold flex items-center gap-3">
                  <UsersIcon className="w-8 h-8"/>
                  Participants & Accreditation
                </h2>
                <div className="flex items-center gap-2">
                    <button onClick={() => setView('templates')} className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition-colors text-sm flex items-center gap-2">
                        <TemplateIcon className="w-5 h-5"/>
                        ID Template Designer
                    </button>
                    <button onClick={() => setView('generate')} className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 transition-colors text-sm flex items-center gap-2">
                        <GenerateIdIcon className="w-5 h-5"/>
                        Generate ID Cards
                    </button>
                </div>
            </div>
            <p className="text-gray-600">View all registered riders and their accreditation status. New participants registered for events will appear here automatically.</p>
        </div>
        <div className="flex-grow overflow-y-auto">
            {isLoading ? (
                <div className="p-8 text-center text-gray-500">Loading participant data...</div>
            ) : (
                <DataViewer riders={riders} accreditations={accreditations} />
            )}
        </div>
    </div>
  );
};

export default DataUploader;
