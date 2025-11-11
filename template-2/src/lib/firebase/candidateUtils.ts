import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  QueryConstraint,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from './firebase';
import { Candidate, Document as CandidateDocument, Note, WhatsAppMessage } from '../types/candidate';

const CANDIDATES_COLLECTION = 'candidates';
const WHATSAPP_MESSAGES_COLLECTION = 'whatsappMessages';

// Candidate CRUD Operations
export async function createCandidate(
  candidateData: Omit<Candidate, 'id' | 'createdAt' | 'updatedAt'>,
  userId: string
): Promise<string> {
  const now = new Date().toISOString();
  const candidate = {
    ...candidateData,
    createdAt: now,
    updatedAt: now,
    createdBy: userId,
  };

  const docRef = await addDoc(collection(db, CANDIDATES_COLLECTION), candidate);
  return docRef.id;
}

export async function getCandidate(candidateId: string): Promise<Candidate | null> {
  const docRef = doc(db, CANDIDATES_COLLECTION, candidateId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Candidate;
  }
  return null;
}

export async function getAllCandidates(filters?: {
  status?: string;
  profession?: string;
  dohStatus?: string;
}): Promise<Candidate[]> {
  const constraints: QueryConstraint[] = [];

  if (filters?.status) {
    constraints.push(where('status', '==', filters.status));
  }
  if (filters?.profession) {
    constraints.push(where('profession', '==', filters.profession));
  }
  if (filters?.dohStatus) {
    constraints.push(where('dohStatus', '==', filters.dohStatus));
  }

  constraints.push(orderBy('updatedAt', 'desc'));

  const q = query(collection(db, CANDIDATES_COLLECTION), ...constraints);
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Candidate[];
}

export async function updateCandidate(
  candidateId: string,
  updates: Partial<Candidate>
): Promise<void> {
  const docRef = doc(db, CANDIDATES_COLLECTION, candidateId);
  await updateDoc(docRef, {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteCandidate(candidateId: string): Promise<void> {
  const docRef = doc(db, CANDIDATES_COLLECTION, candidateId);
  await deleteDoc(docRef);
}

// Document Management
export async function uploadCandidateDocument(
  candidateId: string,
  file: File,
  documentType: CandidateDocument['type'],
  userId: string
): Promise<CandidateDocument> {
  const timestamp = Date.now();
  const fileName = `${timestamp}_${file.name}`;
  const storageRef = ref(storage, `candidates/${candidateId}/documents/${fileName}`);

  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);

  const document: CandidateDocument = {
    id: `doc_${timestamp}`,
    name: file.name,
    type: documentType,
    url: downloadURL,
    uploadedAt: new Date().toISOString(),
    uploadedBy: userId,
  };

  const candidate = await getCandidate(candidateId);
  if (candidate) {
    const updatedDocuments = [...(candidate.documents || []), document];
    await updateCandidate(candidateId, { documents: updatedDocuments });
  }

  return document;
}

export async function deleteCandidateDocument(
  candidateId: string,
  documentId: string
): Promise<void> {
  const candidate = await getCandidate(candidateId);
  if (!candidate) return;

  const document = candidate.documents.find((doc) => doc.id === documentId);
  if (!document) return;

  // Delete from storage
  try {
    const storageRef = ref(storage, document.url);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Error deleting document from storage:', error);
  }

  // Remove from candidate documents array
  const updatedDocuments = candidate.documents.filter((doc) => doc.id !== documentId);
  await updateCandidate(candidateId, { documents: updatedDocuments });
}

// Notes Management
export async function addNote(
  candidateId: string,
  noteContent: string,
  noteType: Note['type'],
  userId: string
): Promise<void> {
  const candidate = await getCandidate(candidateId);
  if (!candidate) return;

  const note: Note = {
    id: `note_${Date.now()}`,
    content: noteContent,
    createdAt: new Date().toISOString(),
    createdBy: userId,
    type: noteType,
  };

  const updatedNotes = [...(candidate.notes || []), note];
  await updateCandidate(candidateId, { notes: updatedNotes });
}

// WhatsApp Messages
export async function saveWhatsAppMessage(
  message: Omit<WhatsAppMessage, 'id'>
): Promise<string> {
  const docRef = await addDoc(collection(db, WHATSAPP_MESSAGES_COLLECTION), {
    ...message,
    timestamp: new Date().toISOString(),
  });
  return docRef.id;
}

export async function getWhatsAppMessages(candidateId: string): Promise<WhatsAppMessage[]> {
  const q = query(
    collection(db, WHATSAPP_MESSAGES_COLLECTION),
    where('candidateId', '==', candidateId),
    orderBy('timestamp', 'asc')
  );
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as WhatsAppMessage[];
}

// Search candidates by phone/whatsapp number
export async function findCandidateByWhatsApp(whatsappNumber: string): Promise<Candidate | null> {
  const q = query(
    collection(db, CANDIDATES_COLLECTION),
    where('whatsappNumber', '==', whatsappNumber)
  );
  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty) {
    return null;
  }

  const doc = querySnapshot.docs[0];
  return { id: doc.id, ...doc.data() } as Candidate;
}

// Bulk import candidates from spreadsheet data
export async function bulkImportCandidates(
  candidatesData: Omit<Candidate, 'id' | 'createdAt' | 'updatedAt'>[],
  userId: string
): Promise<{ created: number; errors: string[] }> {
  const errors: string[] = [];
  let created = 0;

  for (const candidateData of candidatesData) {
    try {
      await createCandidate(candidateData, userId);
      created++;
    } catch (error) {
      errors.push(`Failed to import ${candidateData.firstName} ${candidateData.lastName}: ${error}`);
    }
  }

  return { created, errors };
}
