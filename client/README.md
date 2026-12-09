# EDMS client

Vue 3 single-page app for the Employee & Device Management System. See the [root README](../README.md) for the project overview and the note about this being a partial snapshot.

## Stack

Vue 3 (`<script setup>`) · Vite · Vue Router · Pinia · Tailwind CSS · Axios · Firebase JS SDK · Socket.IO client

## Scripts

```bash
npm install
npm run dev       # start the Vite dev server
npm run build     # production build to dist/
npm run preview   # preview the production build
npm run lint      # ESLint
```

## Configuration

Placeholders (`?`) in `src/firebase/Firebase.js` and `src/store/AuthStore.js` stand in for the Firebase web config and the API base URL, which are not published. Replace them with your own values.

## Structure

```
src/
├── clientAPI/    API helpers
├── components/   Layout and role-specific sidebars
├── firebase/     Firebase client setup
├── lib/          Axios instance and role → page permissions
├── router/       Routes with role guards
├── socket/       Socket.IO client
├── store/        Pinia stores
├── utils/        Logger
└── views/        Pages
```

Route access is defined in `src/router/index.js` (`meta.roles`) and mirrored in `src/lib/permissions.js`. Client-side checks only shape the UI; the API enforces authorization.
