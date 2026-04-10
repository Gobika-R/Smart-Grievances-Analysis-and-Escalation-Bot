# SMART Grievance System - Module Documentation

This document details all the modules implemented in the SMART Grievance System.

---

## ✅ **1. User Management Module**

### **Location**
- `src/contexts/AuthContext.tsx` - Authentication context and state management
- `src/components/AuthForm.tsx` - Login/Signup UI component
- `src/services/firestore.ts` - User CRUD operations

### **Features**
- User signup/login/logout with Firebase Authentication
- Role-based access control (STUDENT, ADMIN, HOD, COORDINATOR, STAFF)
- User profile management (name, email, department, role)
- Secure authentication state management across the app
- Department-based user organization
- Optional profile information field

### **Key Functions**
```typescript
// AuthContext
signup(email, password, userData)
login(email, password)
logout()

// Firestore
createUser(userData)
getUser(uid)
```

### **User Roles**
- **STUDENT** - Can file complaints, track status, give feedback
- **STAFF** - Can view and update assigned complaints
- **COORDINATOR** - Handles medium urgency complaints
- **HOD** - Handles critical/high urgency complaints
- **ADMIN** - General administrative access

---

## ✅ **2. Grievance Submission Module**

### **Location**
- `src/components/ChatInterface.tsx` - AI chatbot interface
- `src/services/gemini.ts` - AI analysis and chatbot logic
- `src/services/firestore.ts` - Complaint creation

### **Features**
- AI-powered chatbot for filing complaints naturally
- Automated detail extraction (location, room, staff name, subject, time, etc.)
- Smart follow-up questions to gather complete information
- Automatic categorization (Academic, Infrastructure, Hostel, Transport, Canteen, Library, Sports, Other)
- Urgency level detection (Low, Medium, High, Critical)
- Sentiment analysis (Positive, Neutral, Negative, Very Negative)
- Auto-assignment to appropriate staff based on urgency
- Chat history preservation for context

### **Key Functions**
```typescript
// Gemini Service
analyzeComplaintWithGemini(complaintText) // Returns category, urgency, sentiment, summary
generateChatbotResponse(message, context) // AI follow-up questions

// Firestore
createComplaint(complaintData)

// AI Assignment
selectStaffForComplaint(admins, urgency) // Auto-assign based on urgency
```

### **Complaint Categories**
- ACADEMIC - Classes, exams, marks, teacher issues
- INFRASTRUCTURE - Buildings, classrooms, WiFi, facilities
- HOSTEL - Room, mess, hostel facilities
- TRANSPORT - Bus, college vehicles
- CANTEEN - Food quality, service
- LIBRARY - Books, access, facilities
- SPORTS - Gym, sports facilities
- OTHER - Miscellaneous issues

### **Urgency Levels & Assignment Logic**
- **CRITICAL** → Assigned to HOD
- **HIGH** → Assigned to Coordinator
- **MEDIUM** → Assigned to Staff
- **LOW** → Assigned to Staff

---

## ✅ **3. Complaint Tracking Module**

### **Location**
- `src/components/StudentDashboard.tsx` - Student complaint list view
- `src/components/ComplaintCard.tsx` - Individual complaint display
- `src/services/firestore.ts` - Real-time subscriptions

### **Features**
- Real-time complaint status tracking (Not Started → Ongoing → Completed)
- Student dashboard showing all filed complaints
- Filter by status (all, pending, ongoing, completed)
- Live updates when staff changes complaint status
- Detailed complaint view with:
  - Title, description, category, urgency
  - Assigned staff member details
  - Creation and update timestamps
  - Current status
  - AI-generated summary
  - Complete chat history
- Statistics overview (total, pending, ongoing, completed)

### **Key Functions**
```typescript
// Firestore
subscribeToStudentComplaints(studentId, callback) // Real-time updates
updateComplaintStatus(complaintId, status)
```

### **Complaint Statuses**
- **NOT_STARTED** - Complaint filed, awaiting staff action
- **ONGOING** - Staff is actively working on resolution
- **COMPLETED** - Issue resolved

---

## ✅ **4. Staff Workload Management Module**

### **Location**
- `src/components/AdminDashboard.tsx` - Admin/HOD/Coordinator dashboard
- `src/components/StaffDashboard.tsx` - Staff member dashboard
- `src/services/staffComplaints.ts` - Staff-specific complaint queries
- `src/services/aiAssignment.ts` - Intelligent assignment logic

### **Features**

#### **Admin/HOD/Coordinator Dashboard**
- View all complaints in their department
- Filter by status (Not Started, Ongoing, Completed)
- Filter by urgency (Critical, High, Medium, Low)
- Statistics panel showing:
  - Total complaints
  - Not Started count
  - Ongoing count
  - Completed count
  - Urgent complaints (Critical + High)
- Feedback summary:
  - Total feedback received
  - Average satisfaction rating
  - Number of refiled complaints
- Urgent complaint alerts for immediate attention
- Sort complaints by urgency (Critical → High → Medium → Low)
- Update complaint status
- View student details and complaint analysis

#### **Staff Dashboard**
- View only complaints assigned to them
- Filter by status
- Update complaint progress
- Mark complaints as completed

### **Key Functions**
```typescript
// Firestore
subscribeToAdminComplaints(department, callback) // Department-wide view
subscribeToStaffComplaints(staffId, callback) // Staff-specific view
getStaffByDepartment(department) // Get available staff for assignment

// AI Assignment
selectStaffForComplaint(admins, urgency) // Smart assignment based on urgency and role
```

### **Workload Features**
- AI-driven automatic assignment to reduce manual work
- Real-time workload visibility
- Department-based complaint segregation
- Role-based complaint filtering
- Urgency-based prioritization

---

## ✅ **5. Feedback and Satisfaction Module**

### **Location**
- `src/components/ComplaintCard.tsx` - Feedback UI and refile/reassign options
- `src/services/firestore.ts` - Feedback operations
- `src/components/AdminDashboard.tsx` - Feedback analytics

### **Features**

#### **Student Side**
- Submit feedback after complaint resolution
- 1-5 star rating system
- Text feedback (comments/review)
- Refile complaint if not satisfied with resolution
- Reassign complaint to different staff member
- Feedback only available for completed complaints

#### **Admin Side**
- Feedback statistics dashboard:
  - Total feedback count
  - Average satisfaction rating (calculated automatically)
  - Number of refiled complaints (dissatisfaction indicator)
- View feedback on individual complaints
- Track complaint quality and staff performance

### **Key Functions**
```typescript
// Firestore
addComplaintFeedback(complaintId, feedback, rating)
refileComplaint(originalComplaint, newDescription)
assignComplaint(complaintId, staffId, staffName, staffEmail) // For reassignment
```

### **Feedback Workflow**
1. Complaint marked as COMPLETED by staff
2. Student receives notification
3. Student can:
   - **Give Feedback** → Submit rating (1-5) + text review
   - **Refile** → If not satisfied, create new complaint with additional details
   - **Reassign** → Request different staff member to handle issue
4. Admin sees feedback stats in dashboard
5. Refiled complaints tracked to measure satisfaction issues

---

## Module Integration Flow

```
┌─────────────────┐
│ User Management │ ← Login/Signup with role selection
└────────┬────────┘
         ↓
┌─────────────────────┐
│ Grievance Submission│ ← AI Chatbot gathers details
│     (Student)       │ ← Auto-categorize & assign to staff
└────────┬────────────┘
         ↓
┌─────────────────────┐
│ Complaint Tracking  │ ← Real-time status updates
│     (Student)       │ ← View progress
└────────┬────────────┘
         ↓
┌─────────────────────┐
│ Staff Workload      │ ← Staff sees assigned complaints
│  Management         │ ← Updates status (NOT_STARTED → ONGOING → COMPLETED)
└────────┬────────────┘
         ↓
┌─────────────────────┐
│ Feedback &          │ ← Student rates resolution
│ Satisfaction        │ ← Option to refile or reassign
└─────────────────────┘
```

---

## Technology Stack by Module

### **User Management**
- Firebase Authentication (Email/Password)
- Firestore Database (users collection)
- React Context API (state management)

### **Grievance Submission**
- Google Gemini AI (complaint analysis, chatbot)
- Firestore Database (complaints collection)
- React (ChatInterface component)

### **Complaint Tracking**
- Firestore Real-time Listeners (onSnapshot)
- React State Management
- React Router (navigation)

### **Staff Workload Management**
- Firestore Queries (where, orderBy filters)
- Custom AI assignment logic
- React Dashboards with filtering

### **Feedback & Satisfaction**
- Firestore Updates (feedback storage)
- Rating system (1-5 stars)
- Complaint refiling mechanism

---

## Database Schema

### **Users Collection**
```typescript
{
  uid: string,
  email: string,
  name: string,
  role: 'STUDENT' | 'ADMIN' | 'HOD' | 'COORDINATOR' | 'STAFF',
  department: string,
  profileInfo?: string,
  createdAt: Date,
  level?: number // 3=HOD, 2=COORDINATOR, 1=STAFF
}
```

### **Complaints Collection**
```typescript
{
  id: string,
  studentId: string,
  studentName: string,
  studentEmail: string,
  studentDepartment: string,
  title: string,
  description: string,
  category: ComplaintCategory,
  urgency: UrgencyLevel,
  sentiment: Sentiment,
  status: ComplaintStatus,
  assignedStaffId?: string,
  assignedStaffName?: string,
  assignedStaffEmail?: string,
  department: string,
  aiResponse: string,
  createdAt: Date,
  updatedAt: Date,
  completedAt?: Date,
  feedback?: string,
  feedbackRating?: number,
  isRefiled?: boolean,
  originalComplaintId?: string,
  chatHistory: ChatMessage[]
}
```

---

## Security & Access Control

### **Firestore Security Rules**
- Students can only read their own complaints
- Staff can read complaints assigned to them
- Admins/HOD/Coordinators can read department complaints
- Students can create their own complaints
- Only staff can update complaint status
- Role-based access enforced at database level

---

## Summary

All 5 modules are **fully implemented and integrated**:

1. ✅ **User Management** - Role-based auth with Firebase
2. ✅ **Grievance Submission** - AI-powered chatbot filing
3. ✅ **Complaint Tracking** - Real-time status updates
4. ✅ **Staff Workload Management** - Smart assignment & dashboards
5. ✅ **Feedback & Satisfaction** - Ratings, refiling, reassignment

The system provides a complete end-to-end grievance management solution with AI automation, real-time updates, and comprehensive feedback mechanisms.
