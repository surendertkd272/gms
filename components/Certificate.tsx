import React, { useRef } from 'react';
import type { Entry, Class, Event, Rider, Horse } from '../types';
import { TrophyIcon } from './Icons';

interface CertificateProps {
  champion: Entry;
  runnerUp: Entry;
  class: Class;
  event: Event;
  // These props would be passed down from App.tsx which holds the central state
  riders: Rider[];
  horses: Horse[];
}


const Certificate: React.FC<CertificateProps> = (props) => {
  const printAreaRef = useRef<HTMLDivElement>(null);
  
  const getRider = (riderId: string) => props.riders.find(r => r.rider_id === riderId);
  const getHorse = (horseId: string) => props.horses.find(h => h.horse_id === horseId);

  const handlePrint = () => {
    const printContents = printAreaRef.current?.innerHTML;
    if (printContents) {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        alert('Could not open print window. Please disable pop-up blockers.');
        return;
      }
      
      const styles = `
        <style>
          @import url('https://rsms.me/inter/inter.css');
          body { font-family: 'Inter', sans-serif; }
          .certificate { border: 10px solid #a855f7; padding: 2rem; width: 10.5in; height: 7.5in; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box; background-color: white; color: black; }
          .certificate-container { display: flex; justify-content: center; align-items: center; padding: 2rem; background-color: #f3f4f6; }
          @media print {
            @page { size: landscape; margin: 0; }
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .no-print { display: none; }
            .certificate-container { page-break-after: always; }
          }
        </style>
        <script src="https://cdn.tailwindcss.com"></script>
      `;

      printWindow.document.write(`<html><head><title>Print Certificates</title>${styles}</head><body>${printContents}</body></html>`);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  };

  const CertificateLayout = ({ entry, rank }: { entry: Entry, rank: 'Champion' | 'Runner-Up' }) => {
      const rider = getRider(entry.rider_id);
      const horse = getHorse(entry.horse_id);
      
      return (
        <div className="certificate-container">
            <div className="certificate">
              <header className="text-center">
                  <h1 className="text-4xl font-bold text-purple-800">Certificate of Achievement</h1>
                  <p className="text-lg text-gray-600">{props.event.name}</p>
              </header>
              <main className="text-center my-8">
                <p className="text-xl mb-4">This certificate is proudly presented to</p>
                <h2 className="text-5xl font-extrabold text-blue-700 tracking-wider my-4" style={{ fontFamily: 'Georgia, serif'}}>{rider ? `${rider.first_name} ${rider.last_name}` : 'N/A'}</h2>
                <p className="text-lg">riding</p>
                <p className="text-2xl font-semibold">{horse?.name ?? 'N/A'}</p>
                <p className="text-xl mt-4">for outstanding performance in the</p>
                <p className="text-2xl font-semibold my-2">{props.class.category} {props.class.discipline}</p>
                <div className="flex justify-center items-center my-6 gap-2 text-yellow-500">
                    <TrophyIcon className="w-12 h-12"/>
                    <p className="text-4xl font-bold">{rank}</p>
                </div>
              </main>
              <footer className="flex justify-between items-center text-sm">
                <div><p className="font-semibold border-t-2 border-gray-700 pt-1">Event Director</p></div>
                <div><p className="font-semibold">{new Date().toLocaleDateString()}</p></div>
                <div><p className="font-semibold border-t-2 border-gray-700 pt-1">Head Judge</p></div>
              </footer>
            </div>
        </div>
      );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6 no-print">
        <h2 className="text-3xl font-bold">Generated Certificates</h2>
        <button
          onClick={handlePrint}
          className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
        >
          Print Certificates
        </button>
      </div>
      <div ref={printAreaRef}>
        <CertificateLayout entry={props.champion} rank="Champion" />
        <CertificateLayout entry={props.runnerUp} rank="Runner-Up" />
      </div>
    </div>
  );
};

export default Certificate;
