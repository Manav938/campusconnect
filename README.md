# CampusConnect

Campus event management platform — one place to discover, RSVP, and track campus events.

## Stack

- **Frontend:** Vite + React 18, React Router v6, Tailwind CSS, shadcn-style UI
- **Backend:** Firebase (Auth, Firestore, Storage)
- **State:** Zustand, TanStack Query
- **Deploy:** Vercel (connect GitHub for auto-deploy)

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Firebase**
   - Create a project at [Firebase Console](https://console.firebase.google.com)
   - Enable **Authentication** → Google provider
   - Enable **Cloud Firestore**
   - Enable **Storage**
   - In Authentication → Settings → Authorized domains, add your domain

3. **Environment**
   - Copy `.env.example` to `.env.local`
   - Fill in your Firebase config (Project settings → General → Your apps)
   - Set `VITE_UNIVERSITY_DOMAIN` to your university email domain (e.g. `@chitkara.edu.in`)

4. **Firestore indexes**
   Create these in Firestore → Indexes (composite) so queries work:
   - `events`: `status` (ASC) + `eventDate` (ASC)
   - `events`: `status` (ASC) + `category` (ASC) + `eventDate` (ASC)
   - `events`: `organizerId` (ASC) + `createdAt` (DESC)
   - `rsvps`: `userId` (ASC) + `status` (ASC)
   - `rsvps`: `eventId` (ASC) + `status` (ASC)
   - `notifications`: `userId` (ASC) + `read` (ASC) + `timestamp` (DESC)
   - `follows`: `followerId` (ASC) + `timestamp` (DESC)

5. **Firestore rules**
   Paste the rules from your TRD (Section 6) into Firestore → Rules.

6. **Run**
   ```bash
   npm run dev
   ```
   Open http://localhost:5173

## Scripts

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run preview` — preview production build

## Roles

- **Student:** Browse events, RSVP, follow friends, see notifications
- **Coordinator:** Same + create/edit/delete own events, see RSVP list
- **Admin:** Same + user management, platform analytics

New users default to Student; admins can upgrade roles in `/admin`.
