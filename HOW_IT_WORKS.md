# How the SMART Grievance System Works

This document explains the system architecture and flow in simple terms.

## Overview
The SMART Grievance System is a web application where students can file complaints, and staff/admins can manage and resolve them. It uses AI to make the process smarter and easier.

---

## Frontend (What you see and interact with)

The frontend is built with **React + TypeScript** and runs in your web browser.

### 1. **Landing Page**
- First page you see when you visit the app
- Shows what the system does and has a "Get Started" button
- Takes you to login/signup

### 2. **Authentication (Login/Signup)**
- Students, staff, and admins can create accounts
- You provide: name, email, password, department, and role
- Firebase handles secure login and stores your account safely

### 3. **Student Dashboard**
When a student logs in, they see:
- **New Complaint Tab**: A chatbot interface where you describe your issue
- **My Complaints Tab**: List of all your previous complaints with status updates
- **Statistics**: Quick overview of pending, ongoing, and completed complaints

#### How filing a complaint works:
1. Student types their problem in the chat (e.g., "The AC in Room 301 is not working")
2. AI chatbot asks follow-up questions to get all needed details (room number, time, severity, etc.)
3. Once enough information is collected, AI automatically:
   - Categorizes the complaint (Academic, Infrastructure, Hostel, etc.)
   - Determines urgency level (Low, Medium, High, Critical)
   - Assigns it to the right staff member based on urgency
   - Saves everything to the database
4. Student gets confirmation and can track progress

#### After complaint is resolved:
- Student can give feedback and rate the resolution (1-5 stars)
- If not satisfied, they can **refile** the complaint with more details
- They can also **reassign** to a different staff member if needed

### 4. **Admin/Staff Dashboard**
When staff/admins log in, they see:
- **All complaints** assigned to them or their department
- **Filter options**: View by status (Not Started, Ongoing, Completed) or urgency (Critical, High, etc.)
- **Statistics**: Total complaints, urgent ones, feedback ratings, refiled cases
- **Action buttons** to update complaint status

#### How staff handles complaints:
1. See new complaint notification
2. View full details (student info, problem description, AI analysis)
3. Update status from "Not Started" → "Ongoing" → "Completed"
4. Student gets real-time updates

---

## Backend (What happens behind the scenes)

The "backend" is a combination of **Firebase** (cloud database) and **AI services** (Gemini API).

### 1. **Firebase Authentication**
- Manages user accounts securely
- Handles login, signup, logout
- Keeps track of who's logged in
- Ensures only authorized users can access their data

### 2. **Firestore Database**
A cloud database that stores:
- **Users collection**: All student and staff accounts
  - uid, name, email, role, department
- **Complaints collection**: All grievances
  - Student details, description, category, urgency, status, assigned staff, timestamps, chat history, feedback

**Real-time updates**: When a staff member updates a complaint status, the student's screen automatically refreshes to show the change (no need to reload the page).

### 3. **Gemini AI Service**
The AI brain that makes the system smart:

#### a) **Complaint Analysis**
When a student submits a complaint, AI:
- Reads the entire chat conversation
- Extracts key details (location, staff name, subject, time, etc.)
- Determines category (e.g., "Infrastructure" for broken AC)
- Assesses urgency (e.g., "High" for broken AC in summer)
- Detects sentiment (how upset the student is)
- Generates a summary

#### b) **Chatbot Conversation**
- AI asks intelligent follow-up questions based on what's missing
- Example: If student says "AC not working" but doesn't mention room, AI asks "Which room is this in?"
- Keeps asking until all important details are collected

### 4. **AI Assignment Logic**
Automatically assigns complaints to the right person:
- **Critical/High urgency** → HOD (Head of Department)
- **Medium urgency** → Coordinator
- **Low urgency** → Staff member
- If specific role not available, escalates to higher level

---

## How Data Flows Through the System

### Filing a Complaint (Step-by-step)
```
Student types message
    ↓
Frontend sends to Gemini AI
    ↓
AI analyzes and responds with follow-up question
    ↓
Repeat until enough info collected
    ↓
AI analyzes full conversation (category, urgency, sentiment)
    ↓
Frontend queries Firestore for available staff in department
    ↓
AI Assignment Logic picks the right staff member
    ↓
Frontend saves complaint to Firestore database
    ↓
Assigned staff gets real-time notification
    ↓
Student sees complaint in "My Complaints" tab
```

### Updating Status
```
Staff clicks "Start" or "Complete" button
    ↓
Frontend sends update request to Firestore
    ↓
Firestore updates complaint status + timestamp
    ↓
Real-time listener notifies student's browser
    ↓
Student's dashboard automatically refreshes
```

### Giving Feedback
```
Student clicks "Feedback" on completed complaint
    ↓
Enters rating (1-5) and text feedback
    ↓
Frontend updates complaint in Firestore
    ↓
Admin dashboard shows updated feedback stats
```

---

## Key Technologies

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Frontend Framework | React + TypeScript | Build interactive user interfaces |
| Routing | React Router | Navigate between pages (landing, login, dashboards) |
| Styling | Tailwind CSS | Make it look good and responsive |
| Build Tool | Vite | Fast development and optimized production builds |
| Backend (Auth) | Firebase Authentication | Secure login/signup |
| Backend (Database) | Firebase Firestore | Store users and complaints with real-time sync |
| AI Analysis | Google Gemini API | Analyze complaints, generate responses, categorize |
| State Management | React Context | Share user login state across components |

---

## Security & Environment Variables

The app needs secret keys to connect to Firebase and Gemini:
- `VITE_FIREBASE_API_KEY` – Your Firebase project key
- `VITE_FIREBASE_AUTH_DOMAIN` – Firebase authentication domain
- `VITE_FIREBASE_PROJECT_ID` – Your project ID
- `VITE_GEMINI_API_KEY` – Access to Gemini AI

These are stored in `.env.local` (not committed to Git) to keep them secret.

---

## What Makes It "SMART"

1. **AI-powered filing**: Students don't need to fill boring forms. Just chat naturally.
2. **Intelligent routing**: Complaints automatically go to the right person based on urgency.
3. **Real-time updates**: No need to refresh. Status changes appear instantly.
4. **Sentiment analysis**: System knows if a student is very upset and can prioritize accordingly.
5. **Feedback loop**: Students can refile or reassign if not satisfied, ensuring accountability.

---

## Simple Analogy

Think of it like a smart help desk:
- **Students** = Customers with problems
- **Chatbot** = Smart receptionist who asks questions to understand the problem
- **AI Analysis** = Manager who categorizes the problem and decides who should handle it
- **Firestore** = Filing cabinet that stores all tickets and updates
- **Staff Dashboard** = Work queue where employees see their assigned tasks
- **Real-time updates** = Instant notifications (like getting a text when your package arrives)

---

## Summary

**Frontend**: React app that students and staff interact with through their browsers.

**Backend**: Firebase (database + auth) stores data; Gemini AI (cloud service) makes smart decisions about complaints.

**Flow**: Student chats → AI gathers info → Complaint saved to database → Staff notified → Staff updates status → Student sees update in real-time → Feedback loop closes the process.

No traditional backend server needed because Firebase and Gemini are cloud services that handle everything!
