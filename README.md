# Hydration Helper API

A REST API for tracking daily water intake, hydration goals, and the health conditions that change how much water a person needs, with JWT login and role-based access.
Built with Node.js, Express, Sequelize, and SQLite. Sample data is fictional (Claude and ChatGPT helped make it), and the condition values are not medical advice.

- **Live API:** https://hydration-helper-api.onrender.com
- **GitHub repository:** https://github.com/Ronan-Chr/Hydration-Helper-API
- **Postman collection (import into Postman):** [`postman_collection.json`](postman_collection.json) ([raw file](https://raw.githubusercontent.com/Ronan-Chr/Hydration-Helper-API/main/postman_collection.json))
- **Postman documentation:** https://www.postman.com/ronan-chr-6730169/hydration-helper-api/collection/kkgww16/hydration-helper-api-final

## Features

- CRUD for users, conditions, user conditions, intake logs, and goals
- Registration, login, logout, bcrypt password hashing, 7-day JWTs
- Two roles (user and admin) with ownership checks
- Search, filtering, and pagination on every list, plus a daily progress report
- Validation, JSON error messages, request logging
- 64 Jest and Supertest tests

## Local setup

Requires Node.js 20 or later.

```bash
npm install
cp .env.example .env     # then fill in JWT_SECRET
npm run seed             # creates tables and sample data (erases existing data)
npm start                # http://localhost:3000
npm test                 # uses hydration_test.db
```

| Script | What it does |
|---|---|
| `npm run setup` | Recreates empty tables (erases data) |
| `npm run seed` | Recreates tables and loads sample data (erases data) |
| `npm start` | Starts the server on `PORT` |
| `npm test` | Runs the Jest and Supertest tests against the test database |
| `npm run render-start` | Seeds, then starts the server (used by Render) |

## Environment variables

| Name | Purpose |
|---|---|
| `JWT_SECRET` | Required. A long random string used to sign login tokens |
| `SEED_PASSWORD` | Password for the sample accounts. Defaults to `password123` |
| `DB_NAME` | SQLite file name. Defaults to `hydration.db` |
| `DB_TEST_NAME` | SQLite file used by the tests. Defaults to `hydration_test.db` |
| `NODE_ENV` | `development`, `test`, or `production` |
| `PORT` | Defaults to 3000 |

## Authentication

Sample accounts (password is your `SEED_PASSWORD`, or `password123` if it is not set):

| Email | Role |
|---|---|
| admin@example.com | admin |
| maya.patel@example.com | user |
| jordan.lee@example.com | user |

On the live API the sample accounts use a private `SEED_PASSWORD`, which is included with my project submission.

| Method | URL | Auth | Body | Success |
|---|---|---|---|---|
| POST | `/api/auth/register` | none | username, email, password (8 to 72), weightKg, age (optional activityLevel, climate) | 201 `{ message, user, token }` |
| POST | `/api/auth/login` | none | email, password | 200 `{ message, user, token }` |
| POST | `/api/auth/logout` | token | none | 200 `{ message }` |
| GET | `/api/auth/me` | token | none | 200 user |

Registration always creates a regular user. Sending `"role": "admin"` is ignored.
Send the token on every other request: `Authorization: Bearer <token>`.
Logout invalidates all of that user's tokens. Passwords are stored as bcrypt hashes and never returned.

## Roles and permissions

| Action | User | Admin |
|---|---|---|
| View users | own profile | all |
| Create users or change a role | no | yes |
| Update or delete a user | own account | any |
| View conditions | all | all |
| Create, update, or delete conditions | no | yes |
| Goals, intake logs, and user conditions | own only | all |
| Daily progress | own only | all |

Trying to reach another user's data returns 403 `You can only access your own data`. A role that is not allowed returns 403 `You do not have permission to do that`.

## Endpoints

Each of `users`, `conditions`, `user-conditions`, `intake-logs`, and `goals` supports:

| Method | URL | Success |
|---|---|---|
| GET | `/api/{resource}?page=&limit=` | 200 list |
| GET | `/api/{resource}/:id` | 200 record with related records |
| POST | `/api/{resource}` | 201 created record |
| PUT | `/api/{resource}/:id` | 200 updated record (only sent fields change) |
| DELETE | `/api/{resource}/:id` | 200 success message |

Without `page` or `limit`, the whole list is returned. With them, `page` defaults to 1 and `limit` defaults to 10, maximum 100. List response:

```json
{ "message": "Goals retrieved successfully", "goals": [], "total": 0, "page": 1, "limit": 10 }
```

Required body fields:

| Resource | POST body |
|---|---|
| users (admin) | username, email, password, weightKg, age (optional activityLevel, climate, role) |
| conditions (admin) | name, adjustmentType, adjustmentValue, sourceUrl (optional requiresDoctor) |
| user-conditions | userId, conditionId |
| intake-logs | amountMl, userId (optional loggedAt) |
| goals | dailyGoalMl, userId (optional reminderIntervalMinutes) |

### Filters and report

| URL | Parameters |
|---|---|
| `GET /api/users` (admin) | `search` (username or email), `activityLevel`, `climate` |
| `GET /api/conditions` | `search` (name), `adjustmentType`, `requiresDoctor` |
| `GET /api/intake-logs` | `date` (YYYY-MM-DD), `userId` (admin) |
| `GET /api/user-conditions` | `conditionId`, `userId` (admin) |
| `GET /api/users/:id/progress` | `date` (YYYY-MM-DD, defaults to today) |

Progress response:

```json
{ "message": "Progress retrieved successfully", "userId": 1, "date": "2026-12-20", "dailyGoalMl": 2700, "totalMl": 1500, "remainingMl": 1200, "percentComplete": 56, "goalReached": false }
```

## Data model

| Resource | Fields and rules |
|---|---|
| User | username, email (required, unique, valid email); password (8 to 72, hashed); role (user or admin, default user); weightKg (20 to 400); age (1 to 120); activityLevel (sedentary, light, moderate, active, very_active); climate (cold, temperate, hot, humid) |
| Condition | name (required, unique); adjustmentType (multiplier or flat); adjustmentValue; sourceUrl (valid URL); requiresDoctor (default false) |
| UserCondition | userId, conditionId (both must exist; a user can have each condition once) |
| IntakeLog | amountMl (1 to 5000); loggedAt (defaults to now); userId |
| Goal | dailyGoalMl (500 to 10000); reminderIntervalMinutes (15 to 480, default 60); userId (one goal per user) |

- A user has one goal and many intake logs.
- Users and conditions are many-to-many through UserConditions.
- Deleting a user deletes their goal, intake logs, and condition links.

## Errors

`{ "error": "message", "messages": ["..."] }` (`messages` appears for validation errors).

| Status | Meaning |
|---|---|
| 400 | Invalid input, invalid ID, or invalid filter value |
| 401 | Missing, invalid, expired, or logged out token, or wrong login |
| 403 | Your role does not allow this, or the data belongs to another user |
| 404 | Not found |
| 409 | Username, email, or user condition already exists |
| 500 / 503 | Server or database error |

## Testing

`npm test` runs 64 Jest and Supertest tests in `tests/api.test.js` against a separate test database. They cover CRUD for every resource, validation and error cases, registration, login, logout, missing and fake tokens, role checks, ownership checks, search, filters, pagination, and daily progress.

## Deploying to Render

1. Create a Web Service from this repository. Build command: `npm install && npm rebuild sqlite3 --build-from-source` (builds the SQLite driver for Render's Linux). Start command: `npm run render-start`.
2. Set `JWT_SECRET`, `SEED_PASSWORD`, `DB_NAME=hydration.db`, and `NODE_ENV=production`.
3. The free plan sleeps when unused, so the first request can take about 50 seconds. The SQLite database resets to the sample data on every restart.

## Future improvements

- Calculate each user's daily goal from their weight, age, activity level, climate, and conditions
- Water reminders using `reminderIntervalMinutes`
- Weekly and monthly history with streaks
- PostgreSQL so data is kept when the server restarts
- Password reset and login rate limiting

## Postman screenshots

| Request | Screenshot |
|---|---|
| Get all users | ![Get all users](screenshots/get-all-users.jpg) |
| Get user by ID | ![Get user by ID](screenshots/get-user-by-id.jpg) |
| Create user | ![Create user](screenshots/create-user.jpg) |
| Update user | ![Update user](screenshots/update-user.jpg) |
| Delete user | ![Delete user](screenshots/delete-user.jpg) |
| Create intake log | ![Create intake log](screenshots/create-intake-log.jpg) |
| Validation error (400) | ![Validation error](screenshots/validation-error.jpg) |
| Not found error (404) | ![Not found error](screenshots/not-found-error.jpg) |

## Author

Ronan Christie, Application Development I: Backend
