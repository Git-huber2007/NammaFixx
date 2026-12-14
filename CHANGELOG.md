# Changelog

All notable changes to **NammaFix** are documented in this file.

## [1.0.0] - 2026-12-14

### Added
- **Core MERN Platform:** Express REST API, Mongoose models (`User`, `Ward`, `Complaint`, `Comment`, `Notification`), React 18 + Vite + Tailwind client.
- **Auth & RBAC:** `bcryptjs` (12 rounds), `httpOnly` JWT cookies, `protect`/`authorize` middleware, Citizen/Officer/Admin role-scoped routes, and demo quick-fill login.
- **198-Ward Auto-Assignment & Duplicate Check:** Geospatial `2dsphere` nearest-ward assignment, 50m nearby duplicate detection, community upvoting, and `COMMUNITY PRIORITY` badges.
- **SLA & Escalation Watchdog:** Category SLAs (`24h`–`96h`), 15-minute `node-cron` escalation (`L0 -> L1 -> L2`), 7-day auto-close, admin demo trigger, and optional Nodemailer SMTP alerts.
- **Proof-of-Fix Workflow:** Mandatory Cloudinary after-photo resolution, interactive Before/After comparison slider, citizen confirm/reopen with 1–5★ ratings, and timestamp/ward verification badges.
- **Public Transparency:** No-login Ward Scorecard with Civic Trust Index (`0–100`), Ward Comparison Duel, Live Bengaluru Civic Heatmap, CSV exports, Print Report, and QR-coded Public Ticket Tracker (`/track`).
- **Accessibility & UX:** Bilingual `EN / ಕನ್ನಡ` language toggle, Dark/Light theme, multi-mode Leaflet maps (`Street`, `Satellite`, `Terrain`) with Nominatim reverse-geocoded address auto-fill, 1-tap quick templates, offline draft auto-save, live SLA calculator, WhatsApp share, keyboard shortcuts (`?`), and PWA manifest/service worker.
- **Documentation & Architecture:** Full `/docs` suite (`SRS`, `MarketResearch`, `Design`, `SprintPlan`, `Worklog`, `TestReport`, `ManualTestCases`, Postman collection), contributor/community files, and live interactive Archify architecture diagram at `/architecture.html`.
- **Testing & CI/CD:** 11 Jest/Supertest test suites (53 passing tests), GitHub Actions CI, MongoDB Atlas, Render backend, and Vercel frontend deployment.

### Fixed
- Synced `ticketId` `Counter` past seeded complaints (`a3e282d`) to prevent duplicate key `500` errors during complaint creation with Cloudinary uploads.
- Added Koramangala (#151) showcase tickets (`c16d424`) and fixed `README.md` Team & Roles Markdown table formatting (`ff4bcf5`).
