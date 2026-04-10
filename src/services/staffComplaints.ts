import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Complaint } from '../types';

export function subscribeToStaffComplaints(staffId: string, callback: (complaints: Complaint[]) => void) {
  const complaintsRef = collection(db, 'complaints');
  const q = query(
    complaintsRef,
    where('assignedStaffId', '==', staffId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const complaints: Complaint[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      // Filter out deleted complaints
      if (!data.isDeleted) {
        complaints.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt.toDate(),
          updatedAt: data.updatedAt.toDate(),
          completedAt: data.completedAt?.toDate()
        } as Complaint);
      }
    });
    callback(complaints);
  });
}
