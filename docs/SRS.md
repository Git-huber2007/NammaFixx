# Software Requirements Specification (SRS) — NammaFix

## 1. Problem Statement
Bangalore citizens report daily civic issues (potholes, uncleared garbage, broken streetlights, water leaks, blocked drains), yet reports often vanish without owner accountability, enforceable deadlines, or proof that work was actually completed.

## 2. Scope
NammaFix is a full-stack MERN civic complaint tracker covering **198 Bangalore wards** with role-based access control (Citizen, Ward Officer, Admin), GeoJSON ward auto-assignment, 50m duplicate detection, category-based SLA deadlines, 15-minute auto-escalation, mandatory after-photo resolution, citizen close/reopen feedback, and a public Ward Scorecard.

## 3. Stakeholders
- **Citizens:** Report issues, upvote nearby duplicates, track SLA timers, confirm/reopen fixes.
- **Ward Officers:** Manage ward priority queues, update statuses, upload proof-of-fix photos.
- **Admins (BBMP):** Manage wards/officers, monitor analytics & escalated queues, reassign complaints.

## 4. Functional Requirements
- **FR-1 (Auth & RBAC):** JWT in `httpOnly` cookies (`bcryptjs` 12 salt rounds), citizen-only self-registration, `protect` + `authorize(...roles)` middleware.
- **FR-2 (Complaint Submission):** Up to 3 JPG/PNG/WebP images (≤5 MB each) via Multer + Cloudinary, GeoJSON `[lng, lat]` pin, automatic nearest-ward assignment.
- **FR-3 (Duplicate Detection & Upvotes):** `$near` 50m radius check for open complaints of the same category from the last 14 days; citizens can upvote existing issues (`priorityScore` increases).
- **FR-4 (State Machine & Proof-of-Fix):** Validated transitions in `statusMachine.js`; `RESOLVED` requires ≥1 after photo and note; `REJECTED` requires reason; `CLOSED` accepts 1–5★ rating; `REOPENED` requires reason and restarts SLA at 0.5× duration.
- **FR-5 (SLA & Auto-Escalation):** Category SLAs (24h–96h); `node-cron` checks every 15 minutes, increments `escalationLevel` (max 2), notifies Admin & Officer, and pushes `slaDeadline` forward.
- **FR-6 (Analytics & Public Scorecard):** Admin Recharts dashboard, Officer ward KPIs, and public `/scorecard` without login.

## 5. Non-Functional Requirements
- **Security:** `helmet`, CORS whitelist with `credentials: true`, `express-mongo-sanitize`, login rate limiting (5 req / 15 min), no stack traces in production.
- **Performance:** MongoDB `2dsphere` and compound indexes (`{ ward: 1, status: 1 }`, `{ priorityScore: -1 }`).
- **Usability:** Responsive mobile-first UI, light/dark archival theme, `prefers-reduced-motion` support.

## 6. User Stories & Acceptance Criteria
- **US-01:** *As a citizen, I want to pin a pothole on a map and see nearby duplicates so I don't file a duplicate report.* — **AC:** Moving the pin queries `/api/complaints/nearby` (50m) and displays matching open issues with an Upvote button.
- **US-02:** *As a ward officer, I want my queue sorted by priority so urgent upvoted/escalated issues come first.* — **AC:** `GET /api/complaints?sort=priority` returns only the officer's ward sorted by `priorityScore` desc.
- **US-03:** *As a citizen, I want to verify an officer's after-photo before closing my complaint.* — **AC:** Officer cannot resolve without ≥1 photo; citizen can close (1–5★) or reopen (0.5× SLA).
- **US-04:** *As an admin, I want overdue complaints auto-escalated so no issue stalls silently.* — **AC:** Cron / demo trigger increments `escalationLevel` and creates notifications.
