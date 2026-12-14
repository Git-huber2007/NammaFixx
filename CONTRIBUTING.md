# Contributing to NammaFix

Thank you for contributing to **NammaFix** (*"Report it. Track it. Get it fixed."*).

## Quick Start

1. **Fork & Clone** the repository (or clone directly if you are a collaborator):
   ```bash
   git clone https://github.com/Git-huber2007/NammaFixx.git
   cd NammaFixx
   ```
2. **Create a feature branch** from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Configure environment variables**:
   - Copy `server/.env.example` → `server/.env`
   - Copy `client/.env.example` → `client/.env`
   - Never commit `.env` files or secrets.
4. **Install dependencies & run locally**:
   ```bash
   # Backend
   cd server && npm install && npm run dev

   # Frontend (new terminal)
   cd client && npm install && npm run dev
   ```

## Before Opening a Pull Request

Run the CI checks locally and confirm all pass:

```bash
# Server
cd server
npm run lint
npm test

# Client
cd client
npm run lint
npm run build
```

## Commit Style (Conventional Commits)

Use clear, scoped commits:
- `feat(auth): ...`
- `fix(complaints): ...`
- `docs: ...`
- `test: ...`
- `chore: ...`

## Pull Request Process

1. Push your branch to your fork or `origin`.
2. Open a Pull Request against `main` using the PR template.
3. Attach screenshots for any UI changes.
4. Wait for GitHub Actions CI (`lint`, `test`, `build`) to pass before merging.

## Reporting Bugs or Suggesting Features

Use the GitHub Issue templates in `.github/ISSUE_TEMPLATE/` to report bugs or propose improvements.
