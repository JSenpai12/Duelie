# Duelie

**Know who's paying. Know what needs attention.**

Duelie is a lightweight invoice tracking and payment follow-up management application designed for freelancers and small businesses.

Its goal is to help users organize client invoices, monitor outstanding payments, and keep track of when to follow up — without the complexity of a full accounting platform.

> **Status:** In development

## The Problem

Freelancers and small business owners may track payments using spreadsheets, notes, chat messages, or memory. As the number of clients and invoices grows, it can become difficult to remember which invoices are unpaid, which clients need a reminder, and when to follow up again.

Duelie aims to make this process simpler by keeping invoice statuses and follow-up tasks in one place.

## Features

The application is being developed incrementally. The frontend screens and backend/database integration are at different stages of completion.

| Feature | Current status |
|---|---|
| **Client Management** | Adding and listing clients are implemented and connected to the database. |
| **Invoice Tracking** | Create and edit functionality has been added; persistence after refresh and deletion still need verification/fixing. |
| **Payment Monitoring** | Screen is implemented; it depends on invoice data being correctly persisted. |
| **Follow-up Dashboard** | Screen is implemented; it depends on invoice data being correctly persisted. |
| **Follow-up Scheduling** | Uses the invoice route to save scheduling information; not yet verified end to end. |
| **Reminder Templates** | Reminder screen exists; tone and other settings are not yet persisted. |

These statuses describe the current development state and may change as features are tested and completed.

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

### Database and Authentication

- PostgreSQL
- Supabase

### Development and Containerization

- Docker
- Docker Compose
- Git
- GitHub

### Planned Development Tools

- Alembic — database migrations
- Pytest — automated backend tests

## Application Architecture

The application follows a frontend–backend–database architecture:

```text
User's Browser
     |
     v
React + TypeScript (Frontend)
     |
     | HTTP requests to the API
     v
FastAPI + SQLAlchemy (Backend)
     |
     | PostgreSQL connection
     v
Supabase PostgreSQL (Database)
```

The frontend communicates with the backend API. The backend handles application logic and database operations; the frontend should not connect directly to PostgreSQL.

## Project Structure

The repository uses a monorepo layout. The main application directories and root-level configuration files are shown below; individual files may change as development progresses.

```text
Duelie/
├── frontend/             # React + TypeScript application
├── backend/              # FastAPI application
├── compose.yaml          # Docker Compose services
├── .gitignore
└── README.md
```

Keep generated dependencies and build output (such as `node_modules/` or frontend `dist/`) out of the documented source tree unless they are intentionally tracked.

## Getting Started

### Prerequisites

- Docker Engine
- Docker Compose plugin
- A Supabase project with the required database schema

### 1. Clone the repository

```bash
git clone <repository-url>
cd Duelie
```

### 2. Configure environment variables

Create the backend environment file at `backend/.env` and provide the values expected by the backend:

```env
DATABASE_URL=your_supabase_session_pooler_connection_string
DEV_USER_ID=your_supabase_test_user_uuid
```

- `DATABASE_URL` — the PostgreSQL connection string for your Supabase database. Use the connection method configured for this project (currently documented in the project setup as the Supabase Session Pooler).
- `DEV_USER_ID` — the UUID of the Supabase Auth test user used by the current development setup.

Use your own values locally. **Never commit the real `.env` file, database password, or credentials to Git.** Make sure `backend/.env` is included in `.gitignore`.

### 3. Start the application

From the repository root, run:

```bash
docker compose up -d
```

To build or rebuild the images as well as start the services, run:

```bash
docker compose up -d --build
```

With the current local development configuration, the frontend is expected at `http://localhost:5173` and the FastAPI documentation at `http://localhost:8000/docs`.

To stop the services:

```bash
docker compose down
```

If a service does not start, inspect its logs with:

```bash
docker compose logs -f
```

## Current Development Priorities

1. Verify invoice creation, editing, deletion, and persistence after a page refresh.
2. Verify payment monitoring and follow-up scheduling against saved invoice data.
3. Implement authentication and verify user identity in the backend.
4. Scope database queries so users can only access their own clients and invoices.
5. Persist reminder templates and user settings.
6. Add and use Alembic migrations and Pytest coverage.
7. Prepare and deploy the frontend and backend for production.

> **Security note:** The current development setup uses `DEV_USER_ID` for testing. This is not a substitute for production authentication. Before real users or real data are supported, the backend must verify each user's access token and scope every user-owned database query to the authenticated user. Do not expose the development configuration as a production authentication mechanism.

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
