import { Rider, Horse, Event, Class, Entry, Discipline, EventType, DressageMovement, RegistrationRequest, Score, Accreditation, ClassResults, Certificate } from '../types';
import { http } from './http';

class ApiService {
  // --- API Methods ---
  async getEvents(): Promise<Event[]> {
    return http.get('/events');
  }

  async createEvent(eventData: Omit<Event, 'event_id' | 'classes'> & { classes: Omit<Class, 'class_id' | 'event_id' | 'entries'>[] }): Promise<{ success: boolean; message?: string }> {
    return http.post('/events', eventData);
  }

  async updateEvent(eventData: Event): Promise<{ success: boolean; message?: string }> {
    return http.put(`/events/${eventData.event_id}`, eventData);
  }

  async getEntriesForClass(classId: string): Promise<Entry[]> {
    return http.get(`/classes/${classId}/entries`);
  }

  async addEntriesToClass(classId: string, entriesToAdd: { rider_id: string, horse_id: string, start_order: number }[]): Promise<{ success: boolean; message?: string; entries?: Entry[] }> {
    return http.post(`/classes/${classId}/entries`, { entries: entriesToAdd });
  }

  async submitScore(classId: string, entryId: string, newScore: Score): Promise<{ success: boolean; message?: string }> {
    return http.post(`/classes/${classId}/entries/${entryId}/score`, newScore);
  }

  async getClassResults(classId: string): Promise<ClassResults> {
    return http.get(`/classes/${classId}/results`);
  }

  async finalizeClass(classId: string): Promise<{ success: boolean; message?: string, certificate_ids?: string[] }> {
    return http.post(`/classes/${classId}/finalize`, {});
  }

  async createRegistration(req: RegistrationRequest): Promise<{ success: boolean; message: string }> {
    return http.post('/registrations', req);
  }

  async createAccreditation(req: { rider_id: string }): Promise<{ success: boolean, accreditation?: Accreditation }> {
    return http.post('/accreditations', req);
  }

  async getAccreditations(): Promise<Accreditation[]> {
    return http.get('/accreditations');
  }

  async getRiders(): Promise<Rider[]> {
    return http.get('/riders');
  }

  async getHorses(): Promise<Horse[]> {
    return http.get('/horses');
  }
}

export const apiService = new ApiService();