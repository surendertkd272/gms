import React from 'react';
import type { Rider, Accreditation } from '../types';

interface DataViewerProps {
  riders: Rider[];
  accreditations: Accreditation[];
}

const DataViewer: React.FC<DataViewerProps> = ({ riders, accreditations }) => {
  if (riders.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        <p>No rider data to display. Register a participant for an event to see them here.</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h3 className="text-xl font-semibold mb-4">Master Rider List ({riders.length} records)</h3>
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3">Rider ID</th>
              <th scope="col" className="px-6 py-3">Name</th>
              <th scope="col" className="px-6 py-3">Status</th>
              <th scope="col" className="px-6 py-3">Accreditation ID</th>
              <th scope="col" className="px-6 py-3">Access Zones</th>
              <th scope="col" className="px-6 py-3">Contact</th>
            </tr>
          </thead>
          <tbody>
            {riders.map(rider => {
              const accreditation = accreditations.find(acc => acc.rider_id === rider.rider_id);
              return (
                <tr key={rider.rider_id} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-xs">{rider.rider_id}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{`${rider.first_name} ${rider.last_name}`}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${rider.status === 'accredited' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {rider.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">{accreditation?.accreditation_id || 'N/A'}</td>
                  <td className="px-6 py-4">{accreditation?.access_zones?.join(', ') || 'N/A'}</td>
                  <td className="px-6 py-4">{rider.contact?.email || 'N/A'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataViewer;
