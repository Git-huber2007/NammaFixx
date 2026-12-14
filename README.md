# NammaFix

[![CI](https://github.com/Git-huber2007/NammaFixx/actions/workflows/ci.yml/badge.svg)](https://github.com/Git-huber2007/NammaFixx/actions/workflows/ci.yml)
[![Live App](https://img.shields.io/badge/Live-Vercel-17140f?logo=vercel)](https://nammafixx.vercel.app)
[![Backend API](https://img.shields.io/badge/API-Render-0f766e?logo=render)](https://nammafixx.onrender.com/api/health)
[![License: MIT](https://img.shields.io/badge/License-MIT-e8481f.svg)](LICENSE)

> **Report it. Track it. Get it fixed.**

![NammaFix 3D Bengaluru Civic Diorama](docs/assets/nammafix-hero-3d.jpg)

A full-stack MERN civic complaint tracker for Bangalore (BBMP) with ward-based auto-assignment, category SLA deadlines, automatic 15-minute escalation, proof-of-fix photo verification, geospatial duplicate detection, and a public Ward Scorecard.

---

## How It Works

![NammaFix 4-Stage 3D Resolution Workflow](docs/assets/nammafix-workflow-3d.jpg)

1. **Pin & Report** — Citizens drop a map pin with a photo (auto-checked for 50m nearby duplicates).
2. **Ward SLA Timer** — Auto-assigned to the ward officer with a guaranteed `24h–96h` deadline.
3. **Auto-Escalation** — Missed deadlines escalate automatically (`L0 → L1 → L2`) every 15 minutes.
4. **Proof of Fix** — Officer uploads an after-photo; citizen confirms with a 1–5★ rating or reopens.

---

## Live Links
- **Frontend (Vercel):** https://nammafixx.vercel.app
- **Backend API (Render):** https://nammafixx.onrender.com
- **Health Check:** https://nammafixx.onrender.com/api/health → `{ "status": "ok" }`
- **Interactive System Architecture (Live):** https://nammafixx.vercel.app/architecture.html · [docs/architecture.html](docs/architecture.html)

---

## System Architecture

[![NammaFix System Architecture](docs/architecture.png)](https://nammafixx.vercel.app/architecture.html)

*Click the diagram above to open the **live interactive** Archify view on Vercel (guided views, source links, animated trace, zoom & pan).*

---

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Axios (`withCredentials: true`), React-Leaflet + OpenStreetMap, Recharts, React Hot Toast
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, `bcryptjs` (12 rounds), `jsonwebtoken` (httpOnly cookie), `express-validator`, `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`, `multer` + Cloudinary, `node-cron`
- **Testing & CI:** Jest, Supertest, `mongodb-memory-server`, GitHub Actions

---

## Local Setup

### 1. Clone & Configure Environment Variables
Copy `.env.example` to `.env` in both `/server` and `/client`:

**`server/.env`**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_atlas_or_local_uri
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**`client/.env`**
```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Install, Seed, and Run
```bash
# Terminal 1 — Backend
cd server
npm install
npm run seed
npm run dev

# Terminal 2 — Frontend
cd client
npm install
npm run dev
```

### 3. Run Tests & Coverage
```bash
cd server
npm run lint
npm run test:coverage
```

---

## Demo Credentials (Seeded)
All seeded accounts use password: **`Password@123`**

| Role | Email | Notes |
|---|---|---|
| **Admin** | `admin@nammafix.in` | Full analytics, wards, officers, escalated queue |
| **Ward Officer (Koramangala)** | `officer.koramangala@nammafix.in` | Own ward queue (`officer.<ward>@nammafix.in` for all 198 wards) |
| **Citizen** | `asha@nammafix.in` | Also `karthik@nammafix.in`, `meera@nammafix.in`, `rohan@nammafix.in`, `divya@nammafix.in` |

---

## Key Features Implemented
- **198-Ward Auto-Assignment & Geospatial Duplicate Check**: `2dsphere` nearest-ward assignment + 50m nearby duplicate warning before submitting.
- **SLA Deadlines & 15-Min Auto-Escalation**: Category SLAs (`24h–96h`) with automated `L0 → L1 → L2` escalation cron + admin demo trigger.
- **Proof-of-Fix & Before/After Slider**: Mandatory after-photo on resolution, interactive comparison slider, and citizen confirm/reopen with 1–5★ ratings.
- **Public Transparency (`/scorecard` & `/track`)**: No-login Ward Scorecard with Civic Trust Index (`0–100`), Ward Comparison Duel, Live Bengaluru Heatmap, Grades, CSV Export, Print Report, and QR-coded Public Ticket Tracker.
- **Accessibility & Citizen UX**: Bilingual `EN / ಕನ್ನಡ` toggle, Dark/Light mode, GPS "Use My Location", 1-tap Quick Templates, Live SLA Deadline Calculator, Offline Draft Auto-Save, WhatsApp Share, and PWA support.

---

## Deployment Guide
1. **MongoDB Atlas:** Create a free cluster, add a DB user, allow network access (`0.0.0.0/0` for Render), and copy the connection string into `MONGO_URI`.
2. **Render (Backend):**
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `node src/server.js`
   - Health Check Path: `/api/health`
   - Set all `server/.env` variables (`NODE_ENV=production`, `CLIENT_URL=<your-vercel-url>`).
3. **Vercel (Frontend):**
   - Root Directory: `client`
   - Framework Preset: `Vite`
   - Env Var: `VITE_API_URL=<your-render-url>/api`
   - `client/vercel.json` is included so React Router routes never 404 on refresh.
4. **Production Seed (once):** Run `MONGO_URI="<atlas-uri>" node seed/seed.js` from `/server`.

---

## 2–3 Minute Demo Script
1. Visit `/scorecard` (no login) to show transparent ward performance.
2. Log in as `asha@nammafix.in`, go to `/citizen/new`, select `POTHOLE`, and pin Koramangala — show the **nearby duplicate** suggestion, then submit a new complaint.
3. Log in as `officer.koramangala@nammafix.in`, open the priority queue, and mark it **In Progress**.
4. Log in as `admin@nammafix.in`, open **Escalated Queue** (`/admin/escalated`), and click **Run Escalation Check (Demo)** to escalate overdue complaints.
5. Switch back to the officer, resolve the complaint with an **after photo**, then log in as the citizen and **Confirm & Close** with a 5★ rating.
6. Return to `/admin` to show updated Recharts analytics.

---

## Team & Roles (CIA3)
| Role | Member | Responsibilities |
|---|---|---|
| **Scrum Master** | **B Nanda Vamsi Krishna Reddy** | Sprint plan, task board, stand-up records, retrospectives, README updates, `app.js` fix |
| **Pre-Development Lead** | **Vikas** | SRS, market research, competitor analysis, 198-ward dataset, README role update |
| **Front-End Developer** | **Saagnik Dey** | Citizen, officer and admin pages, maps, charts, scorecard UI |
| **Back-End Developer** | **Pranav KU** | Models, auth and RBAC, complaint service, status machine, SLA cron |
| **Tester / Deployer** | **Sujan Prakash Naik** | Repo integration, test suite, CI, deployment, production fixes, UI extras |


## Contributors

Built collaboratively by the RESQNET project team.
