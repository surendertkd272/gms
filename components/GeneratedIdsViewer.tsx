import React, { useRef, useState } from 'react';
import type { Template, ToastType } from '../types';
import IdCardPreview from './IdCardPreview';

// FIX: Define a local DisplayRecord type for the 'records' prop, as AccreditationRecord does not exist.
// This generic record is suitable for the combined data passed from App.tsx.
interface DisplayRecord {
  id: string;
  name: string;
  [key: string]: any;
}

interface GeneratedIdsViewerProps {
  templates: Template[];
  records: DisplayRecord[];
  showToast: (message: string, type: ToastType) => void;
}

const GeneratedIdsViewer: React.FC<GeneratedIdsViewerProps> = ({ templates, records, showToast }) => {
  const printAreaRef = useRef<HTMLDivElement>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');

  const selectedTemplate = templates.find(t => t.id === selectedTemplateId);

  const handlePrint = () => {
    const printContents = printAreaRef.current?.innerHTML;
    if (printContents) {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        showToast('Could not open print window. Please disable pop-up blockers.', 'error');
        return;
      }
      printWindow.document.write(`<html><head><title>Print IDs</title><script src="https://cdn.tailwindcss.com"></script></head><body>${printContents}</body></html>`);
      printWindow.document.close();
      printWindow.focus();
      // Use timeout to ensure styles are loaded
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  };
  
  if (templates.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Please design a template first on the 'Template Designer' page.</p>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="p-8 text-center">
        {/* FIX: Updated the "no data" message to be more accurate in the current application flow. */}
        <p className="text-gray-500">No data available. Register a participant to generate an ID.</p>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-100">
        <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold">Generated ID Cards ({records.length})</h2>
            <div className="flex items-center gap-4">
              <select 
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="p-2 border border-gray-300 rounded-md bg-white"
              >
                <option value="" disabled>-- Select a Template --</option>
                {templates.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              <button 
                onClick={handlePrint} 
                disabled={!selectedTemplate}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors disabled:bg-gray-400"
              >
                  Print All
              </button>
            </div>
        </div>

      {selectedTemplate ? (
        <div ref={printAreaRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {records.map(record => (
            <div key={record.id} className="break-inside-avoid">
              <IdCardPreview template={selectedTemplate} record={record} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-500">
            <p>Please select a template from the dropdown to view and print the ID cards.</p>
        </div>
      )}
    </div>
  );
};

export default GeneratedIdsViewer;