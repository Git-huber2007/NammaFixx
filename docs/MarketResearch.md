# Market Research & Competitive Analysis — NammaFix

## Existing Platforms Compared

| Feature | BBMP Sahaaya | Namma Bengaluru / Civic Apps | FixMyStreet (UK) | SeeClickFix (US) | **NammaFix** |
|---|---|---|---|---|---|
| Map-based pin reporting | Partial | Yes | Yes | Yes | **Yes (Leaflet + 2dsphere)** |
| Auto-assign by Ward | Manual/Basic | Basic | Yes | Yes | **Yes (198-ward GeoJSON)** |
| 50m Duplicate Detection + Upvote | ❌ | ❌ | Partial | Partial | **Yes (50m `$near` + priority boost)** |
| Category SLA + Auto-Escalation | ❌ | ❌ | ❌ | Partial | **Yes (24h–96h + 15-min cron)** |
| Mandatory After-Photo Proof | ❌ | ❌ | ❌ | ❌ | **Yes (blocked without photo)** |
| Citizen Confirm / Reopen Loop | ❌ | ❌ | ❌ | ❌ | **Yes (1–5★ close or 0.5× SLA reopen)** |
| Public Ward Scorecard | ❌ | ❌ | Basic | Basic | **Yes (no login, Recharts + table)** |

## Key Differentiators of NammaFix
1. **Closed-loop accountability:** Officers cannot mark an issue `RESOLVED` without uploading an after photo, and only the reporting citizen can `CLOSE` (with a rating) or `REOPEN` it.
2. **Enforced SLA escalation:** Every category has a strict deadline; missed deadlines automatically escalate to the Admin and boost `priorityScore`.
3. **Crowd-prioritized duplicates:** Instead of flooding officers with duplicate tickets, citizens within 50m upvote existing open issues.
4. **Zero-login public transparency:** Anyone can audit all 198 Bangalore wards on `/scorecard`.
