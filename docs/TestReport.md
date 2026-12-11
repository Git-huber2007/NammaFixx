# Test Report — NammaFix (CIA3)

## 1. Test Strategy
- **Unit & Integration Tests:** Jest + Supertest + `mongodb-memory-server` covering auth, RBAC, ward CRUD, status state machine, complaint creation/scoping, officer photo-resolution, citizen close/reopen/upvotes/nearby, SLA escalation, and analytics/public scorecard.
- **Production E2E Verification:** Live Chrome verification on `https://nammafixx.vercel.app` connected to Render (`https://nammafixx.onrender.com`) and MongoDB Atlas.
- **Manual QA:** See [ManualTestCases.md](ManualTestCases.md) and [NammaFix.postman_collection.json](NammaFix.postman_collection.json).

## 2. Automated Test Results (Jest + Supertest)
- **Test Suites:** `10 passed, 10 total`
- **Tests:** `47 passed, 47 total`
- **Services & Utils Coverage (`npm run test:coverage`):**
  - Overall: **81.08% Statements** | **90.74% Functions** | **82.13% Lines**
  - `src/utils/` (`ApiError`, `asyncHandler`, `priority`, `sla`, `statusMachine`, `ticketId`): **100% Statements & Lines**
  - `src/services/`: **79.08% Statements** | **80.17% Lines**

## 3. Bugs Found & Fixed During Deployment
1. **Cross-domain `httpOnly` cookie blocked in Chrome (`vercel.app` → `onrender.com`):** Fixed by adding a `/api/:path*` proxy rewrite in `client/vercel.json` with `VITE_API_URL=/api` so cookies are first-party and persist across page reloads.
2. **Scorecard Recharts legend overlapping x-axis ward labels:** Fixed by setting `<Legend verticalAlign="top" height={32} />`.

## 4. Final Status
**PASS — Production Ready.** All automated tests, ESLint checks, Vite builds, and live production flows pass.
