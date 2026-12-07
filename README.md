# COMP3123 Assignment 2: Employee Management System (MERN)

**Student:** Zuheib Abdirahman, 101549351
**Course:** COMP 3123 Full Stack Development I, George Brown College

A full-stack employee management app. Users sign up, log in and manage **their own** employees: list, add, view, update, delete, search by department/position, and upload a profile picture for each employee.

## Technologies

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router 6, Axios, TanStack Query, React-Bootstrap / Bootstrap 5 |
| Backend | Node.js, Express 4, Mongoose 8, JWT (jsonwebtoken), bcryptjs, Multer, Helmet, express-rate-limit, express-validator, Morgan |
| Database | MongoDB 7 |
| DevOps | Docker, Docker Compose (mongo, mongo-express, backend, frontend) |
| Testing | Postman collection + manual UI testing |

## Architecture

```
 Browser (React app, :3000)
      |  HTTPS/HTTP + JSON / multipart, header: Authorization: Bearer <JWT>
      v
 Express API (:5000)  ---- /uploads/* (profile pictures, served statically)
      |  Mongoose (mongodb://mongo:27017/comp3123_assignment2)
      v
 MongoDB (internal Docker network only)  <---- mongo-express (:8081, DB viewer)
```

- The React app never talks to MongoDB. It only calls the REST API through one shared Axios instance.
- The API checks the JWT on every `/api/v1/emp/*` request and adds `owner: <user id from the token>` to every database query, so users only ever see their own employees.
- Picture files are stored on disk in `backend/uploads` (a Docker volume). MongoDB stores only the path (`profile_picture: "/uploads/<uuid>.png"`).

## Project structure

```
101549351_comp3123_assignment2_reactjs/
├── docker-compose.yml
├── .env.example                 # used by docker compose
├── postman/COMP3123_Assignment2.postman_collection.json
├── backend/
│   ├── Dockerfile
│   ├── .env.example
│   ├── logs/                    # app.log, access.log (not committed)
│   ├── uploads/                 # profile pictures (not committed)
│   └── src/
│       ├── server.js            # DB connection + start
│       ├── app.js               # helmet, cors, logging, routes, /health
│       ├── controllers/         # user + employee logic
│       ├── middleware/          # auth (JWT), upload (multer), rate limit, validate, error handler
│       ├── models/              # User, Employee
│       ├── routes/
│       ├── utils/               # logger, AppError
│       └── validators/          # express-validator rules
└── frontend/
    ├── Dockerfile, nginx.conf
    ├── .env.example
    └── src/
        ├── api/                 # axiosClient.js (shared instance + interceptors), authApi, employeeApi
        ├── components/          # AppNavbar, ProtectedRoute, PublicOnlyRoute, EmployeeForm, Avatar, ConfirmDeleteModal, ErrorBoundary (class component)
        ├── context/             # AuthContext (session), ToastContext (notifications)
        ├── hooks/               # useDebounce
        ├── pages/               # Login, Signup, EmployeeList, AddEmployee, EmployeeDetails, EditEmployee, NotFound
        └── utils/               # session, errors, format, validation
```

## Installation and running

### 1. Clone

```bash
git clone https://github.com/<your-username>/101549351_comp3123_assignment2_reactjs.git
cd 101549351_comp3123_assignment2_reactjs
```

### 2. Configure environment variables

```bash
cp .env.example .env                    # for Docker
cp backend/.env.example backend/.env    # for running the backend without Docker
cp frontend/.env.example frontend/.env  # for running the frontend without Docker
```

Change `JWT_SECRET` and `ME_PASSWORD` to your own values.

### 3a. Run with Docker (recommended)

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| React app | http://localhost:3000 |
| API | http://localhost:5000/api/v1 |
| Health check | http://localhost:5000/health |
| mongo-express | http://localhost:8081 (login from `ME_USERNAME` / `ME_PASSWORD`) |

Stop with `docker compose down` (add `-v` to also delete the database and uploads volumes).

### 3b. Run locally without Docker

Requires Node.js 18+ and MongoDB running on `127.0.0.1:27017`.

```bash
# terminal 1
cd backend
npm install
npm run dev

# terminal 2
cd frontend
npm install
npm run dev
```

The frontend is created with **Vite** (not create-react-app) and runs on http://localhost:3000.

### 4. Open the app

Go to http://localhost:3000, create an account on **Sign Up**, then log in.

### 5. Run the API tests

Import `postman/COMP3123_Assignment2.postman_collection.json` into Postman and run the folders in order. Login saves the token automatically into the `token` collection variable. For upload requests, choose a file in the `profile_picture` form-data field.

## Configuration

**Backend** (`backend/.env` or root `.env` for Docker)

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGODB_URI` | MongoDB connection string (Docker sets `mongodb://mongo:27017/comp3123_assignment2`) | `mongodb://127.0.0.1:27017/comp3123_assignment2` |
| `JWT_SECRET` | Secret used to sign JWTs | long random string |
| `JWT_EXPIRES_IN` | Token lifetime | `1h` |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma separated, no wildcard | `http://localhost:3000` |
| `MAX_FILE_SIZE` | Max picture size in bytes | `2097152` (2 MB) |
| `AUTH_RATE_LIMIT_MAX` | Login/signup attempts allowed per window per IP | `10` |
| `AUTH_RATE_LIMIT_WINDOW_MS` | Rate-limit window | `900000` (15 min) |
| `NODE_ENV` | `development` / `production` | |

**Frontend** (`frontend/.env`, or Docker build arg)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend origin, e.g. `http://localhost:5000`. Public, visible in the browser. Never put secrets here. |

**Docker only:** `ME_USERNAME`, `ME_PASSWORD` for mongo-express.

## API

Base URL: `http://localhost:5000/api/v1`. Errors always return JSON: `{ "status": false, "message": "...", "errors": [{ "field", "message" }] }`.

| # | Method | Endpoint | Auth | Success | Description |
|---|---|---|---|---|---|
| 1 | POST | `/user/signup` | no | 201 | Body `{ username, email, password }`. 409 if username/email exists. |
| 2 | POST | `/user/login` | no | 200 | Body `{ username, password }` **or** `{ email, password }`. Returns `{ message, token, user }`. 401 on bad credentials. |
| 3 | GET | `/emp/employees` | yes | 200 | List the logged-in user's employees. |
| 4 | POST | `/emp/employees` | yes | 201 | Create. JSON or `multipart/form-data` with optional `profile_picture` file. |
| 5 | GET | `/emp/employees/{eid}` | yes | 200 | One owned employee. 404 if not found or owned by someone else. |
| 6 | PUT | `/emp/employees/{eid}` | yes | 200 | Update any fields. Optional new `profile_picture` replaces the old file; `remove_picture=true` removes it. |
| 7 | DELETE | `/emp/employees?eid=xxx` | yes | 204 | Delete an owned employee and its picture file. |
| 8 | GET | `/emp/employees/search?department=&position=` | yes | 200 | Case-insensitive partial match on department and/or position, only the user's own employees. Returns `[]` if nothing matches. 400 if neither parameter is given. |
| - | GET | `/health` | no | 200 | `{ status: "ok", database: "connected", uptime, timestamp }` |

**Employee fields:** `first_name`, `last_name`, `email`, `position`, `department`, `salary` (number), `date_of_joining` (YYYY-MM-DD), `profile_picture` (path or null), `owner`, `created_at`, `updated_at`.

**Picture upload rules:** field name `profile_picture`; JPEG, PNG or WebP only (MIME type **and** file signature checked); max 2 MB; stored with a random UUID file name and an extension chosen by the server (the original name is never used, which blocks path traversal and executable uploads); old file deleted on replace or employee delete; returned by GET as `/uploads/<file>`. Wrong type or too large returns 400.

## Authentication and authorization

1. **Signup:** the password is hashed with bcrypt (12 salt rounds) and only the hash is stored.
2. **Login:** username or email plus password. On success the API returns a JWT signed with `JWT_SECRET`, containing the user id (`sub`) and expiring after `JWT_EXPIRES_IN`.
3. **Frontend storage:** the token and basic user info are saved in `localStorage` so the session survives a refresh (`src/utils/session.js`). `AuthContext` exposes `login`, `logout` and `isAuthenticated`.
4. **Sending the token:** the Axios request interceptor in `src/api/axiosClient.js` adds `Authorization: Bearer <token>` to every request.
5. **Expired/invalid token:** the API returns 401; the Axios response interceptor clears the session and redirects to `/login?session=expired`. Tokens are also checked for expiry on the client before use.
6. **Ownership:** the `auth` middleware puts the user id from the verified token on `req.user`. Every employee query includes `owner: req.user.id`, and new employees get `owner` from the token, never from the request body. Another user's employee id returns **404**, so the API does not even reveal that it exists. Typing `/employees/<other user's id>` in the browser shows "Employee not available".

**Security trade-off of localStorage:** any JavaScript running on the page can read `localStorage`, so an XSS bug could steal the token. React escapes output by default and the app uses no `dangerouslySetInnerHTML`, which lowers that risk. A safer design is for the backend to set the JWT in an `httpOnly; Secure; SameSite=Strict` cookie, which JavaScript cannot read (CSRF protection would then be needed).

## Security

- **Passwords:** bcrypt hashes, never returned by the API (`select: false`), never logged.
- **JWT:** signed with a secret from env vars, with an expiry.
- **Helmet:** secure HTTP headers. `crossOriginResourcePolicy: cross-origin` so the React app on another port can display `/uploads` images.
- **Rate limiting:** `/user/login` and `/user/signup` allow 10 requests per 15 minutes per IP, then return **429** with a JSON message, shown in the UI.
- **Validation:** express-validator on all body/query/params data (400 with field errors). Search input is regex-escaped before use, which prevents ReDoS/regex injection. Mongo ids are validated.
- **CORS:** only `CORS_ORIGIN` is allowed (no wildcard), with the `Authorization` header and GET/POST/PUT/DELETE methods.
- **Uploads:** type, signature and size limits, generated names, served with `nosniff`.
- **Secrets:** only in `.env` files (git-ignored); `.env.example` files are provided.
- **Errors:** a central error handler returns clean JSON; stack traces are only written to the server log, never sent to the client.

## Frontend

| Route | Access | Page |
|---|---|---|
| `/login` | public (logged-in users redirected to `/employees`) | Login with username or email |
| `/signup` | public | Sign up |
| `/employees` | protected | Employee table + search (department / position, debounced, backend search API, clear button) |
| `/employees/add` | protected | Add form with picture preview |
| `/employees/:id` | protected | Details with picture, Update and Delete |
| `/employees/:id/edit` | protected | Pre-filled update form, replace or remove picture |
| `*` | any | 404 Not Found |

- **Protected routes:** `ProtectedRoute` redirects to `/login` when there is no valid token. After logout the token and cached data (TanStack Query cache) are cleared and navigation uses `replace`, so the browser Back button cannot show protected pages.
- **Data fetching:** TanStack Query (`useQuery` / `useMutation`) handles loading, error, empty states and refreshing after changes.
- **Forms:** controlled components, client-side validation that matches the backend rules, submit button disabled while saving, backend field errors shown under the inputs.
- **UI:** React-Bootstrap, responsive (the table scrolls and hides salary/date columns on small screens, the navbar collapses), labelled inputs, toasts for success/failure, delete confirmation modal.
- **Errors:** `src/utils/errors.js` turns 400/401/403/404/409/429/500 and network failures into friendly messages. `ErrorBoundary` (a class component) prevents a blank page if rendering fails.

## Logging and health check

- `backend/logs/app.log`: startup, DB connection, signups/logins (username only), warnings (4xx), errors (5xx with stack, server-side only), rate-limit events.
- `backend/logs/access.log`: HTTP access log (Morgan "combined": method, URL, status, time, user agent).
- **Never logged:** passwords, request bodies, JWT secret, tokens / `Authorization` header.
- In Docker, `backend/logs` is mounted from the host so the logs can be opened directly.
- **Health check:** `GET http://localhost:5000/health` → `200 { "status": "ok", "database": "connected", "uptime": 42, "timestamp": "..." }`. Docker Compose uses it for the backend healthcheck; the frontend waits until the backend is healthy.

## Docker notes

- 4 services: `mongo` (named volume `mongo_data`), `mongo-express`, `backend`, `frontend`.
- The backend connects with the service name `mongo`, not `localhost`.
- MongoDB is **not** published to the host; it is only reachable inside the Compose network (use mongo-express to view data).
- Uploaded pictures persist in the named volume `uploads_data`.
- Secrets come from the git-ignored `.env` file, not from `docker-compose.yml` or the Dockerfiles.

## Test accounts (for marking)

Create these with the Sign Up page or the Postman collection (non-sensitive test data):

| User | Username | Email | Password |
|---|---|---|---|
| A | `userA` | `usera@example.com` | `Password123` |
| B | `userB` | `userb@example.com` | `Password123` |

## Known limitations

- Pictures are stored on local disk/volume. A cloud deployment with an ephemeral disk would need Cloudinary or similar.
- The JWT is kept in `localStorage` (see the trade-off above); there is no refresh token, so users log in again after `JWT_EXPIRES_IN`.
- The rate limiter keeps counts in memory, so they reset when the backend restarts.
