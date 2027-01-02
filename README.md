# Duelie

Invoice tracking and payment follow-up for freelancers and small businesses.

**Live app:** https://duelie-1.onrender.com

## Tech stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** FastAPI (Python)
- **Database and auth:** Supabase (PostgreSQL)
- **Containers:** Docker
- **Hosting:** Render (static site for the frontend, web service for the backend)

## Features

- Landing page, signup and login
- Separate data for each account
- Clients and invoices

## Project structure

```
Duelie/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── main.py
│   │   └── test_auth.py
│   ├── db/
│   │   └── schema.sql
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   ├── auth-background.tsx
│   │   ├── auth.tsx
│   │   ├── charts.tsx
│   │   ├── duelie.ts
│   │   ├── index.css
│   │   ├── landing.tsx
│   │   ├── main.tsx
│   │   ├── ui.tsx
│   │   ├── vite-env.d.ts
│   │   └── workflows.tsx
│   ├── Dockerfile
│   ├── Dockerfile.prod
│   ├── index.html
│   ├── nginx.conf
│   ├── package-lock.json
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── AGENTS.md
├── CLAUDE.md
├── compose.yaml
└── README.md
```

## Getting started

1. Create a Supabase project and run `backend/db/schema.sql` in its SQL editor.
2. Add your environment variables. The frontend needs:

   ```
   VITE_SUPABASE_URL=
   VITE_SUPABASE_PUBLISHABLE_KEY=
   ```

   Add any other variables used by `frontend/src/api.ts` and the backend.

3. Start the app:

   ```bash
   docker compose up --build
   ```

## Tests

```bash
cd backend
python -m pytest
```

## Deployment

The frontend is a Render Static Site. It needs this rule under **Redirects/Rewrites** so that `/login`, `/signup` and `/dashboard` load correctly:

| Source | Destination   | Action  |
| ------ | ------------- | ------- |
| `/*`   | `/index.html` | Rewrite |
