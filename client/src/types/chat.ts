import { type MedicalRole } from "@shared/schema";

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  relevantDocs?: string[];
}

export interface ChatState {
  currentRole: MedicalRole;
  messages: Message[];
  isLoading: boolean;
  sessionId?: string;
  messageCount: number;
  sessionDuration: string;
}

export const ROLES: Array<{
  id: MedicalRole;
  name: string;
  icon: string;
  color: string;
  description: string;
}> = [
  { id: 'Patient', name: 'Patient', icon: 'fa-user', color: 'role-patient', description: 'General medical queries' },
  { id: 'Doctor', name: 'Doctor', icon: 'fa-user-md', color: 'role-doctor', description: 'Clinical decision support' },
  { id: 'Researcher', name: 'Researcher', icon: 'fa-microscope', color: 'role-researcher', description: 'Research insights & analysis' },
  { id: 'Student', name: 'Student', icon: 'fa-graduation-cap', color: 'role-student', description: 'Educational content' },
  { id: 'Pharmacist', name: 'Pharmacist', icon: 'fa-pills', color: 'role-pharmacist', description: 'Drug information & interactions' },
  { id: 'Nurse', name: 'Nurse', icon: 'fa-heartbeat', color: 'role-nurse', description: 'Patient care guidance' },
  { id: 'Insurance Agent', name: 'Insurance Agent', icon: 'fa-shield-alt', color: 'role-insurance', description: 'Coverage & claims info' },
  { id: 'Caregiver', name: 'Caregiver', icon: 'fa-hands-helping', color: 'role-caregiver', description: 'Caregiving support' }
];
