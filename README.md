# EventHive – Event & Ticket Booking Platform

A backend API for managing events, booking tickets, tracking seat availability, and handling role-based access control.

## Project Overview

EventHive is an event and ticket booking platform built with Node.js, Express.js, TypeScript, and PostgreSQL.

The application allows users to register and log in as attendees or organizers. Attendees can browse events, book tickets, view their booking history, and cancel bookings. Organizers can create, update, and delete their own events.

## Technology Stack

- **Runtime:** Node.js
- **Language:** TypeScript
- **Backend Framework:** Express.js 5
- **Database:** PostgreSQL
- **Database Driver:** pg (node-postgres)
- **Authentication:** JSON Web Token (JWT)
- **Password Hashing:** bcryptjs
- **Environment Variables:** dotenv

## Core Features

### Authentication
- User registration and login
- Password hashing
- JWT-based authentication
- Role-based authorization
- Support for attendee and organizer roles

### Event Management
- Create events (organizers only)
- Retrieve all events
- Search events by title or description
- Retrieve event details with organizer information
- Update owned events
- Delete owned events
- Validate seat availability and ticket sales

### Booking Management
- Book event tickets
- Automatically calculate booking prices
- Automatically update available seats
- View personal booking history
- Cancel bookings
- Restore available seats after cancellation
- Prevent duplicate cancellation
- Prevent organizers from booking their own events

## User Roles

| Role | Permissions |
|---|---|
| Attendee | Browse events, search events, book tickets, view and cancel own bookings |
| Organizer | All attendee permissions except booking own events; create, update, and delete own events |

## API Documentation

**Base URL**

`http://localhost:4000/api/v1`

### Authentication Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/signup` | Public |
| POST | `/auth/login` | Public |

### Event Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/events` | Organizer |
| GET | `/events` | Public |
| GET | `/events/:id` | Public |
| PATCH | `/events/:id` | Event Owner |
| DELETE | `/events/:id` | Event Owner |

**Event Search Example**

`GET /events?search=technology`

### Booking Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/bookings` | Authenticated Users |
| GET | `/bookings` | Authenticated Users |
| PATCH | `/bookings/:id/cancel` | Booking Owner |

## Installation and Setup

### 1. Clone the Repository

```bash
git clone (https://github.com/FerdousMunmun/eventandticketbookingplatfrom)
cd eventandticketbookingplatfrom
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root directory.

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

Replace the database URL and JWT secret with your own values.

### 4. Initialize the Database

Make sure PostgreSQL is running and the database connection is configured correctly.

The application initializes the required database tables through its database initialization function.

### 5. Run the Development Server

```bash
npm run dev
```

The server will run at:

`http://localhost:4000`

### 6. TypeScript Type Checking

```bash
npx tsc --noEmit
```

## Authentication

Protected endpoints require a valid JWT token in the Authorization header.

**Bearer Token format:**

```http
Authorization: Bearer <JWT_TOKEN>
```

The API also supports sending the raw JWT token in the Authorization header.

The JWT payload contains:

```json
{
  "id": 1,
  "role": "attendee"
}
```

## Business Rules

- Only organizers can create events.
- Organizers can update and delete only their own events.
- Organizers cannot book their own events.
- Available seats are initialized from total seats.
- Booking tickets decreases available seats.
- Cancelling a booking restores available seats.
- A booking cannot be cancelled more than once.
- Events with confirmed bookings cannot be deleted.
- Cancelled bookings are removed when their associated event is deleted.
- Event price changes affect future bookings only.
- Event capacity cannot be reduced below the number of confirmed tickets already sold.

## Standard API Response

**Success Response**

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

**Error Response**

```json
{
  "success": false,
  "message": "Something went wrong"
}
```

## HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Validation or business rule failure |
| 401 | Missing or invalid authentication |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Resource conflict |
| 500 | Internal server error |

## Testing

The API can be tested using Postman.

Recommended testing sequence:

1. Register an organizer account.
2. Log in and obtain a JWT token.
3. Create an event.
4. Retrieve and search events.
5. Register and log in as an attendee.
6. Book event tickets.
7. Check booking history.
8. Cancel a booking.
9. Verify available seat restoration.
10. Test ownership restrictions and event deletion rules.

## Security

- Passwords are hashed before database storage.
- JWT authentication protects private endpoints.
- Role-based authorization restricts privileged actions.
- SQL queries use parameterized values.
- Sensitive environment variables are excluded from version control.

## Project Structure

The project follows a feature-based modular architecture.

```text
src/
├── config/
│   ├── db.ts
│   ├── index.ts
│   └── initDB.ts
├── middlewares/
│   ├── auth.ts
│   └── authorize.ts
├── modules/
│   ├── auth/
│   ├── users/
│   ├── events/
│   └── bookings/
├── utils/
├── app.ts
└── server.ts

.env
.gitignore
package.json
tsconfig.json
README.md
```

## License

This project was developed as part of an academic assignment.
