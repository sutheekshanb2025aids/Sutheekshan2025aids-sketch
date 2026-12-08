# Backend

This Express API connects to the local MongoDB service using the project-specific
database `javascript_internship`.

## Run locally

1. Make sure the MongoDB service is running.
2. Install dependencies with `npm install`.
3. Start the server with `npm run dev` (or `npm start`).

Run the backend tests with `npm test` from the `Backend` directory. They use
Node's built-in test runner and do not require a running MongoDB service.

The `Backend/.env` file contains the local connection URI and is ignored by Git.
The default server port is `3001`; set `PORT` in `.env` to override it. The
`GET /api` endpoint reports whether MongoDB is connected, and `GET /health`
reports whether the HTTP API is running. MongoDB creates the database after the
first collection or document is written.

Set `ALLOWED_ORIGINS` to a comma-separated list of frontend origins when they
differ from `http://localhost:5173`.

Authentication uses an HttpOnly JWT cookie. Before starting the backend, set
`JWT_SECRET` to a unique random value of at least 32 characters in
`Backend/.env` (for example, generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
Do not use the example placeholder as a production secret.

Image uploads use Cloudinary and are optional. Set `CLOUDINARY_CLOUD_NAME`,
`CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `.env` to enable them.
Uploads accept JPEG or PNG files up to 2 MB.

## API

- `GET /api/tasks` lists tasks; supports `status`, `priority`, `page`, and
  `limit` query parameters.
- `GET /api/tasks/:id`, `POST /api/tasks`, `PATCH /api/tasks/:id`, and
  `DELETE /api/tasks/:id` retrieve and manage tasks. Task owners can assign
  active users via an `assignees` array; assignees can update task status.
- `GET /api/users/directory` returns the active workspace member directory.
- `GET /api/activity` returns recent workspace activity.
- `GET /api/messages` lists recent workspace chat messages and
  `POST /api/messages` sends one.
- `GET /api/notifications` lists the signed-in user's notifications;
  `PATCH /api/notifications/:id/read` marks one as read.
- `GET /api/users` lists users; supports `role`, `page`, and `limit` query
  parameters.
- `GET /api/users/:id`, `POST /api/users`, `PATCH /api/users/:id`, and
  `DELETE /api/users/:id` retrieve and manage users.
- `POST /api/uploads/cloudinary` accepts a multipart `file` field and returns
  an `imageUrl` for an uploaded task image.
- `POST /api/auth/register` creates a Member account; `POST /api/auth/login`
  signs in and sets an HttpOnly cookie; `POST /api/auth/logout` clears it; and
  `GET /api/auth/me` returns the signed-in user.

Task, user, upload, activity, chat, and notification endpoints require
authentication. Members can manage their own tasks and profile, and can view
tasks assigned to them. Admin accounts can access all tasks and users;
new public registrations always receive the Member role. To grant Admin access,
change the user's `role` in MongoDB using an authorized administrative process.

Task statuses are `To Do`, `In Progress`, or `Done`; priorities are `Low`,
`Medium`, or `High`. User roles are `Member` or `Admin`. List endpoints return
their records and pagination metadata. Invalid input returns a `400` response
with validation details.

Socket.IO shares authenticated workspace message and activity events and sends
notifications to their recipients. It authenticates with the same HttpOnly
`token` cookie as the REST API.

This version has one shared workspace rather than separate team/workspace
records, so all active registered accounts can see workspace chat and activity.
Restrict account registration or add workspace membership before using it for
multiple unrelated organizations.
