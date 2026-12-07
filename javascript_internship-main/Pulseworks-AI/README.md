# PulseWorks AI

PulseWorks AI is a React + Vite task workspace backed by the project's
Express, MongoDB, and Socket.IO API. Members can assign tasks, follow activity,
receive notifications, and chat with other registered workspace members.

## Setup

From the repository root, install each app's dependencies:

```bash
# Install the dashboard and API dependencies
npm --prefix javascript_internship-main/Pulseworks-AI install
npm --prefix javascript_internship-main/Backend install

# Copy PulseWorks-AI/.env.example to PulseWorks-AI/.env and configure
# Backend/.env as described in javascript_internship-main/Backend/README.md

# Start the dashboard
npm run dev

# In a second terminal, start the API
npm run dev:api
```

The root `build` and `preview` scripts also target the PulseWorks AI dashboard.
The dashboard uses the API at `VITE_API_URL` (default
`http://localhost:3001/api`) and requires a running backend and MongoDB.
Create an account or sign in from the dashboard. The backend sets an HttpOnly
cookie used by both API requests and Socket.IO live updates.

## Creating a Fresh Project From Scratch (Reference)

If you were starting an empty folder (do not run inside this repo):

```bash
npm create vite@latest pulseworks-ai -- --template react
cd pulseworks-ai
npm install
npm install zod
```

## Available Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Build the app for production into `dist/`
- `npm run preview` — Preview the production build locally

## Environment Variables

| Variable | Description |
| --- | --- |
| `VITE_SYSTEM_BANNER` | Message displayed in the top system banner. Leave empty to hide the banner. |
| `VITE_API_URL` | Backend API base URL, including `/api`; defaults to `http://localhost:3001/api`. |
