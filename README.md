# Booking Platform API

## Project Overview

Booking Platform API is a NestJS + TypeScript REST API for managing authentication, services, and customer bookings. It uses PostgreSQL, TypeORM migrations, JWT authentication, request validation, Swagger documentation, and a consistent global error response format.

## Installation Steps

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template:

```bash
copy .env.example .env
```

3. Update the database credentials in `.env`.

## Environment Variables

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by the app and migrations. |
| `DATABASE_SSL` | Set to `true` when the database requires SSL. |
| `JWT_SECRET` | Secret used to sign JWT access tokens. |
| `JWT_EXPIRES_IN` | JWT expiry window such as `1d` or `12h`. |
| `PORT` | HTTP port for the API server. |

## Database Setup

1. Start PostgreSQL locally or through Docker.
2. Create the target database.
3. Ensure `DATABASE_URL` points to that database.

Example Docker command:

```bash
docker run --name booking-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=booking -p 5432:5432 -d postgres:16
```

## Docker Support

The project includes a multi-stage `Dockerfile` and a `docker-compose.yml` file for local development.

Build the development image:

```bash
docker compose build
```

Start the API and PostgreSQL together:

```bash
docker compose up --build
```

Swagger will be available at `http://localhost:3000/api/docs`.

If you want the production image, build the `production` stage from the Dockerfile.

## Running the Application

Development mode:

```bash
npm run start:dev
```

Production mode:

```bash
npm run build
npm run start:prod
```

## Running Migrations

Generate a migration:

```bash
npm run migration:generate
```

Run migrations:

```bash
npm run migration:run
```

Revert the last migration:

```bash
npm run migration:revert
```

## API Documentation

Swagger is available at `/api/docs` when the application is running.

## Assumptions Made

- PostgreSQL is used because it is the preferred database in the assignment.
- Public booking creation is intentionally left unauthenticated, while service management and booking review actions are protected.
- Booking status changes exclude setting `CANCELLED` through the generic status update endpoint; cancellation is handled by the dedicated cancel endpoint.
- Deleting a service cascades to its related bookings to keep foreign-key integrity simple for this assignment.

## Future Improvements

- Add refresh token support.
- Add role-based authorization for staff operations.
- Add Docker Compose for the full app + database stack.
- Expand unit and e2e coverage.
- Add rate limiting and auditing for production hardening.