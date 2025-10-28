import { Rider, Horse, Event, Class, Entry, Discipline, EventType, DressageMovement } from '../types';

// --- Base Data ---

export const riders: Rider[] = [
  { rider_id: "RDR-2025-001", first_name: "Isabella", last_name: "Rossi", status: 'accredited', contact: { email: 'isabella@example.com' } },
  { rider_id: "RDR-2025-002", first_name: "Benjamin", last_name: "Carter", status: 'accredited', contact: { email: 'ben@example.com' } },
  { rider_id: "RDR-2025-003", first_name: "Chloe", last_name: "Dubois", status: 'accredited', contact: { email: 'chloe@example.com' } },
  { rider_id: "RDR-2025-004", first_name: "Liam", last_name: "O'Connell", status: 'accredited', contact: { email: 'liam@example.com' } },
  { rider_id: "RDR-2025-005", first_name: "Sofia", last_name: "Petrova", status: 'accredited', contact: { email: 'sofia@example.com' } },
];

export const horses: Horse[] = [
  { horse_id: "HRS-001", name: "Starlight" },
  { horse_id: "HRS-002", name: "Thunder" },
  { horse_id: "HRS-003", name: "Eclipse" },
  { horse_id: "HRS-004", name: "Mystic" },
  { horse_id: "HRS-005", name: "Domino" },
];

export const dressageMovementsTemplate: DressageMovement[] = [
    { id: 'm1', name: 'A-X: Enter at working trot', coefficient: 1, score: null },
    { id: 'm2', name: 'X: Halt, Salute. Proceed at working trot', coefficient: 1, score: null },
    { id: 'm3', name: 'C: Track right', coefficient: 1, score: null },
    { id: 'm4', name: 'M-X-K: Change rein, show some medium trot strides', coefficient: 2, score: null },
    { id: 'm5', name: 'K: Working trot', coefficient: 1, score: null },
];

const generateEntries = (class_id: string, discipline: Discipline, count: number): Entry[] => {
  const entries: Entry[] = [];
  for (let i = 0; i < count; i++) {
    const rider = riders[i % riders.length];
    const horse = horses[i % horses.length];
    entries.push({
      entry_id: `ENT-${class_id}-${i + 1}`,
      class_id: class_id,
      rider_id: rider.rider_id,
      horse_id: horse.horse_id,
      start_order: i + 1,
      status: 'scheduled',
      score: {
        score_id: `SCR-${class_id}-${i + 1}`,
        entry_id: `ENT-${class_id}-${i + 1}`,
        class_id: class_id,
        judge_id: 'JDG-01',
        submitted_at: '',
        marks: {
            show_jumping: discipline === 'show_jumping' ? { faults: 0, time: 0 } : undefined,
            dressage: discipline === 'dressage' ? { movements: JSON.parse(JSON.stringify(dressageMovementsTemplate)) } : undefined,
        }
      }
    });
  }
  return entries;
};


// --- Events & Classes ---

const summerGrandPrixClasses: Class[] = [
    { class_id: "CLS-SGP-SJ-01", event_id: "EVT-2024-SGP", discipline: "show_jumping", category: "Novice", type: 'individual', start_time: "2024-07-20T09:00:00Z", entries: generateEntries("CLS-SGP-SJ-01", "show_jumping", 5), status: 'ongoing' },
    { class_id: "CLS-SGP-SJ-02", event_id: "EVT-2024-SGP", discipline: "show_jumping", category: "Advanced", type: 'individual', start_time: "2024-07-21T09:00:00Z", entries: generateEntries("CLS-SGP-SJ-02", "show_jumping", 3), status: 'upcoming' },
];

const nationalDressageClasses: Class[] = [
    { class_id: "CLS-NDC-DR-01", event_id: "EVT-2024-NDC", discipline: "dressage", category: "Elementary", type: 'individual', start_time: "2024-08-01T10:00:00Z", entries: generateEntries("CLS-NDC-DR-01", "dressage", 4), status: 'ongoing' },
];

const autumnClassicClasses: Class[] = [
    { class_id: "CLS-AC-SJ-01", event_id: "EVT-2024-AC", discipline: "show_jumping", category: "Intermediate", type: 'individual', start_time: "2024-09-15T09:00:00Z", entries: [], status: 'upcoming' }
];

export const events: Event[] = [
  {
    event_id: "EVT-2024-SGP",
    name: "Summer Grand Prix",
    venue: "Greenfield Equestrian Center",
    start_date: "2024-07-20",
    end_date: "2024-07-22",
    classes: summerGrandPrixClasses,
  },
  {
    event_id: "EVT-2024-NDC",
    name: "National Dressage Championship",
    venue: "Royal Dressage Arena",
    start_date: "2024-08-01",
    end_date: "2024-08-03",
    classes: nationalDressageClasses,
  },
  {
    event_id: "EVT-2024-AC",
    name: "Autumn Classic",
    venue: "Oakwood Stables",
    start_date: "2024-09-15",
    end_date: "2024-09-17",
    classes: autumnClassicClasses,
  },
];
