# EDMS — Employee & Device Management System

A web-based platform for managing employees and company hardware in one place: onboarding and offboarding, a device inventory with assignment tracking, IT support tickets, an internal learning center, and role-based access for Admin, HR, IT, and Employee users.

Built with **Vue 3**, **Express 5**, **MongoDB**, and **Firebase Authentication**. Originally developed as a charity project.

> [!IMPORTANT]
> **This is a partial, sanitized snapshot of proprietary software — not a complete or runnable application.**
> Many source files, database schemas, views, secrets, and configuration values were left out on purpose. What is here is meant to show the architecture, code style, and the approach to authentication and access control. See [What's included and what isn't](#whats-included-and-what-isnt).

---

## Features

| Area | What it does |
| --- | --- |
| **Authentication** | Firebase email/password sign-in exchanged for a server session cookie and a short-lived (2h) role-bearing JWT. |
| **Role-based access control** | Four roles (Admin, HR, IT, Employee) enforced in the router on the client and in middleware on the server. |
| **Onboarding** | HR/Admin create a new employee. The server provisions a Firebase account, stores the employee record, and emails a temporary password. HR and IT each confirm their part of the checklist. |
| **Offboarding** | Remove an employee's Firebase access and database record. |
| **Device inventory** | Create, edit, delete, and list devices; assign a device to an employee; keep a checkout/return history. |
| **IT tickets** | Any user can open a ticket; Admin and IT triage and update status. |
| **Learning center** | Admin and IT upload PDF training material; everyone can read it. |
| **Employee directory & profiles** | Searchable directory and self-service profile editing. |
| **Audit logs** | Employee activity log, viewable by Admin and IT. |
| **Real-time layer** | Socket.IO connection tracking for live notifications. |
| **Theming** | Light/dark mode persisted in the browser. |

## Tech stack

**Client** — Vue 3 (`<script setup>`), Vite, Vue Router, Pinia, Tailwind CSS, Axios, Firebase JS SDK, Socket.IO client

**Server** — Node.js (ESM), Express 5, Mongoose / MongoDB, Firebase Admin SDK, JSON Web Tokens, Multer (uploads), Nodemailer, Socket.IO, bcrypt

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI[Vue 3 SPA<br/>Pinia + Router]
    end
    subgraph Server[Express API]
        MW[Auth middleware<br/>session cookie · JWT · role check]
        RT[Routes → Controllers]
        WS[Socket.IO]
    end
    FB[(Firebase Auth)]
    DB[(MongoDB)]
    SMTP[[SMTP / Gmail]]

    UI -- Firebase sign-in --> FB
    UI -- ID token --> MW
    MW -- verify --> FB
    UI -- REST + Bearer JWT --> MW --> RT
    UI <-- events --> WS
    RT --> DB
    RT -- welcome email --> SMTP
```

**Login flow**

1. The client signs in with Firebase and obtains an ID token.
2. `POST /api/auth/sessionLogin` verifies the token, looks up the employee in MongoDB by `firebaseUid`, and takes the **role from MongoDB** (so role changes don't depend on Firebase claims).
3. The server sets a Firebase session cookie and returns an app JWT containing the user's role.
4. Subsequent API calls send `Authorization: Bearer <jwt>`; `verifyRoleToken` decodes it and `checkRole([...])` gates each endpoint.

## Roles and page access

Client-side routing (`client/src/router/index.js`) and the permission map (`client/src/lib/permissions.js`):

| Page | Admin | HR | IT | Employee |
| --- | :-: | :-: | :-: | :-: |
| Home / Profile / Learning Center | ✅ | ✅ | ✅ | ✅ |
| Employee Directory | ✅ | ✅ | ✅ | ✅ |
| Dashboard | ✅ | ✅ | ✅ | — |
| Devices | ✅ | ✅ | ✅ | — |
| Tickets | ✅ | — | ✅ | — |
| Onboarding / Offboarding | ✅ | ✅ | — | — |
| Confirm onboarding (HR step) | — | ✅ | — | — |
| Confirm onboarding (IT step) | — | — | ✅ | — |
| Settings | ✅ | ✅ | ✅ | ✅ |

Each role gets its own sidebar (`client/src/components/sidebar/`).

## REST API

Base path `/api`. "Roles" is the role check applied in the route file.

| Method | Endpoint | Roles | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/sessionLogin` | public | Exchange a Firebase ID token for a session cookie + JWT |
| POST | `/auth/logout` | — | Clear the session |
| GET | `/auth/verifyToken` | session | Validate the current session |
| PUT | `/auth/change-password` | authenticated | Change own password |
| POST | `/onboard` | Admin, HR | Create a new employee (Firebase + MongoDB + email) |
| POST | `/deboard/firebase`, `/deboard/mongo` | Admin, HR | Remove an employee's access/record |
| GET | `/employees` | authenticated | Employee directory |
| GET / PUT | `/employees/me` | authenticated | Read / update own profile |
| GET / POST | `/devices` | Admin, IT, HR / Admin | List / create devices |
| GET | `/devices/:id` | Admin, IT, HR | Device detail |
| PUT | `/devices/:id` | Admin, manager | Update a device |
| DELETE | `/devices/:id` | Admin | Delete a device |
| PUT | `/devices/:id/assign` | Admin, IT | Assign a device to an employee |
| POST | `/tickets` | any role | Open a ticket |
| GET | `/tickets` | Admin, IT | List all tickets |
| PUT | `/tickets/:id/status` | Admin, IT | Update ticket status |
| POST / GET | `/logs`, `/logs/my` | authenticated | Create log entry / list own logs |
| GET | `/logs` | Admin, IT | List all logs |
| GET / POST | `/learning/pdfs` | any role / Admin, IT | List / upload PDFs |
| PUT | `/learning/pdfs/:id` | Admin, IT | Edit PDF metadata |
| DELETE | `/learning/pdfs/:id` | Admin | Delete a PDF |

More detail in [docs/architecture.md](docs/architecture.md).

## Repository layout

```
.
├── client/                      Vue 3 + Vite single-page app
│   └── src/
│       ├── clientAPI/           API helpers
│       ├── components/          Layout and per-role sidebars
│       ├── firebase/            Firebase client setup
│       ├── lib/                 Axios instance, role → page permissions
│       ├── router/              Routes and navigation guard
│       ├── socket/              Socket.IO client
│       ├── store/               Pinia stores (auth, theme)
│       ├── utils/               Logger
│       └── views/               Pages (Home, Login, …)
├── server/
│   ├── .env.example             Required environment variables
│   └── API/
│       ├── config/              MongoDB connection
│       ├── controllers/         Request handlers
│       ├── firebaseServer/      Firebase Admin setup
│       ├── middleware/          Session, JWT, and role checks
│       ├── models/              Mongoose schemas
│       ├── routes/              Express routers
│       ├── socket/              Socket.IO server
│       ├── utils/               ID generation, JWT helpers, email
│       └── server.js            Entry point
└── docs/                        Architecture notes
```

## What's included and what isn't

This repository was published intentionally incomplete. Treat it as a reference, not a deliverable.

**Included**
- Express server entry point, route definitions, controllers, and auth/role middleware
- Pinia auth store, router with role guards, layout, sidebars, and the Home and Login views
- The `Device` schema and the ID/JWT/email utilities

**Left out on purpose**
- Most Mongoose schemas (`Employee`, `Ticket`, `LearningCenter`, and others) — present only as `Redacted` placeholders
- Most Vue views (Dashboard, Devices, Tickets, Onboarding, Deboarding, Profile, Settings, and others) and the theme store
- Credentials and deployment values: the MongoDB connection string, Firebase config and service-account key, server host/URLs, and email credentials. Placeholders such as `?` and `!!!!!!!` mark these spots
- Tests, CI, and deployment configuration

Because of this, `npm install` will work, but the app will **not** start as-is.

## Configuration

Environment variables are documented in [`server/.env.example`](server/.env.example). Secrets must never be committed; `.gitignore` excludes `.env` files and the Firebase service-account key.

## Working from a complete copy

If you have the full source:

```bash
# API
npm install               # repo root: shared deps (dotenv, jsonwebtoken, socket.io, ...)
cd server
cp .env.example .env      # fill in real values
npm install
npm run dev               # nodemon, http://localhost:5000
```

```bash
# Web client (separate terminal)
cd client
npm install
npm run dev               # Vite dev server
```

Requires Node.js 18+, a MongoDB instance, and a Firebase project with Email/Password sign-in enabled.

## License and use

Proprietary. All rights reserved. No license is granted to use, copy, modify, or distribute this code. It is published for viewing and portfolio purposes only. Contact the repository owner for permission.
