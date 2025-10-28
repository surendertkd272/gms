import React from 'react';

// --- Core Types ---
export type Zone = 'GHS' | 'NCR' | 'UPHS';
export type TournamentStatus = 'Active' | 'Upcoming' | 'Completed';
export type AgeCategory = 'Children' | 'Junior' | 'Young Rider' | 'Open' | 'Senior' | 'Ladies' | 'All Ages';
export type Gender = 'Female' | 'Male' | 'All';

// --- UI & State Management Types ---
export type AppView = 'dashboard' | 'tournaments' | 'participants' | 'templates' | 'generate' | 'scoring' | 'reports' | 'admin' | 'registration' | 'certificate';

export interface UserRole {
  name: 'Super Admin' | 'Admin' | 'Manager' | 'Judge';
  description: string;
  permissions: string[];
}

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  type: ToastType;
  message: string;
}

export type ToastState = ToastMessage;

export type Discipline = "dressage" | "show_jumping" | "eventing" | "endurance" | "tent_pegging" | "hack";
export type EventType = "individual" | "pair" | "team";

export interface RegistrationRequest {
  rider: Omit<Rider, 'rider_id' | 'status'>;
  horse: Omit<Horse, 'horse_id'>;
  class_id: string;
  event_type: EventType;
}

export interface Accreditation {
  accreditation_id: string;
  rider_id: string;
  horse_id?: string | null;
  qr_url: string;
  access_zones?: string[];
  issued_at: string;
  valid_till: string;
  photo?: string; // For UI purposes
}

export interface Event {
  event_id?: string;
  name?: string;
  category?: string;
  ageCategory?: AgeCategory;
  gender?: Gender;
  zone?: Zone;
  start_date?: string;
  end_date?: string;
  venue?: string;
  status?: TournamentStatus;
  tournamentId?: string;
  isHighlighted?: boolean;
  entryFee?: number;
  maxParticipants?: number;
  discipline?: Discipline;
  type?: EventType;
  classes?: Class[];
  createdById?: string;
  createdByName?: string;
}

export interface Rider {
  rider_id: string;
  first_name: string;
  last_name: string;
  dob?: string;
  age?: number;
  gender?: Gender;
  nationality?: string;
  efi_id?: string;
  club_id?: string;
  zone?: Zone;
  status: 'registered' | 'accredited' | 'suspended';
  contact: {
    phone?: string;
    email?: string;
  };
}

export interface Horse {
  horse_id: string;
  name: string;
  breed?: string;
  age?: number;
  color?: string;
  height?: number;
  registration_no?: string;
  owner_club_id?: string;
  zone?: Zone;
}

export interface Club {
  id: string;
  clubName: string;
  efiRegistrationNo: string;
  zone: Zone;
  address?: string;
  contactPerson?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export interface Registration {
  id: string;
  riderId: string;
  horseId: string;
  eventId: string;
  zone: Zone;
  entryFee: number;
  tournamentId: string;
  createdDate: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  paymentStatus: 'Pending' | 'Paid' | 'Refunded';
  rider?: Rider;
  horse?: Horse;
  event?: Event;
}

export interface FilterState {
  ageCategory?: AgeCategory;
  gender?: Gender;
  zone?: Zone;
  category?: string;
  searchTerm?: string;
}

export interface Class {
  class_id: string;
  event_id: string;
  discipline: Discipline;
  category: string;
  type: EventType;
  age_category?: AgeCategory;
  skill_level?: 'novice' | 'intermediate' | 'advanced' | 'elite';
  max_participants?: number;
  start_time: string;
  judges?: string[];
  entries?: Entry[];
  status: 'upcoming' | 'ongoing' | 'completed';
  requirements?: {
    min_age?: number;
    max_age?: number;
    min_experience?: number;
    qualifications?: string[];
  };
  rules?: {
    team_size?: number;
    substitutes_allowed?: number;
    scoring_system?: string;
    time_limit?: number;
  };
}

export interface Entry {
  entry_id: string;
  class_id: string;
  rider_id: string;
  horse_id: string;
  start_order: number;
  status: 'scheduled' | 'started' | 'finished' | 'eliminated' | 'no_show';
  score?: Score;
}

export interface DressageMovement {
  id: string;
  name: string;
  coefficient: number;
  score: number | null;
  error?: string;
}

export interface Score {
  score_id: string;
  entry_id: string;
  class_id: string;
  judge_id: string;
  submitted_at: string;
  marks: {
    dressage?: {
      movements: DressageMovement[];
    };
    show_jumping?: {
      faults: number;
      time: number; // in seconds
    };
  };
  calculated_percentage?: number; // For Dressage
  penalties?: number;
  notes?: string | null;
}

// FIX: Added LeaderboardEntry, ClassResults, and Certificate types to resolve import errors in services/api.ts.
export interface LeaderboardEntry {
  entry_id: string;
  rider_id: string;
  horse_id: string;
  rank: number;
  score: number;
}

export interface ClassResults {
  class_id: string;
  leaderboard: LeaderboardEntry[];
}

export interface Certificate {
  certificate_id: string;
  entry_id: string;
  class_id: string;
  title: string;
  rider: string;
  horse: string;
  event: string;
  score: string;
  issued_on: string;
}


// --- Template Designer Types (For UI) ---
export enum TemplateFieldType {
  PHOTO = 'Photo',
  QR_CODE = 'QR Code',
  NAME = 'Name',
  ROLE = 'Role',
  DEPARTMENT = 'Department',
  ACCESS_AREAS = 'Access Areas',
  EVENT = 'Event',
  VALIDITY = 'Validity',
  CUSTOM_TEXT = 'Custom Text',
}

export interface TemplateField {
  id: string;
  type: TemplateFieldType;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontWeight: 'normal' | 'bold';
  textAlign: 'left' | 'center' | 'right';
  color: string;
  fontFamily: string;
  paddingTop: number;
  paddingBottom: number;
  paddingLeft: number;
  paddingRight: number;
  customLabel?: string;
}

export interface Template {
  id: string;
  name: string;
  backgroundImage: string;
  width: number;
  height: number;
  fields: TemplateField[];
}