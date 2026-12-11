# System Design — NammaFix

## 1. Architecture Diagram
```mermaid
flowchart LR
  C[React 18 + Vite Client\nVercel] -->|/api/* first-party proxy| E[Express.js REST API\nRender]
  E --> M[(MongoDB Atlas\n2dsphere + Aggregations)]
  E --> CL[Cloudinary\nBefore/After Photos]
  CR[node-cron\n15m Escalation / 1h AutoClose] --> E
```

## 2. Entity-Relationship (ER) Diagram
```mermaid
erDiagram
  USER ||--o{ COMPLAINT : creates
  USER ||--o{ COMMENT : writes
  USER ||--o{ NOTIFICATION : receives
  WARD ||--o| USER : assignedOfficer
  WARD ||--o{ COMPLAINT : contains
  COMPLAINT ||--o{ COMMENT : has
  COMPLAINT ||--o{ NOTIFICATION : triggers
```

## 3. Complaint Status State Machine
```mermaid
stateDiagram-v2
  [*] --> SUBMITTED
  SUBMITTED --> ASSIGNED : Auto/Manual Assign
  SUBMITTED --> REJECTED : Reason required
  ASSIGNED --> IN_PROGRESS : Officer starts work
  ASSIGNED --> REJECTED : Reason required
  IN_PROGRESS --> RESOLVED : After photo + note required
  IN_PROGRESS --> REJECTED : Reason required
  RESOLVED --> CLOSED : Citizen confirms (1-5★) / 7d cron
  RESOLVED --> REOPENED : Citizen reopens (0.5x SLA)
  REOPENED --> IN_PROGRESS : Officer resumes
  REOPENED --> REJECTED : Reason required
```

## 4. Create Complaint Sequence
```mermaid
sequenceDiagram
  actor Citizen
  participant UI as NewComplaint.jsx
  participant API as complaintController
  participant DB as MongoDB Atlas
  Citizen->>UI: Pin location + category
  UI->>API: GET /api/complaints/nearby
  API->>DB: 2dsphere $near (50m)
  DB-->>UI: Nearby open duplicates (if any)
  Citizen->>UI: Submit form + photos
  UI->>API: POST /api/complaints
  API->>DB: Find nearest Ward + Officer, save Complaint (ASSIGNED)
  API-->>UI: 201 Created (NF-YYYY-XXXXXX)
```

## 5. REST API Summary (`/api`)
- **Auth:** `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/change-password`
- **Complaints:** `POST /complaints`, `GET /complaints`, `GET /complaints/nearby`, `GET /complaints/:id`, `PATCH /complaints/:id/status`, `POST /complaints/:id/resolve`, `POST /complaints/:id/close`, `POST /complaints/:id/reopen`, `POST /complaints/:id/upvote`, `PATCH /complaints/:id/assign`, `GET/POST /complaints/:id/comments`
- **Officer / Admin / Public:** `GET /officer/stats`, `GET/POST/PATCH /admin/wards`, `GET/POST /admin/officers`, `PATCH /admin/users/:id/status`, `GET /admin/analytics`, `POST /admin/run-escalation`, `GET/PATCH /notifications`, `GET /public/scorecard`, `GET /public/stats`, `GET /health`
