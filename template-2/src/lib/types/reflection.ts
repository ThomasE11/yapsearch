// ─── Reflection Report Types ────────────────────────────────────────────────

export interface StudentCredentials {
  name: string;
  studentId: string;
  programme: string;
  moduleCode: string;
  moduleName: string;
  semester: string;
  placementSite: string;
}

export interface SBARContent {
  situation: string;     // [S]
  background: string;    // [A] Assessment/Background
  assessment: string;    // [I] Impression / clinical assessment
  recommendation: string; // [O] Output / recommendation / response
}

export interface CriticalReflection {
  whatWentWell: string;
  challenges: string;
  whatILearned: string;
  clinicalReasoning: string;
  futureApplication: string;
  professionalDevelopment: string;
}

export interface APAReference {
  id: string;
  text: string; // Full APA-formatted reference string
}

export interface CaseInformation {
  caseType: string;       // e.g. "STEMI / Chest Pain"
  caseDate: string;
  location: string;
  patientAge?: string;
  patientGender?: string;
  acuityLevel?: string;
}

export type ReflectionStatus = 'draft' | 'submitted';

export interface CaseReflection {
  id: string;
  documentId: string;     // e.g. "REF-2025-0042"
  reflectionNumber: number;
  title: string;
  status: ReflectionStatus;
  submittedAt?: string;   // ISO timestamp, only when status === 'submitted'
  createdAt: string;

  student: StudentCredentials;
  caseInfo: CaseInformation;
  sbar: SBARContent;
  reflection: CriticalReflection;
  references: APAReference[];
}
