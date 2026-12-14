# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| `main` (v1.0.x) | Yes |

## Reporting a Vulnerability

Please do **not** open a public GitHub issue for security vulnerabilities.

Instead, report security concerns privately to the repository maintainer via GitHub Security Advisories:
- https://github.com/Git-huber2007/NammaFixx/security/advisories/new

Include:
- Affected endpoint or component
- Steps to reproduce
- Potential impact

We will acknowledge reports within 48 hours and coordinate a fix before public disclosure.

## Security Controls Built In
- Password hashing with `bcryptjs` (12 salt rounds)
- JWT stored in `httpOnly` cookies (`secure` + `sameSite: 'none'` in production)
- Role-Based Access Control (RBAC) and ward-ownership enforcement on all protected API routes
- `helmet`, CORS origin whitelist, `express-rate-limit`, and `express-mongo-sanitize`
- Multer file-type and size validation (jpg/png/webp, max 5 MB, max 3 images)
