import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  addDoc
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { User, Complaint, ComplaintStatus } from '../types';

export async function createUser(userData: Omit<User, 'createdAt'>) {
  const userRef = doc(db, 'users', userData.uid);
  // Remove undefined fields (like profileInfo) before saving (type-safe)
  const { profileInfo, ...rest } = userData;
  const dataToSave = {
    ...rest,
    ...(profileInfo !== undefined ? { profileInfo } : {}),
    createdAt: Timestamp.now()
  };
  await setDoc(userRef, dataToSave);
}

export async function getUser(uid: string): Promise<User | null> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    const data = userSnap.data();
    return {
      ...data,
      createdAt: data.createdAt.toDate()
    } as User;
  }
  return null;
}

export async function createComplaint(complaintData: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt'>) {
  const complaintsRef = collection(db, 'complaints');
  const docRef = await addDoc(complaintsRef, {
    ...complaintData,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  });
  return docRef.id;
}

export async function updateComplaintStatus(
  complaintId: string,
  status: ComplaintStatus,
  additionalData?: Partial<Complaint>
) {
  const complaintRef = doc(db, 'complaints', complaintId);
  const updateData: any = {
    status,
    updatedAt: Timestamp.now(),
    ...additionalData
  };

  if (status === 'COMPLETED') {
    updateData.completedAt = Timestamp.now();
  }

  await updateDoc(complaintRef, updateData);
}

export async function assignComplaint(complaintId: string, staffId: string, staffName: string, staffEmail: string) {
  const complaintRef = doc(db, 'complaints', complaintId);
  await updateDoc(complaintRef, {
    assignedStaffId: staffId,
    assignedStaffName: staffName,
    assignedStaffEmail: staffEmail,
    updatedAt: Timestamp.now()
  });
}

export async function addComplaintFeedback(complaintId: string, feedback: string, rating: number) {
  const complaintRef = doc(db, 'complaints', complaintId);
  await updateDoc(complaintRef, {
    feedback,
    feedbackRating: rating,
    updatedAt: Timestamp.now()
  });
}

export function subscribeToStudentComplaints(studentId: string, callback: (complaints: Complaint[]) => void) {
  const complaintsRef = collection(db, 'complaints');
  const q = query(
    complaintsRef,
    where('studentId', '==', studentId),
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

export function subscribeToAdminComplaints(department: string, callback: (complaints: Complaint[]) => void) {
  const complaintsRef = collection(db, 'complaints');
  const q = query(
    complaintsRef,
    where('department', '==', department),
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

export async function getAdminsByDepartment(department: string): Promise<User[]> {
  // Include all admin roles: ADMIN, HOD, COORDINATOR, STAFF
  const usersRef = collection(db, 'users');
  const q = query(
    usersRef,
    where('department', '==', department),
    where('role', 'in', ['ADMIN', 'HOD', 'COORDINATOR', 'STAFF'])
  );
  const snapshot = await getDocs(q);
  const admins: User[] = [];
  snapshot.forEach((doc) => {
    const data = doc.data();
    admins.push({
      ...data,
      createdAt: data.createdAt.toDate()
    } as User);
  });
  return admins;
}

export async function getStaffByDepartment(department: string): Promise<User[]> {
  const usersRef = collection(db, 'users');
  const q = query(
    usersRef,
    where('department', '==', department),
    where('role', 'in', ['STAFF', 'COORDINATOR', 'HOD'])
  );
  const snapshot = await getDocs(q);
  const staff: User[] = [];
  snapshot.forEach((doc) => {
    const data = doc.data();
    staff.push({
      ...data,
      createdAt: data.createdAt.toDate()
    } as User);
  });
  return staff;
}



export async function refileComplaint(originalComplaint: Complaint, newDescription: string) {
  const complaintsRef = collection(db, 'complaints');
  const docRef = await addDoc(complaintsRef, {
    ...originalComplaint,
    description: newDescription,
    status: 'NOT_STARTED',
    isRefiled: true,
    originalComplaintId: originalComplaint.id,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    completedAt: null,
    feedback: null,
    feedbackRating: null
  });
  return docRef.id;
}

export async function deleteComplaint(complaintId: string) {
  const complaintRef = doc(db, 'complaints', complaintId);
  await updateDoc(complaintRef, {
    isDeleted: true,
    deletedAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  });
}
