# SMART Grievance System

A Vite + React + TypeScript web app for filing, routing, and resolving student grievances with AI assistance. Uses Firebase for auth/data and Gemini for complaint analysis and chat follow-ups.

## Features
- Student chat workflow that extracts complaint details, classifies category/urgency, and files to Firestore once sufficient info is gathered.
- Role-based dashboards: Student (file, track, feedback, refile, reassign) and Admin/HOD/Coordinator/Staff (see assigned complaints, filter, update status).
- AI-driven assignment helper to pick staff per urgency; reassignment supported.
- Real-time updates via Firestore; feedback and refile flows after completion.

## Prerequisites
- Node.js 18+ recommended.
- pnpm (project uses `packageManager: pnpm@...`). npm also works with the equivalent commands.
- A Firebase project with Email/Password auth enabled and Firestore provisioned.
- A Gemini API key.

## Setup
1) Install dependencies
```powershell
cd "C:\Projects\SMART_GRIEVANCE"
pnpm install
# or: npm install
```

2) Create environment file `.env.local` in the project root
```bash
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_GEMINI_API_KEY=your_gemini_key
```
Notes:
- Values come from your Firebase web app settings.
- Ensure Firestore rules allow the needed reads/writes for your roles.

3) Run the dev server
```powershell
pnpm dev
# or: npm run dev
```
Open the URL shown by Vite (default http://localhost:5173).

4) Build and preview production bundle
```powershell
pnpm build
pnpm preview
# or: npm run build && npm run preview
```

## Available scripts
- `pnpm dev` – start Vite dev server.
- `pnpm build` – build for production.
- `pnpm preview` – preview the production build locally.
- `pnpm lint` – run ESLint.
- `pnpm typecheck` – TypeScript no-emit check (`tsconfig.app.json`).

## User flows
- Student: sign up, describe issue in chat, AI gathers details and files complaint; track status, give feedback on completion, refile or request reassignment if needed.
- Admin/HOD/Coordinator/Staff: sign up with role, see complaints in department, filtered by status/urgency; update status, view student details, handle feedback.

## Key files
- `src/config/firebase.ts` – Firebase initialization (uses VITE_* vars).
- `src/contexts/AuthContext.tsx` – auth state, signup/login/logout, user profile fetch.
- `src/services/firestore.ts` – CRUD and real-time subscriptions for users/complaints.
- `src/services/gemini.ts` – complaint analysis and follow-up question generation.
- `src/services/aiAssignment.ts` – staff selection helper by urgency.
- `src/components/*` – dashboards, chat, complaint cards, auth form, landing page.

## Deployment
- Run `pnpm build`; deploy the `dist/` output to a static host (e.g., Vercel, Netlify, Firebase Hosting). Ensure env vars are set in your hosting provider.

## Troubleshooting
- Missing env vars: verify `.env.local` matches the keys above.
- Firebase auth errors: enable Email/Password in Firebase Auth and confirm API key/domain are correct.
- Port in use: `pnpm dev -- --port 3000`.
- TypeScript or lint errors: run `pnpm typecheck` or `pnpm lint` for details.
