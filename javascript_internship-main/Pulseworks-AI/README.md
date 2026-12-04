# PulseWorks AI

A simple, beginner-friendly React + Vite starter for managing AI workflow tasks.

## Setup

From the repository root, install each app's dependencies:

```bash
# Install the dashboard and API dependencies
npm --prefix javascript_internship-main/Pulseworks-AI install
npm --prefix javascript_internship-main/Backend install

# Configure the API environment as described in
# javascript_internship-main/Backend/README.md

# Start the dashboard
npm run dev

# In a second terminal, start the API
npm run dev:api
```

The root `build` and `preview` scripts also target the PulseWorks AI dashboard.
The dashboard currently uses local sample tasks; starting the API does not
connect the dashboard to it.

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
