# Duelie

**Know who's paying. Know what needs attention.**

Duelie is a lightweight invoice tracking and payment follow-up management application designed for freelancers and small businesses.

Its goal is to help users organize client invoices, monitor outstanding payments, and keep track of when to follow up — without the complexity of a full accounting platform.

> **Status:** In development

## The Problem

Freelancers and small business owners may track payments using spreadsheets, notes, chat messages, or memory. As the number of clients and invoices grows, it can become difficult to remember which invoices are unpaid, which clients need a reminder, and when to follow up again.

Duelie aims to make this process simpler by keeping invoice statuses and follow-up tasks in one place.

## Features

- **Accounts** — Sign in and keep each user's data separate.
- **Client Management** — Add and view clients.
- **Invoice Tracking** — Create, edit, and delete invoices.
- **Payment Monitoring** — Record payments and view outstanding, overdue, and paid invoices.
- **Follow-ups** — Record contact dates and plan the next follow-up.
- **Reminder Drafts** — Prepare and copy payment reminders. Duelie does not send emails.
- **Settings** — Save currency, region, payment terms, and reminder defaults.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Radix UI, Lucide React
- **Backend:** Python, FastAPI, SQLAlchemy, Pydantic
- **Database and auth:** Supabase (PostgreSQL)
- **Tooling:** Docker Compose, Pytest, GitHub Actions

## Project Structure

```text
Duelie/
├── frontend/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── auth.py
│   │   ├── database.py
│   │   └── main.py
│   ├── Dockerfile
│   └── requirements.txt
├── .github/workflows/
├── compose.yaml
└── README.md
```

## Getting Started

You need Docker and a Supabase project that already has the Duelie tables. Database migrations are not included yet.

1. Create `backend/.env`. Never commit this file.

   ```env
   DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/postgres
   SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   SUPABASE_KEY=YOUR-PUBLISHABLE-KEY
   ```

2. Start the app:

   ```bash
   docker compose up -d --build
   ```

3. Open the app at http://localhost:8443. API docs are at http://localhost:8000/docs.

## Running Tests

```bash
docker compose exec backend python -m pytest app
```

## Project Goals

1. Build a simple and intuitive invoice management experience.
2. Help users identify overdue payments and upcoming follow-ups.
3. Reduce the mental effort involved in tracking client payments.
4. Validate the product's usefulness with freelancers and small businesses.
5. Develop a foundation for a potential subscription-based SaaS.

## Development Philosophy

Duelie prioritizes simplicity, practical workflows, and features that solve real problems. The initial focus is on invoice visibility and follow-up management before introducing more advanced automation.

## License

All rights reserved. Unless a license is added to this repository, the code is not granted an open-source license for reuse or redistribution.

---

Built with the goal of making payment tracking simpler for freelancers.
