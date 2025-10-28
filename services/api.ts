import { Rider, Horse, Event, Class, Entry, Discipline, EventType, DressageMovement, RegistrationRequest, Score, Accreditation, ClassResults, Certificate } from '../types';
import { http } from './http';

class ApiService {
  // --- In-Memory Database ---
  private riders: Rider[] = [];
  private horses: Horse[] = [];
  private events: Event[] = [];
  private accreditations: Accreditation[] = [];
  private certificates: Certificate[] = [];

  // State setters from the main App component to trigger re-renders
  private stateSetters = {
    setRiders: (data: Rider[]) => {},
    setHorses: (data: Horse[]) => {},
    setEvents: (data: Event[]) => {},
    setAccreditations: (data: Accreditation[]) => {},
  };

  init(setters: {
    setRiders: (data: Rider[]) => void;
    setHorses: (data: Horse[]) => void;
    setEvents: (data: Event[]) => void;
    setAccreditations: (data: Accreditation[]) => void;
  }) {
    this.stateSetters = setters;
    this.loadInitialData();
  }

  private loadInitialData() {
    const initialRiders: Rider[] = [
      { rider_id: "RDR-2025-001", first_name: "Isabella", last_name: "Rossi", status: 'accredited', contact: { email: 'isabella@example.com' } },
      { rider_id: "RDR-2025-002", first_name: "Benjamin", last_name: "Carter", status: 'accredited', contact: { email: 'ben@example.com' } },
      { rider_id: "RDR-2025-003", first_name: "Chloe", last_name: "Dubois", status: 'accredited', contact: { email: 'chloe@example.com' } },
    ];
    const initialHorses: Horse[] = [
      { horse_id: "HRS-001", name: "Starlight" },
      { horse_id: "HRS-002", name: "Thunder" },
      { horse_id: "HRS-003", name: "Eclipse" },
    ];
    
    this.riders = initialRiders;
    this.horses = initialHorses;
    this.accreditations = this.riders.map((rider, index) => ({
      accreditation_id: `ACC-EVE-${String(Date.now()).slice(-6) + index}`,
      rider_id: rider.rider_id,
      qr_url: `https://tms.example.com/qr/${rider.rider_id}`,
      access_zones: ['Stables', 'Warm-up Arena'],
      issued_at: new Date().toISOString(),
      valid_till: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      photo: `https://i.pravatar.cc/150?u=${rider.rider_id}`
    }));

    const generateEntries = (class_id: string, discipline: Discipline, count: number): Entry[] => {
      const entries: Entry[] = [];
      for (let i = 0; i < count; i++) {
        const rider = this.riders[i % this.riders.length];
        const horse = this.horses[i % this.horses.length];
        const entryId = `ENT-${class_id}-${i + 1}`;
        entries.push({
          entry_id: entryId, class_id, rider_id: rider.rider_id, horse_id: horse.horse_id, start_order: i + 1, status: 'scheduled',
          score: {
            score_id: `SCR-${entryId}`, entry_id: entryId, class_id, judge_id: 'JDG-01', submitted_at: '',
            marks: {
                show_jumping: discipline === 'show_jumping' ? { faults: 0, time: 0 } : undefined,
                dressage: discipline === 'dressage' ? { movements: JSON.parse(JSON.stringify(this.getDressageTemplate())) } : undefined,
            }
          }
        });
      }
      return entries;
    };
    
    this.events = [
        {
            event_id: "EVT-2024-SGP", name: "Summer Grand Prix", venue: "Greenfield Center", start_date: "2024-07-20", end_date: "2024-07-22",
            classes: [
                { class_id: "CLS-SGP-SJ-01", event_id: "EVT-2024-SGP", discipline: "show_jumping", category: "Novice", type: 'individual', start_time: "2024-07-20T09:00:00Z", entries: generateEntries("CLS-SGP-SJ-01", "show_jumping", 3), status: 'ongoing' },
            ],
        },
        {
            event_id: "EVT-2024-NDC", name: "National Dressage Championship", venue: "Royal Arena", start_date: "2024-08-01", end_date: "2024-08-03",
            classes: [
                 { class_id: "CLS-NDC-DR-01", event_id: "EVT-2024-NDC", discipline: "dressage", category: "Elementary", type: 'individual', start_time: "2024-08-01T10:00:00Z", entries: generateEntries("CLS-NDC-DR-01", "dressage", 2), status: 'completed' },
            ],
        }
    ];
    
    this.stateSetters.setRiders([...this.riders]);
    this.stateSetters.setHorses([...this.horses]);
    this.stateSetters.setEvents([...this.events]);
    this.stateSetters.setAccreditations([...this.accreditations]);
  }
  
  // --- /registrations ---
  async createRegistration(req: RegistrationRequest): Promise<{ success: boolean; message: string }> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const newRiderId = `RDR-2025-${String(this.riders.length + 1).padStart(3, '0')}`;
    const newHorseId = `HRS-${String(this.horses.length + 1).padStart(3, '0')}`;
    const newRider: Rider = { ...req.rider, rider_id: newRiderId, status: 'registered' };
    const newHorse: Horse = { ...req.horse, horse_id: newHorseId };

    this.riders.push(newRider);
    this.horses.push(newHorse);
    
    // Auto-create accreditation record
    const { success, accreditation } = await this.createAccreditation({ rider_id: newRiderId });
    if(success) {
      newRider.status = 'accredited';
    }

    // Add entry to class
    const addEntryResult = await this.addEntriesToClass(req.class_id, [{ rider_id: newRiderId, horse_id: newHorseId, start_order: 0 }]);

    if (!addEntryResult.success) {
      return { success: false, message: addEntryResult.message || 'Failed to add entry to class.' };
    }

    this.stateSetters.setRiders([...this.riders]);
    this.stateSetters.setHorses([...this.horses]);
    
    return { success: true, message: 'Registration successful!' };
  }

  // --- /accreditations ---
  async createAccreditation(req: { rider_id: string }): Promise<{ success: boolean, accreditation?: Accreditation }> {
    await new Promise(resolve => setTimeout(resolve, 50));
    const rider = this.riders.find(r => r.rider_id === req.rider_id);
    if (!rider) return { success: false };

    const newAccreditation: Accreditation = {
      accreditation_id: `ACC-EVE-${String(Date.now()).slice(-6)}`,
      rider_id: req.rider_id,
      qr_url: `https://tms.example.com/qr/${req.rider_id}`,
      access_zones: ['Stables', 'Warm-up Arena'], // Default zones
      issued_at: new Date().toISOString(),
      valid_till: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      photo: `https://i.pravatar.cc/150?u=${req.rider_id}`
    };
    this.accreditations.push(newAccreditation);
    this.stateSetters.setAccreditations([...this.accreditations]);
    return { success: true, accreditation: newAccreditation };
  }

  async getAccreditations(): Promise<Accreditation[]> {
      await new Promise(resolve => setTimeout(resolve, 100));
      return JSON.parse(JSON.stringify(this.accreditations));
  }

  // --- /events ---
  async getEvents(): Promise<Event[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return JSON.parse(JSON.stringify(this.events));
  }

  async createEvent(eventData: Omit<Event, 'event_id' | 'classes'> & { classes: Omit<Class, 'class_id' | 'event_id' | 'entries'>[] }): Promise<{ success: boolean; message?: string }> {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newEventId = `EVT-${String(Date.now()).slice(-6)}`;
      const newEvent: Event = {
          ...eventData,
          event_id: newEventId,
          classes: eventData.classes.map((cls, i) => ({
              ...cls,
              class_id: `CLS-${newEventId}-${i}`,
              event_id: newEventId,
              entries: [],
          }))
      };
      this.events.push(newEvent);
      this.stateSetters.setEvents([...this.events]);
      return { success: true };
  }

  async updateEvent(eventData: Event): Promise<{ success: boolean; message?: string }> {
      await new Promise(resolve => setTimeout(resolve, 500));
      const eventIndex = this.events.findIndex(e => e.event_id === eventData.event_id);
      if (eventIndex === -1) return { success: false, message: 'Event not found' };

      // Preserve existing classes and their entries, only update details and add new classes
      const existingEvent = this.events[eventIndex];
      const updatedEvent: Event = {
          ...eventData,
          classes: (eventData.classes ?? []).map((cls, i) => {
              const existingClass = (existingEvent.classes ?? []).find(ec => ec.class_id === cls.class_id);
              if (existingClass) {
                  return {
                      ...existingClass,
                      ...cls,
                  };
              }
              return {
                  ...cls,
                  class_id: `CLS-${eventData.event_id}-${(existingEvent.classes ?? []).length + i}`,
                  event_id: eventData.event_id!,
                  entries: [],
              };
          })
      };

      this.events[eventIndex] = updatedEvent;
      this.stateSetters.setEvents([...this.events]);
      return { success: true };
  }

  // --- /classes ---
  async getEntriesForClass(classId: string): Promise<Entry[]> {
    await new Promise(resolve => setTimeout(resolve, 150));
    const class_ = this.events.flatMap(e => (e.classes ?? [])).find(c => c.class_id === classId);
    return class_ ? JSON.parse(JSON.stringify(class_.entries ?? [])) : [];
  }

  async addEntriesToClass(classId: string, entriesToAdd: { rider_id: string, horse_id: string, start_order: number }[]): Promise<{ success: boolean; message?: string; entries?: Entry[] }> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const targetClass = this.events.flatMap(e => (e.classes ?? [])).find(c => c.class_id === classId);
    if (!targetClass) return { success: false, message: 'Class not found.' };

    const newEntries: Entry[] = [];
    for(const entryData of entriesToAdd) {
        const entryId = `ENT-${classId}-${Date.now()}${Math.random()}`;
        const newEntry: Entry = {
          entry_id: entryId, class_id: classId, rider_id: entryData.rider_id, horse_id: entryData.horse_id,
          start_order: entryData.start_order || ((targetClass.entries ?? []).length) + 1,
          status: 'scheduled',
          score: {
            score_id: `SCR-${entryId}`, entry_id: entryId, class_id: classId, judge_id: 'JDG-01', submitted_at: '',
            marks: {
              show_jumping: targetClass.discipline === 'show_jumping' ? { faults: 0, time: 0 } : undefined,
              dressage: targetClass.discipline === 'dressage' ? { movements: JSON.parse(JSON.stringify(this.getDressageTemplate())) } : undefined,
            }
          }
        };
        (targetClass.entries ?? []).push(newEntry);
        newEntries.push(newEntry);
    }

    this.stateSetters.setEvents([...this.events]);
    return { success: true, entries: newEntries };
  }
  
  // --- /scores & /results ---
  async submitScore(classId: string, entryId: string, newScore: Score): Promise<{ success: boolean; message?: string }> {
      await new Promise(resolve => setTimeout(resolve, 200));
      const class_ = this.events.flatMap(e => (e.classes ?? [])).find(c => c.class_id === classId);
      if (!class_) return { success: false, message: 'Class not found' };
      const entry = (class_.entries ?? []).find(e => e.entry_id === entryId);
      if (!entry) return { success: false, message: 'Entry not found' };

      entry.score = newScore;
      entry.status = 'finished';

      this.stateSetters.setEvents([...this.events]);
      return { success: true };
  }
  
  async getClassResults(classId: string): Promise<ClassResults> {
    await new Promise(resolve => setTimeout(resolve, 250));
    const class_ = this.events.flatMap(e => (e.classes ?? [])).find(c => c.class_id === classId);
    if (!class_) return { class_id: classId, leaderboard: [] };

    const leaderboard = [...(class_.entries ?? [])]
      .filter(e => e.status === 'finished' && e.score)
      .sort((a, b) => {
        if (class_.discipline === 'show_jumping') {
          const aS = a.score!.marks.show_jumping!;
          const bS = b.score!.marks.show_jumping!;
          return aS.faults !== bS.faults ? aS.faults - bS.faults : aS.time - bS.time;
        }
        return (b.score?.calculated_percentage ?? 0) - (a.score?.calculated_percentage ?? 0);
      })
      .map((entry, index) => ({
        entry_id: entry.entry_id,
        rider_id: entry.rider_id,
        horse_id: entry.horse_id,
        rank: index + 1,
        score: class_.discipline === 'show_jumping'
            ? entry.score!.marks.show_jumping!.faults
            : entry.score!.calculated_percentage!,
      }));

    return { class_id: classId, leaderboard };
  }

  async finalizeClass(classId: string): Promise<{ success: boolean; message?: string, certificate_ids?: string[] }> {
      await new Promise(resolve => setTimeout(resolve, 400));
      const class_ = this.events.flatMap(e => (e.classes ?? [])).find(c => c.class_id === classId);
      if (!class_) return { success: false, message: 'Class not found' };

      if (!(class_.entries ?? []).every(e => e.status === 'finished')) {
          return { success: false, message: 'Not all participants have been scored.' };
      }

      class_.status = 'completed';

      // Generate certificates for top 2
      const results = await this.getClassResults(classId);
      const winners = results.leaderboard.slice(0, 2);
      const certificate_ids: string[] = [];

      for(const winner of winners) {
          const title = winner.rank === 1 ? 'Champion' : 'Runner-Up';
          const entry = (class_.entries ?? []).find(e => e.entry_id === winner.entry_id)!;
          const rider = this.riders.find(r => r.rider_id === entry.rider_id)!;
          const horse = this.horses.find(h => h.horse_id === entry.horse_id)!;
          const event = this.events.find(e => e.event_id === class_.event_id!)!;

          const newCert: Certificate = {
              certificate_id: `CRT-${classId}-${winner.rank}`,
              entry_id: winner.entry_id,
              class_id: classId,
              title: `${title} - ${class_.category} ${class_.discipline}`,
              rider: `${rider.first_name} ${rider.last_name}`,
              horse: horse.name,
              event: event.name!,
              score: class_.discipline === 'show_jumping'
                  ? `${entry.score!.marks.show_jumping!.faults} flt / ${entry.score!.marks.show_jumping!.time.toFixed(2)}s`
                  : `${entry.score!.calculated_percentage!.toFixed(2)}%`,
              issued_on: new Date().toISOString().split('T')[0],
          };
          // Avoid duplicates
          this.certificates = this.certificates.filter(c => c.certificate_id !== newCert.certificate_id);
          this.certificates.push(newCert);
          certificate_ids.push(newCert.certificate_id);
      }

      this.stateSetters.setEvents([...this.events]);
      return { success: true, certificate_ids };
  }
  
  // --- Other Getters ---
  async getRiders(): Promise<Rider[]> {
      await new Promise(resolve => setTimeout(resolve, 100));
      return JSON.parse(JSON.stringify(this.riders));
  }

  async getHorses(): Promise<Horse[]> {
      await new Promise(resolve => setTimeout(resolve, 100));
      return JSON.parse(JSON.stringify(this.horses));
  }
  
  // --- Helper Methods ---
  private getDressageTemplate(): DressageMovement[] {
     return [
        { id: 'm1', name: 'A-X: Enter at working trot', coefficient: 1, score: null },
        { id: 'm2', name: 'X: Halt, Salute. Proceed at working trot', coefficient: 1, score: null },
        { id: 'm3', name: 'C: Track right', coefficient: 1, score: null },
        { id: 'm4', name: 'M-X-K: Change rein', coefficient: 2, score: null },
    ];
  }

  private getAccessZonesForDiscipline(discipline: Discipline): string[] {
      const base = ['Stables', 'Warm-up Arena'];
      switch(discipline) {
          case 'dressage': return [...base, 'Dressage Arena'];
          case 'show_jumping': return [...base, 'Jumping Arena'];
          default: return base;
      }
  }
}

export const apiService = new ApiService();
