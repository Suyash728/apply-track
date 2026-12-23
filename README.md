# ApplyTrack

## Description

ApplyTrack helps students and job seekers track job and internship applications in one place. It keeps each posting, application date, status, and follow-up notes together so you can pick up where you left off.

## Features

- Add, edit, and delete applications with a company, role, location, applied date, job link, and notes.
- Change an application's status directly from the list. Available statuses are Applied, Interviewing, Offer, and Rejected.
- Search by company or role and filter by status. Dashboard totals cover all stored applications, including when the list is filtered.
- Use the same dashboard on desktop and mobile. The application table stacks its fields on smaller screens.

## Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, Vite 8, Tailwind CSS 4, Axios, Lucide React |
| Backend | Node.js, Express 5, Mongoose 9 |
| Database | MongoDB |
| Development | npm, ESLint, Nodemon, Docker for the local database |

## Architecture

```mermaid
flowchart LR
    Browser["React dashboard (client/)"] <-->|"JSON over HTTP"| API["Express routes and controllers (server/)"]
    API --> Model["Mongoose application model"]
    Model <--> DB[(MongoDB)]
```

The dashboard sends read and write requests to `/api/applications`. Express validates request fields and uses Mongoose to store records. The list endpoint returns both the filtered records and the overall status counts. `/api/health` is the API health endpoint.

## Setup

Install Node.js 22.12 or later with npm. The commands below use Docker to run MongoDB 8.0 locally. Run them from the root of the checkout.

```fish
npm --prefix server ci
npm --prefix client ci
cp server/.env.example server/.env
cp client/.env.example client/.env
docker run --detach --name apply-track-mongo \
  --publish 127.0.0.1:27017:27017 \
  --volume apply-track-mongo-data:/data/db \
  mongo:8.0
```

Copy the example files on first setup. Set `MONGO_URI` in `server/.env` to use an existing MongoDB instance. The server also reads `PORT` and optional `CORS_ORIGIN`. The client reads `VITE_API_URL` from `client/.env`.

## Run Instructions

With MongoDB running, start the API and the frontend in separate terminals from the project root.

**API**

```fish
npm --prefix server run dev
```

**Frontend**

```fish
npm --prefix client run dev
```

Open [ApplyTrack](http://localhost:5173). The API runs on port `5000`. Check it with `curl --fail http://localhost:5000/api/health`, which returns `{"status":"ok"}` when it is running.

For later sessions, restart the database container with `docker start apply-track-mongo`. The following commands check the source and build the frontend.

```fish
npm --prefix server run lint
npm --prefix client run lint
npm --prefix client run build
```

## Screenshots and Demo

![ApplyTrack dashboard with four fictional applications, status totals, search, and filters](docs/screenshots/applytrack-dashboard.png)

1. Click **Add Application**, enter a company and role, and save the record.
2. Change its status to **Interviewing** in the list and check the updated count on the dashboard.
3. Find the record using the search field or the **Interviewing** filter.
4. Open the edit action, add a follow-up note, then save and reopen the record to see that it persisted.

## Code0 Experience

ApplyTrack is a good fit for working with Code0 one user flow at a time. A focused prompt can name the React component, the Express endpoint it calls, and the result to check in the browser. For an inline status change, the row and the dashboard count should both update, and the new status should still be there after a reload. Running that check against MongoDB verifies that the change was saved.

## Code0 Tasks

Use these four prompts to work through the main ApplyTrack flows with Code0.

1. **Build the responsive dashboard.** Show total applications, interviews, offers, and rejections. Render the application list as a table on desktop and stack its fields on smaller screens.
2. **Build the application API.** Define the Mongoose schema and implement list, create, update, and delete operations under `/api/applications`. Return field-level validation errors for invalid input.
3. **Connect search, filters, and status updates.** Search by company or role, filter the list by status, and keep summary counts based on all records. Save status changes from the row and refresh the results.
4. **Build the add and edit dialog.** Require company and role, validate optional HTTP(S) job links, and display errors next to their fields. When reopening an application, load its saved values into the form.
