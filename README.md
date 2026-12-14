# Final Project Part 1: Hydration Helper API

A RESTful API for tracking daily water intake, hydration goals, and the health conditions that change how much water a person needs. Built with Node.js, Express.js, and Sequelize ORM using a SQLite database.

## Postman API Documentation
Public documentation: https://www.postman.com/ronan-chr-6730169/hydration-helper-api/collection/famcfph/hydration-helper-api

## Features

- Full CRUD operations for users, conditions, user conditions, intake logs, and goals
- One-to-one, one-to-many, and many-to-many relationships
- Validation on every field with clear error messages
- Request logging, ID validation, 404, and error handling middleware
- Jest and Supertest tests that run against a separate test database

## Technologies

- Node.js and Express.js
- Sequelize ORM with SQLite
- dotenv for environment variables
- Jest and Supertest for testing
- Postman for manual testing and documentation
- Claude and ChatGPT helped make sample data

## Setup Instructions

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the project folder:
   ```
   # Database Configuration
   DB_NAME=hydration.db
   DB_TEST_NAME=hydration_test.db
   NODE_ENV=development

   # Server Configuration
   PORT=3000
   ```

4. Set up the database:
   ```bash
   npm run setup
   ```

5. Seed the database with sample data:
   ```bash
   npm run seed
   ```

6. Start the server:
   ```bash
   npm start
   ```

7. The API will be available at `http://localhost:3000`

> Note: `npm run seed` resets every table before adding the sample data. Run it again any time you want to start fresh.

## Scripts

| Command | What it does |
|---|---|
| `npm run setup` | Creates the database tables |
| `npm run seed` | Resets the tables and adds sample data |
| `npm start` | Starts the server on `PORT` (default 3000) |
| `npm test` | Runs the Jest and Supertest tests against `hydration_test.db` |

## Database Schema

| Model | Fields | Rules |
|---|---|---|
| User | `username`, `email`, `weightKg`, `age`, `activityLevel`, `climate` | Username and email required and unique. Email must be valid. Weight 20 to 400 kg, age 1 to 120. Activity level is sedentary, light, moderate, active, or very_active. Climate is cold, temperate, hot, or humid. |
| Condition | `name`, `adjustmentType`, `adjustmentValue`, `sourceUrl`, `requiresDoctor` | Name required and unique. Adjustment type is multiplier or flat. Source must be a valid URL. |
| UserCondition | `userId`, `conditionId` | Both must exist. A user can only be linked to the same condition once. |
| IntakeLog | `amountMl`, `loggedAt`, `userId` | Amount 1 to 5000 ml. Logged time defaults to now. User must exist. |
| Goal | `dailyGoalMl`, `reminderIntervalMinutes`, `userId` | Daily goal 500 to 10000 ml. Reminder every 15 to 480 minutes (default 60). One goal per user. |

### Relationships
- A user has one goal
- A user has many intake logs
- Users and conditions are many-to-many through UserConditions
- Deleting a user deletes their goal, intake logs, and condition links

## API Endpoints

Every resource follows the same pattern. `GET` all returns a `message`, the list, and a `total`. `POST` returns `201` with the new record. `PUT` only updates the fields you send. `DELETE` returns a success message.

### Users — `/api/users`

| Method | Endpoint | Required body | Success |
|---|---|---|---|
| GET | `/api/users` | — | `200` all users |
| GET | `/api/users/:id` | — | `200` one user with their goal, intake logs, and conditions |
| POST | `/api/users` | `username`, `email`, `weightKg`, `age` (optional `activityLevel`, `climate`) | `201` created user |
| PUT | `/api/users/:id` | Any user field | `200` updated user |
| DELETE | `/api/users/:id` | — | `200` deleted (also deletes their goal, logs, and condition links) |

### Conditions — `/api/conditions`

| Method | Endpoint | Required body | Success |
|---|---|---|---|
| GET | `/api/conditions` | — | `200` all conditions |
| GET | `/api/conditions/:id` | — | `200` one condition with the users who have it |
| POST | `/api/conditions` | `name`, `adjustmentType`, `adjustmentValue`, `sourceUrl` (optional `requiresDoctor`) | `201` created condition |
| PUT | `/api/conditions/:id` | Any condition field | `200` updated condition |
| DELETE | `/api/conditions/:id` | — | `200` deleted |

### User Conditions — `/api/user-conditions`

| Method | Endpoint | Required body | Success |
|---|---|---|---|
| GET | `/api/user-conditions` | — | `200` all links with their user and condition |
| GET | `/api/user-conditions/:id` | — | `200` one link with its user and condition |
| POST | `/api/user-conditions` | `userId`, `conditionId` | `201` created link |
| PUT | `/api/user-conditions/:id` | `userId` and/or `conditionId` | `200` updated link |
| DELETE | `/api/user-conditions/:id` | — | `200` deleted |

### Intake Logs — `/api/intake-logs`

| Method | Endpoint | Required body | Success |
|---|---|---|---|
| GET | `/api/intake-logs` | — | `200` all intake logs |
| GET | `/api/intake-logs/:id` | — | `200` one intake log |
| POST | `/api/intake-logs` | `amountMl`, `userId` (optional `loggedAt`) | `201` created intake log |
| PUT | `/api/intake-logs/:id` | `amountMl` and/or `loggedAt` | `200` updated intake log |
| DELETE | `/api/intake-logs/:id` | — | `200` deleted |

### Goals — `/api/goals`

| Method | Endpoint | Required body | Success |
|---|---|---|---|
| GET | `/api/goals` | — | `200` all goals |
| GET | `/api/goals/:id` | — | `200` one goal |
| POST | `/api/goals` | `dailyGoalMl`, `userId` (optional `reminderIntervalMinutes`) | `201` created goal |
| PUT | `/api/goals/:id` | `dailyGoalMl` and/or `reminderIntervalMinutes` | `200` updated goal |
| DELETE | `/api/goals/:id` | — | `200` deleted |

## Example Requests

### Create New User
- **POST** `/api/users`
- **Body:**
  ```json
  {
    "username": "liam_nguyen",
    "email": "liam.nguyen@example.com",
    "weightKg": 77.3,
    "age": 22,
    "activityLevel": "active",
    "climate": "hot"
  }
  ```
- **Response (201):**
  ```json
  {
    "message": "User created successfully",
    "user": {
      "id": 6,
      "username": "liam_nguyen",
      "email": "liam.nguyen@example.com",
      "weightKg": 77.3,
      "age": 22,
      "activityLevel": "active",
      "climate": "hot"
    }
  }
  ```

### Get All Users
- **GET** `/api/users`
- **Response (200):**
  ```json
  {
    "message": "Users retrieved successfully",
    "users": [ { "id": 1, "username": "maya_patel", "email": "maya.patel@example.com", "weightKg": 62.5, "age": 28, "activityLevel": "active", "climate": "temperate" } ],
    "total": 5
  }
  ```

### Create New Condition
- **POST** `/api/conditions`
- **Body:**
  ```json
  {
    "name": "Pregnancy",
    "adjustmentType": "flat",
    "adjustmentValue": 300,
    "sourceUrl": "https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/water/art-20044256",
    "requiresDoctor": false
  }
  ```

### Link a User to a Condition
- **POST** `/api/user-conditions`
- **Body:**
  ```json
  {
    "userId": 1,
    "conditionId": 2
  }
  ```

### Log Water
- **POST** `/api/intake-logs`
- **Body:**
  ```json
  {
    "amountMl": 500,
    "userId": 1
  }
  ```

### Create New Goal
- **POST** `/api/goals`
- **Body:**
  ```json
  {
    "dailyGoalMl": 3000,
    "reminderIntervalMinutes": 45,
    "userId": 1
  }
  ```

## Error Responses

| Status | When | Example |
|---|---|---|
| 400 | Missing required fields | `{ "error": "amountMl and userId are required" }` |
| 400 | A value breaks a model rule | `{ "error": "Validation failed", "messages": ["amountMl cannot be more than 5000"] }` |
| 400 | The ID in the URL is not a positive whole number | `{ "error": "Invalid ID", "message": "ID must be a positive whole number" }` |
| 400 | No request body or invalid JSON | `{ "error": "Request body is required", ... }` |
| 400 | The userId or conditionId does not exist | `{ "error": "No user found with userId 99" }` |
| 400 | The user already has a goal or that condition | `{ "error": "This user already has a goal" }` |
| 404 | The record does not exist | `{ "error": "User not found" }` |
| 404 | The endpoint does not exist | `{ "error": "Endpoint not found", ... }` |
| 409 | Duplicate username, email, or user condition | `{ "error": "Duplicate value", "message": "email must be unique" }` |
| 500 / 503 | Database or server problem | `{ "error": "Database unavailable", ... }` |

## Middleware

- `express.json()` parses JSON request bodies
- `logger.js` logs the time, method, and URL of every request, plus the body for POST and PUT
- `validateId.js` returns `400` when the `:id` in the URL is not a positive whole number
- `requireBody.js` returns `400` when a POST or PUT has no body
- `notFound.js` returns `404` for endpoints that do not exist
- `errorHandler.js` turns validation, duplicate, foreign key, and database errors into JSON responses with the right status code

## Testing

```bash
npm test
```

`tests/api.test.js` has 35 Jest and Supertest tests covering every resource, including successful requests, missing fields, invalid values, duplicates, invalid IDs, and records that do not exist. Jest sets `NODE_ENV` to `test`, so the tests use `hydration_test.db` and never change your development data.

## Sample Data
Running `npm run seed` creates:
- 5 users (`maya_patel`, `jordan_lee`, `sofia_martinez`, `ethan_brooks`, `aisha_johnson`)
- 6 conditions with source links (Pregnancy, Breastfeeding, Fever, Kidney Stones, Heart Failure, Chronic Kidney Disease)
- 6 user condition links
- 5 goals, one for each user
- 20 intake logs

The condition adjustment values are sample data for testing, not medical advice.

## Postman Screenshots

### Get All Users
![Get all users](screenshots/get-all-users.jpg)

### Get User by ID
![Get user by ID](screenshots/get-user-by-id.jpg)

### Create User
![Create user](screenshots/create-user.jpg)

### Update User
![Update user](screenshots/update-user.jpg)

### Delete User
![Delete user](screenshots/delete-user.jpg)

### Create Intake Log
![Create intake log](screenshots/create-intake-log.jpg)

### Validation Error (400)
![Validation error](screenshots/validation-error.jpg)

### Not Found Error (404)
![Not found error](screenshots/not-found-error.jpg)

## Project Structure

```
Hydration-Helper-API/
├── database/
│   ├── models/
│   │   ├── User.js
│   │   ├── Condition.js
│   │   ├── UserCondition.js
│   │   ├── IntakeLog.js
│   │   └── Goal.js
│   ├── connection.js   # Sequelize connection
│   ├── setup.js        # Relationships and database setup
│   └── seed.js         # Sample data seeding
├── middleware/
│   ├── logger.js       # Request logging
│   ├── validateId.js   # Checks the :id in the URL
│   ├── requireBody.js  # Checks POST and PUT have a body
│   ├── notFound.js     # 404 handler
│   └── errorHandler.js # Error handling
├── routes/
│   ├── users.js
│   ├── conditions.js
│   ├── userConditions.js
│   ├── intakeLogs.js
│   └── goals.js
├── screenshots/        # Postman screenshots
├── tests/
│   └── api.test.js     # Jest and Supertest tests
├── server.js           # Main server file
├── package.json
├── .env                # Environment variables
├── .gitignore
└── README.md
```

### Environment Variables
- `DB_NAME` - Database file name
- `DB_TEST_NAME` - Database file name used when running tests
- `NODE_ENV` - Environment (development/test)
- `PORT` - Server port (default: 3000)

## Author

Ronan Christie

Application Development I: Backend
