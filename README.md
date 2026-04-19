# cloudbased-Email-management

Cloud-based email management system for sending single or bulk emails, tracking delivery activity, and viewing queue-backed analytics. The app uses React + Vite on the frontend and an Express/TypeScript API on the backend with MongoDB, Redis, and BullMQ.

## Features

- Authentication with login and registration.
- Dashboard overview with live email activity and infrastructure metrics.
- Single email sending and bulk campaign support.
- Redis-backed queue processing with BullMQ workers.
- Analytics endpoints for delivery statistics and queue status.
- Docker support for local containerized runs.

## Tech Stack

- Frontend: React, Vite, TypeScript, Tailwind CSS
- Backend: Express, TypeScript
- Database: MongoDB
- Queue: Redis, BullMQ
- Email: Resend or SMTP via Nodemailer

## Prerequisites

- Node.js 20 or later
- MongoDB instance or MongoDB Atlas connection string
- Redis instance
- Email provider credentials

## Environment Variables

Create a local `.env` file with the variables used by the app:

```env
MONGODB_URI=
JWT_SECRET=
REDIS_URL=

RESEND_API_KEY=
FROM_EMAIL=

SMTP_HOST=
SMTP_PORT=
SMTP_SECURE=
SMTP_USER=
SMTP_PASS=

MOCK_SENDING=
```

Notes:

- `MOCK_SENDING=true` enables demo mode when you do not want to send real emails.
- If SMTP variables are not set, the app falls back to Resend when `RESEND_API_KEY` is available.
- The server defaults to `redis://localhost:6379` when `REDIS_URL` is not provided.

## Local Development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Add your environment variables to `.env`.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the app in your browser at `http://localhost:3000`.

## Production Build

```bash
npm run build
npm run start
```

## Docker

Build the image:

```bash
docker build -t email-management-app .
```

Run the container with your environment file:

```bash
docker run --env-file .env -p 3000:3000 email-management-app
```

## Project Structure

- `src/` - React frontend
- `server/` - API routes, controllers, services, and workers
- `server.ts` - App entrypoint
- `Dockerfile` - Container build definition

## API Overview

The backend exposes routes for:

- Authentication
- Email sending
- Analytics and queue metrics

## Security Reminder

Do not commit real credentials, API keys, or environment files containing secrets. Keep them in your local `.env` or your deployment secret manager.
