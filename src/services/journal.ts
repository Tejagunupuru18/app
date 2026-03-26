import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface JournalEntry {
  id?: string;
  userId: string;
  text: string;
  mood: string;
  advice: string;
  timestamp: Date;
}

export const saveEntry = async (entry: Omit<JournalEntry, 'id'>) => {
  const ref = collection(db, 'entries');
  await addDoc(ref, {
    ...entry,
    timestamp: Timestamp.fromDate(entry.timestamp),
  });
};

export const getEntries = async (userId: string): Promise<JournalEntry[]> => {
  const ref = collection(db, 'entries');
  const q = query(ref, where('userId', '==', userId), orderBy('timestamp', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<JournalEntry, 'id' | 'timestamp'>),
    timestamp: (doc.data().timestamp as Timestamp).toDate(),
  }));
};
