# Architecture notes

This document describes how the parts of EDMS fit together, based on the code that is present in this partial snapshot. See the [README](../README.md) for scope and what was left out.

## Components

| Component | Location | Responsibility |
| --- | --- | --- |
| SPA | `client/` | UI, routing, role-aware navigation, token storage |
| REST API | `server/API/` | Business logic, persistence, authorization |
| Identity provider | Firebase Auth | Password storage and sign-in; ID-token and session-cookie verification |
| Database | MongoDB (Mongoose) | Employees, devices, tickets, logs, learning material |
| Realtime | Socket.IO | Per-user connection tracking for notifications |
| Email | Nodemailer | Welcome email with temporary credentials |

## Authentication and sessions

Two layers of identity are used on purpose:

1. **Firebase** proves who the user is (ID token, then a Firebase session cookie via `createSessionCookie`).
2. **The app's own JWT** (`utils/jwtUtils.js`, signed with `JWT_SECRET`, 2-hour expiry) carries the user's **role**, which is read from the MongoDB employee record at login rather than from Firebase custom claims.

Middleware in `server/API/middleware/`:

| File | Export | Purpose |
| --- | --- | --- |
| `auth.js` | `verifyFirebaseSession`, `verifyRoleToken` | Check the Firebase session cookie; decode the app JWT and require a `role` claim |
| `authorizeRole.js` | `checkRole([...])` | Allow a request only if `req.user.role` is in the list |
| `checkRole.js` | `checkRole(role)` | Single-role variant |
| `verifyToken.js` | `verifyIdToken` | Verify a raw Firebase ID token |
| `verifySession.js` | default | Verify a session cookie |

Typical protected route:

```js
router.put('/:id/assign', verifyRoleToken, checkRole(['Admin', 'IT']), handler)
```

## Client

- **Router** (`client/src/router/index.js`) nests all authenticated pages under `Layout.vue`. A `beforeEach` guard redirects unauthenticated users to `/login` and users without a matching role (`meta.roles`) to `/unauthorized`.
- **Auth store** (`store/AuthStore.js`) signs in with Firebase, calls `sessionLogin`, and persists `token`, `role`, and `user` to `localStorage` so a refresh keeps the session.
- **Layout** chooses a sidebar component (`Admin`, `IT`, `HR`, `Employee`) from the current role.
- Client-side role checks are for UX only; the server is the authority.

## Data model (as visible in the snapshot)

Only `Device` is included in full:

```
Device
├── deviceID            "DEV-1000", generated server-side
├── deviceType
├── status
├── assignedTo          → Employee (nullable)
├── userHistory[]       { employeeID, checkout, return }
└── softwareInstalled
```

The remaining collections (employee, employee HR/other/search/log, device info/maintenance/software/user-history, ticket, learning center) exist in the full project but are redacted here.

## Onboarding sequence

1. An Admin/HR user submits name, email, phone, department, job title, and role.
2. The server generates an employee ID and username, creates the Firebase user with a temporary password, and saves the employee in MongoDB.
3. A welcome email with the temporary password is sent.
4. HR and IT each confirm their onboarding steps from their own pages.

## Real-time

`socket/socket.server.js` creates a Socket.IO server on the same HTTP server as Express, requires a `userId` in the handshake, and keeps a `userId → socket` map for targeted events.
