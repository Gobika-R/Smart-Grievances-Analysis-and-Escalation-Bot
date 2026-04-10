export type UserRole = 'STUDENT' | 'ADMIN' | 'HOD' | 'COORDINATOR' | 'STAFF';

export type ComplaintStatus = 'NOT_STARTED' | 'ONGOING' | 'COMPLETED';

export type ComplaintCategory = 'ACADEMIC' | 'INFRASTRUCTURE' | 'HOSTEL' | 'TRANSPORT' | 'CANTEEN' | 'LIBRARY' | 'SPORTS' | 'OTHER';

export type UrgencyLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type Sentiment = 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | 'VERY_NEGATIVE';

export interface User {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  department: string;
  profileInfo?: string;
  createdAt: Date;
  // Optionally add a 'level' field for explicit hierarchy
  level?: number; // 3=HOD, 2=COORDINATOR, 1=STAFF
}

export interface Complaint {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentDepartment: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  urgency: UrgencyLevel;
  sentiment: Sentiment;
  status: ComplaintStatus;
  assignedStaffId?: string;
  assignedStaffName?: string;
  assignedStaffEmail?: string;
  department: string;
  aiResponse: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  feedback?: string;
  feedbackRating?: number;
  isRefiled?: boolean;
  originalComplaintId?: string;
  chatHistory: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  message: string;
  timestamp: Date;
}

export interface GeminiAnalysis {
  category: ComplaintCategory;
  urgency: UrgencyLevel;
  sentiment: Sentiment;
  aiResponse: string;
  summary: string;
}
