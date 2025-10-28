// Server-side API implementation
import { Rider, Horse, Event, Class, Entry, Discipline, EventType, DressageMovement, RegistrationRequest, Score, Accreditation, ClassResults, Certificate } from '../types';

class InMemoryDatabase {
  private static instance: InMemoryDatabase;
  
  private riders: Rider[] = [];
  private horses: Horse[] = [];
  private events: Event[] = [];
  private accreditations: Accreditation[] = [];
  private certificates: Certificate[] = [];

  private constructor() {
    this.loadInitialData();
  }

  static getInstance(): InMemoryDatabase {
    if (!InMemoryDatabase.instance) {
      InMemoryDatabase.instance = new InMemoryDatabase();
    }
    return InMemoryDatabase.instance;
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
          entry_id: entryId,
          class_id,
          rider_id: rider.rider_id,
          horse_id: horse.horse_id,
          start_order: i + 1,
          status: 'scheduled',
          score: {
            score_id: `SCR-${entryId}`,
            entry_id: entryId,
            class_id,
            judge_id: 'JDG-01',
            submitted_at: '',
            marks: {
              show_jumping: discipline === 'show_jumping' ? { faults: 0, time: 0 } : undefined,
              dressage: discipline === 'dressage' ? { movements: this.getDressageTemplate() } : undefined,
            }
          }
        });
      }
      return entries;
    };
    
    this.events = [
      {
        event_id: "EVT-2024-SGP",
        name: "Summer Grand Prix",
        venue: "Greenfield Center",
        start_date: "2024-07-20",
        end_date: "2024-07-22",
        classes: [
          {
            class_id: "CLS-SGP-SJ-01",
            event_id: "EVT-2024-SGP",
            discipline: "show_jumping",
            category: "Novice",
            type: 'individual',
            start_time: "2024-07-20T09:00:00Z",
            entries: generateEntries("CLS-SGP-SJ-01", "show_jumping", 3),
            status: 'ongoing'
          },
        ],
      },
      {
        event_id: "EVT-2024-NDC",
        name: "National Dressage Championship",
        venue: "Royal Arena",
        start_date: "2024-08-01",
        end_date: "2024-08-03",
        classes: [
          {
            class_id: "CLS-NDC-DR-01",
            event_id: "EVT-2024-NDC",
            discipline: "dressage",
            category: "Elementary",
            type: 'individual',
            start_time: "2024-08-01T10:00:00Z",
            entries: generateEntries("CLS-NDC-DR-01", "dressage", 2),
            status: 'completed'
          },
        ],
      }
    ];
  }

  private getDressageTemplate(): DressageMovement[] {
    return [
      { id: 'm1', name: 'A-X: Enter at working trot', coefficient: 1, score: null },
      { id: 'm2', name: 'X: Halt, Salute. Proceed at working trot', coefficient: 1, score: null },
      { id: 'm3', name: 'C: Track right', coefficient: 1, score: null },
      { id: 'm4', name: 'M-X-K: Change rein', coefficient: 2, score: null },
    ];
  }

  // Database operations
  getEvents(): Event[] {
    return JSON.parse(JSON.stringify(this.events));
  }

  createEvent(eventData: Omit<Event, 'event_id' | 'classes'> & { classes: Omit<Class, 'class_id' | 'event_id' | 'entries'>[] }): Event {
    const newEventId = `EVT-${String(Date.now()).slice(-6)}`;
    const newEvent: Event = {
      ...eventData,
      event_id: newEventId,
      classes: eventData.classes.map((cls, i) => ({
        ...cls,
        class_id: `CLS-${newEventId}-${i}`,
        event_id: newEventId,
        entries: [],
        status: 'upcoming'
      }))
    };
    this.events.push(newEvent);
    return newEvent;
  }

  updateEvent(eventData: Event): Event {
    const index = this.events.findIndex(e => e.event_id === eventData.event_id);
    if (index === -1) throw new Error('Event not found');
    
    this.events[index] = eventData;
    return eventData;
  }

  getRiders(): Rider[] {
    return JSON.parse(JSON.stringify(this.riders));
  }

  getHorses(): Horse[] {
    return JSON.parse(JSON.stringify(this.horses));
  }

  getAccreditations(): Accreditation[] {
    return JSON.parse(JSON.stringify(this.accreditations));
  }
  // --- Class entries ---
  getEntriesForClass(classId: string): Entry[] {
    const cls = this.events.flatMap(e => e.classes ?? []).find(c => c.class_id === classId);
    return cls ? JSON.parse(JSON.stringify(cls.entries || [])) : [];
  }

  addEntriesToClass(classId: string, entriesToAdd: { rider_id: string, horse_id: string, start_order?: number }[]): { success: boolean; message?: string; entries?: Entry[] } {
    const cls = this.events.flatMap(e => e.classes ?? []).find(c => c.class_id === classId);
    if (!cls) return { success: false, message: 'Class not found' };

    const newEntries: Entry[] = entriesToAdd.map((entryData, idx) => {
      const entryId = `ENT-${classId}-${Date.now()}-${Math.floor(Math.random()*10000)}`;
      return {
        entry_id: entryId,
        class_id: classId,
        rider_id: entryData.rider_id,
        horse_id: entryData.horse_id,
        start_order: entryData.start_order ?? ((cls!.entries?.length ?? 0) + idx + 1),
        status: 'scheduled',
        score: {
          score_id: `SCR-${entryId}`,
          entry_id: entryId,
          class_id: classId,
          judge_id: 'JDG-01',
          submitted_at: '',
          marks: {
            show_jumping: cls!.discipline === 'show_jumping' ? { faults: 0, time: 0 } : undefined,
            dressage: cls!.discipline === 'dressage' ? { movements: this.getDressageTemplate() } : undefined,
          }
        }
      } as Entry;
    });

    cls.entries = [...(cls.entries || []), ...newEntries];
    return { success: true, entries: JSON.parse(JSON.stringify(newEntries)) };
  }

  // --- Registrations & accreditations ---
  createRegistration(req: RegistrationRequest): { success: boolean; message: string } {
    const newRiderId = `RDR-2025-${String(this.riders.length + 1).padStart(3, '0')}`;
    const newHorseId = `HRS-${String(this.horses.length + 1).padStart(3, '0')}`;
    const newRider: Rider = { ...req.rider, rider_id: newRiderId, status: 'registered' } as Rider;
    const newHorse: Horse = { ...req.horse, horse_id: newHorseId } as Horse;

    this.riders.push(newRider);
    this.horses.push(newHorse);

    // Auto-create accreditation
    const acc = this.createAccreditation({ rider_id: newRiderId });
    if (acc.success) {
      newRider.status = 'accredited';
    }

    // Add entry to class if provided
    if (req.class_id) {
      this.addEntriesToClass(req.class_id, [{ rider_id: newRiderId, horse_id: newHorseId, start_order: 0 }]);
    }

    return { success: true, message: 'Registration successful' };
  }

  createAccreditation(req: { rider_id: string }): { success: boolean; accreditation?: Accreditation } {
    const rider = this.riders.find(r => r.rider_id === req.rider_id);
    if (!rider) return { success: false };

    const newAcc: Accreditation = {
      accreditation_id: `ACC-EVE-${String(Date.now()).slice(-6)}`,
      rider_id: req.rider_id,
      qr_url: `https://tms.example.com/qr/${req.rider_id}`,
      access_zones: ['Stables', 'Warm-up Arena'],
      issued_at: new Date().toISOString(),
      valid_till: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      photo: `https://i.pravatar.cc/150?u=${req.rider_id}`
    };

    // Replace existing accreditation for rider if any
    this.accreditations = this.accreditations.filter(a => a.rider_id !== req.rider_id);
    this.accreditations.push(newAcc);
    return { success: true, accreditation: JSON.parse(JSON.stringify(newAcc)) };
  }
}

export const db = InMemoryDatabase.getInstance();