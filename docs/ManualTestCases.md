# NammaFix Manual Test Case Template

| ID | Module | Steps | Expected | Actual | Status |
|---|---|---|---|---|---|
| TC-01 | Auth | Register a new citizen on `/register` with valid name, email, and 6+ char password | Account created, httpOnly cookie set, redirected to `/citizen` | _Pending_ | _Pending_ |
| TC-02 | Auth | Attempt to register with an already existing email | Error toast & inline 409 message shown; account not duplicated | _Pending_ | _Pending_ |
| TC-03 | RBAC | Log in as citizen and navigate directly to `/admin` | Redirected to `/unauthorized` (403 on backend APIs) | _Pending_ | _Pending_ |
| TC-04 | Duplicate Check | On `/citizen/new`, select `POTHOLE` and click near an existing open `POTHOLE` within 50m | Amber duplicate banner appears with **Upvote Instead** button | _Pending_ | _Pending_ |
| TC-05 | Complaint Core | Submit a new complaint with map pin and up to 3 JPG/PNG/WebP photos | `NF-YYYY-XXXXXX` ticket created, status `ASSIGNED`, SLA timer starts | _Pending_ | _Pending_ |
| TC-06 | Officer Workflow | Log in as Ward Officer, open complaint, click **Start Work** | Status changes to `IN_PROGRESS` and logs entry in Timeline | _Pending_ | _Pending_ |
| TC-07 | Proof of Fix | Try resolving without uploading an after photo | Blocked with 400 validation error | _Pending_ | _Pending_ |
| TC-08 | Proof of Fix | Upload 1 after photo + resolution note and submit **Mark as Resolved** | Status becomes `RESOLVED`; after photo visible to citizen | _Pending_ | _Pending_ |
| TC-09 | Citizen Feedback | As reporting citizen, click **Confirm & Close** with 5★ rating (or **Reopen** with reason) | Status becomes `CLOSED` (or `REOPENED` with 0.5× SLA) | _Pending_ | _Pending_ |
| TC-10 | Escalation | As Admin on `/admin/escalated`, click **Run Escalation Check (Demo)** | Overdue open complaints escalate to Level 1 and trigger Alerts | _Pending_ | _Pending_ |
| TC-11 | Public Scorecard | Log out and visit `/scorecard` | Ward table and Recharts bar chart load with no login required | _Pending_ | _Pending_ |
