# Duelie

**Know who's paying. Know what needs attention.**

Duelie is a lightweight invoice tracking and payment follow-up management application designed for freelancers and small businesses.

Its goal is to help users organize client invoices, monitor outstanding payments, and keep track of when to follow up — without the complexity of a full accounting platform.

> **Status:** In development

## The Problem

Freelancers and small business owners may track payments using spreadsheets, notes, chat messages, or memory. As the number of clients and invoices grows, it can become difficult to remember which invoices are unpaid, which clients need a reminder, and when to follow up again.

Duelie aims to make this process simpler by keeping invoice statuses and follow-up tasks in one place.

## Planned Features

- **Invoice Tracking** — Create and manage invoices and monitor their payment status.
- **Client Management** — Keep client information organized.
- **Payment Monitoring** — View outstanding, overdue, and paid invoices.
- **Follow-up Dashboard** — Identify invoices and clients that need attention.
- **Reminder Templates** — Prepare and customize payment reminder messages.
- **Follow-up Scheduling** — Record previous contact dates and plan the next follow-up.

Features will be implemented incrementally as the project develops.

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide React

### Backend

- Python
- FastAPI
- SQLAlchemy
- Pydantic
- Alembic

### Database

- PostgreSQL

### Development Tools

- Git
- GitHub
- Pytest

## Project Structure

The project is planned to use a monorepo structure:

```text
``Duelie/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── AGENTS.md
│   ├── CLAUDE.md
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── backend/
├── node_modules/          # Old location; clean up later
├── pnpm-lock.yaml         # Decide whether to keep
├── vite.config.ts.bak
├── .gitignore
└── README.md`
``
```

The structure may change as development progresses.

## Getting Started

Setup instructions will be added once the initial frontend and backend implementations are ready.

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
