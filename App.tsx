import React, { useState, useMemo } from 'react';
// FIX: Changed to a value import to allow access to TemplateFieldType enum members.
import { TemplateFieldType, type AppView, type UserRole, type ToastState, type Event, type Rider, type Horse, type Template, type Score, type RegistrationRequest, type Accreditation, type Class, type Entry } from './types';

// Components
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import DataUploader from './components/DataUploader';
import TemplateDesigner from './components/TemplateDesigner';
import GeneratedIdsViewer from './components/GeneratedIdsViewer';
import Scoring from './components/Scoring';
import Tournaments from './components/Tournaments';
import Admin from './components/Admin';
import Registration from './components/Registration';
import Certificate from './components/Certificate';
import Toast from './components/Toast';
import Reports from './components/Reports';

// API Service (client)
import { apiService } from './services/api.client';

// Initial data for templates, as it's not provided in mockData
const initialTemplatesData: Template[] = [
  {
    id: 'template-1',
    name: 'Official Athlete Pass',
    backgroundImage: 'https://i.imgur.com/Vb8Xff4.png', // A subtle background image
    width: 323,
    height: 204,
    fields: [
      // FIX: Used TemplateFieldType enum for type safety, resolving "is not assignable to type 'TemplateFieldType'" errors.
      { id: 'f1', type: TemplateFieldType.PHOTO, x: 20, y: 50, width: 75, height: 90, fontSize: 14, fontWeight: 'normal', textAlign: 'left', color: '#000', fontFamily: 'Arial', paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 },
      { id: 'f2', type: TemplateFieldType.NAME, x: 110, y: 60, width: 190, height: 25, fontSize: 20, fontWeight: 'bold', textAlign: 'left', color: '#002244', fontFamily: 'Helvetica', paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 },
      { id: 'f3', type: TemplateFieldType.ROLE, x: 110, y: 90, width: 190, height: 20, fontSize: 14, fontWeight: 'normal', textAlign: 'left', color: '#333', fontFamily: 'Helvetica', paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 },
      { id: 'f4', type: TemplateFieldType.EVENT, x: 20, y: 160, width: 200, height: 20, fontSize: 12, fontWeight: 'normal', textAlign: 'left', color: '#555', fontFamily: 'Arial', paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 },
      { id: 'f5', type: TemplateFieldType.QR_CODE, x: 230, y: 130, width: 60, height: 60, fontSize: 14, fontWeight: 'normal', textAlign: 'left', color: '#000', fontFamily: 'Arial', paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }
    ]
  }
];

const permissions: Record<AppView, Array<UserRole['name']>> = {
  dashboard: ['Super Admin', 'Admin', 'Manager', 'Judge'],
  tournaments: ['Super Admin', 'Admin', 'Manager'],
  participants: ['Super Admin', 'Admin', 'Manager'],
  templates: ['Super Admin', 'Admin'],
  generate: ['Super Admin', 'Admin', 'Manager'],
  scoring: ['Super Admin', 'Admin', 'Judge'],
  reports: ['Super Admin', 'Admin', 'Manager'],
  admin: ['Super Admin'],
  registration: ['Super Admin', 'Admin', 'Manager', 'Judge'], // Allow anyone to register
  certificate: ['Super Admin', 'Admin', 'Manager'],
};

const App: React.FC = () => {
  // --- State Management ---
  const [view, setView] = useState<AppView>('dashboard');
  const [role, setRole] = useState<UserRole['name']>('Admin');
  const [toast, setToast] = useState<ToastState | null>(null);

  // State for certificate view
  const [certificateData, setCertificateData] = useState<{ champion: Entry, runnerUp: Entry, class: Class, event: Event } | null>(null);

  // This is the "mock backend" state. The API service will interact with these setters.
  const [events, setEvents] = useState<Event[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [horses, setHorses] = useState<Horse[]>([]);
  const [accreditations, setAccreditations] = useState<Accreditation[]>([]);
  const [templates, setTemplates] = useState<Template[]>(initialTemplatesData);
  
  // Fetch initial data
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsData, ridersData, horsesData, accreditationsData] = await Promise.all([
          apiService.getEvents(),
          apiService.getRiders(),
          apiService.getHorses(),
          apiService.getAccreditations()
        ]);
        
        setEvents(eventsData);
        setRiders(ridersData);
        setHorses(horsesData);
        setAccreditations(accreditationsData);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    };
    
    fetchData();
  }, []);

  const showToast = (message: string, type: ToastState['type']) => {
    setToast({ message, type });
  };

  // --- Handlers ---
  const handleSetView = (newView: AppView) => {
    if (newView !== 'certificate') {
      setCertificateData(null);
    }
    setView(newView);
  }

  const handleGenerateCertificates = (champion: Entry, runnerUp: Entry, classData: Class, eventData: Event) => {
    setCertificateData({ champion, runnerUp, class: classData, event: eventData });
    setView('certificate');
  }

  // --- Derived State & Render Logic ---
  const combinedRecords = useMemo(() => {
    return riders.map(rider => {
      const accreditation = accreditations.find(acc => acc.rider_id === rider.rider_id);
      return {
        id: rider.rider_id,
        name: `${rider.first_name} ${rider.last_name}`,
        role: 'Athlete',
        accessAreas: accreditation?.access_zones?.join(', ') || 'N/A',
        event: 'Grand Prix 2024', // Sample data
        photo: accreditation?.photo,
        ...rider,
        ...accreditation,
      };
    });
  }, [riders, accreditations]);

  const renderView = () => {
    if (view === 'certificate' && certificateData) {
      return <Certificate {...certificateData} riders={riders} horses={horses} />;
    }

    switch (view) {
      case 'dashboard':
        // FIX: The prop 'role' expected the full UserRole object, but we pass a string.
        // The fix is applied in Dashboard.tsx to expect UserRole['name'], resolving the errors here.
        return <Dashboard setView={handleSetView} role={role} />;
      case 'tournaments':
        return <Tournaments showToast={showToast} />;
      case 'participants':
        return <DataUploader setView={handleSetView} />;
      case 'templates':
        return <TemplateDesigner templates={templates} setTemplates={setTemplates} showToast={showToast} />;
      case 'generate':
        return <GeneratedIdsViewer templates={templates} records={combinedRecords} showToast={showToast} />;
      case 'scoring':
        return <Scoring showToast={showToast} />;
      case 'registration':
        return <Registration showToast={showToast} />;
      case 'admin':
        return <Admin showToast={showToast}/>;
      case 'reports':
        return <Reports onGenerateCertificates={handleGenerateCertificates} />;
      default:
        // FIX: The prop 'role' expected the full UserRole object, but we pass a string.
        // The fix is applied in Dashboard.tsx to expect UserRole['name'], resolving the errors here.
        return <Dashboard setView={handleSetView} role={role} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      <Sidebar currentView={view} setView={handleSetView} role={role} setRole={setRole} permissions={permissions} />
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          {renderView()}
        </div>
      </main>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default App;
