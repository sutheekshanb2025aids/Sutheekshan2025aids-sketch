# Backend

This Express API connects to the local MongoDB service using the project-specific
database `javascript_internship`.

## Run locally

1. Make sure the MongoDB service is running.
2. Install dependencies with `npm install`.
3. Start the server with `npm run dev` (or `npm start`).

The `Backend/.env` file contains the local connection URI and is ignored by Git.
The default server port is `3001`; set `PORT` in `.env` to override it. The
`GET /api` endpoint reports whether MongoDB is connected, and `GET /health`
reports whether the HTTP API is running. MongoDB creates the database after the
first collection or document is written.

Set `ALLOWED_ORIGINS` to a comma-separated list of frontend origins when they
differ from `http://localhost:5173`.

Image uploads use Cloudinary and are optional. Set `CLOUDINARY_CLOUD_NAME`,
`CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `.env` to enable them.
Uploads accept JPEG or PNG files up to 2 MB.

## API

- `GET /api/tasks` lists tasks; supports `status`, `priority`, `page`, and
  `limit` query parameters.
- `GET /api/tasks/:id`, `POST /api/tasks`, `PATCH /api/tasks/:id`, and
  `DELETE /api/tasks/:id` retrieve and manage tasks.
- `GET /api/users` lists users; supports `role`, `page`, and `limit` query
  parameters.
- `GET /api/users/:id`, `POST /api/users`, `PATCH /api/users/:id`, and
  `DELETE /api/users/:id` retrieve and manage users.
- `POST /api/uploads/cloudinary` accepts a multipart `file` field and returns
  an `imageUrl` for an uploaded task image.

Task statuses are `To Do`, `In Progress`, or `Done`; priorities are `Low`,
`Medium`, or `High`. User roles are `Member` or `Admin`. List endpoints return
their records and pagination metadata. Invalid input returns a `400` response
with validation details.
