# Back - Express.js API

A RESTful API built with Express.js and TypeScript, featuring JWT authentication, multi-factor authentication (MFA), password recovery, and user management.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Docker](https://www.docker.com/) (for MongoDB)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Start MongoDB

```bash
docker compose up -d
```

### 3. Configure environment variables

Copy the example env file and fill in the values:

```bash
cp .env.example .env
```

| Variable               | Description                          | Example                                   |
| ---------------------- | ------------------------------------ | ----------------------------------------- |
| `PORT`                 | Server port                          | `3000`                                    |
| `MONGO_URI`            | MongoDB connection string            | `mongodb://root:example@localhost:27017`   |
| `JWT_ACCESS_SECRET`    | Secret for JWT access tokens         | _any secure random string_                |
| `JWT_REFRESH_SECRET`   | Secret for JWT refresh tokens        | _any secure random string_                |
| `CLIENT_URL`           | Frontend URL (CORS)                  | `http://localhost:5173`                   |
| `MORGAN_FORMAT`        | HTTP request log format              | `dev`                                     |
| `MAIL_SERVICE_EMAIL`   | Gmail address for sending emails     | `you@gmail.com`                           |
| `MAIL_SERVICE_PASSWORD`| Gmail app password                   | _Gmail app password_                      |
| `APP_NAME`             | Application name                     | `MyApp`                                   |

### 4. Run the server

**Development** (hot reload with nodemon):

```bash
npm run dev
```

**Production:**

```bash
npm run build
npm start
```
