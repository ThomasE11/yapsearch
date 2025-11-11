export interface Candidate {
  id: string;
  // Personal Information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  dateOfBirth?: string;
  nationality?: string;

  // Professional Information
  profession: string; // e.g., Nurse, Doctor, Physiotherapist
  specialization?: string;
  yearsOfExperience?: number;
  currentEmployer?: string;

  // Qualifications
  qualifications?: string[];
  licenses?: string[];

  // DOH Registration
  dohStatus: 'not_started' | 'in_progress' | 'documents_submitted' | 'approved' | 'rejected';
  dohApplicationNumber?: string;
  dohExpiryDate?: string;
  dohNotes?: string;

  // Recruitment Status
  status: 'new' | 'contacted' | 'screening' | 'interview' | 'offer' | 'successful' | 'unsuccessful' | 'on_hold';
  source?: string; // Where did we find this candidate

  // Documents
  documents: Document[];

  // Communication
  notes?: Note[];
  lastContactDate?: string;
  nextFollowUpDate?: string;

  // WhatsApp Integration
  whatsappMessages?: WhatsAppMessage[];
  automationEnabled?: boolean;

  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface Document {
  id: string;
  name: string;
  type: 'cv' | 'license' | 'certificate' | 'passport' | 'doh_document' | 'other';
  url: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface Note {
  id: string;
  content: string;
  createdAt: string;
  createdBy: string;
  type: 'general' | 'call' | 'email' | 'whatsapp' | 'interview';
}

export interface WhatsAppMessage {
  id: string;
  candidateId: string;
  direction: 'inbound' | 'outbound';
  content: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  messageType: 'text' | 'document' | 'image' | 'template';
  automated?: boolean;
}

export interface DOHTemplate {
  id: string;
  name: string;
  description: string;
  messageContent: string;
  documentLinks?: string[];
  triggerCondition?: string;
}

export interface SpreadsheetImport {
  fileName: string;
  uploadedAt: string;
  uploadedBy: string;
  rowsProcessed: number;
  candidatesCreated: number;
  errors?: string[];
}
