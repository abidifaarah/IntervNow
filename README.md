# IntervNow

IntervNow is a full-stack web application for managing technical interventions, equipment and reclamations across several establishments. It was developed as a final-year project (PFE).

Users sign in with a role (admin, director, manager, technician, staff) and get a dedicated dashboard to report problems, follow the state of reclamations and interventions, manage equipment and offices, upload reports, and view statistics.

## Features

- Role-based dashboards: admin, directeur, responsable, technicien, personnel
- Management of establishments, offices, equipment, employees and technicians
- Reclamations and interventions with status tracking
- Intervention reports with file upload
- Statistics and charts (activity, efficiency, roles)
- Calendar and event list
- Real-time notifications
- AI chatbot assistant
- Authentication and user management with Clerk
- Email notifications

## Tech stack

| Area | Technologies |
| --- | --- |
| Framework | Next.js, React, TypeScript |
| Styling / UI | Tailwind CSS, Mantine, Tremor, Framer Motion |
| Database | PostgreSQL, Prisma ORM |
| Authentication | Clerk |
| File storage | EdgeStore, Cloudinary |
| Real time | Socket.io, Pusher |
| Charts | Chart.js, Recharts, Visx |
| Forms / validation | React Hook Form, Zod |
| Email | Nodemailer |
| DevOps | Docker, Docker Compose |

## Prerequisites

- [Node.js](https://nodejs.org/) 20 or later
- npm
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (recommended, to run PostgreSQL) or a local PostgreSQL 15+ installation
- Accounts for the external services you use (Clerk, EdgeStore, Cloudinary, OpenRouter, ...)

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/abidifaarah/IntervNow.git
cd IntervNow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file at the root of the project (the same level as `package.json`). **Never commit this file.** It is already ignored by `.gitignore`.

```env
# Database
DATABASE_URL="postgresql://farah:farah123@localhost:5432/IntervNow"

# Clerk (authentication)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

# EdgeStore (file uploads)
EDGE_STORE_ACCESS_KEY=
EDGE_STORE_SECRET_KEY=

# Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Chatbot (OpenRouter)
OPENROUTER_API_KEY=

# Email (Nodemailer)
EMAIL_USER=
EMAIL_PASS=
```

> The variable names above are examples. Make sure they match the names used in the code (`src/lib/*` and `src/app/api/*`). The `DATABASE_URL` matches the development database defined in `compose.yaml`.

### 4. Start the database

With Docker (uses `compose.yaml`, PostgreSQL 15 on port 5432):

```bash
docker compose up -d
```

To stop it later:

```bash
docker compose down
```

## Prisma: database setup

All commands are run from the project root. The schema is in `prisma/schema.prisma`.

### Generate the Prisma Client

```bash
npx prisma generate
```

Run this after `npm install` and every time you change the schema.

### Apply the migrations (create the tables)

For local development:

```bash
npx prisma migrate dev
```

This applies the existing migrations in `prisma/migrations/` and creates the tables in your database. When you modify `schema.prisma`, run the same command with a name to create a new migration:

```bash
npx prisma migrate dev --name describe_your_change
```

For a production or fresh deployment, use:

```bash
npx prisma migrate deploy
```

### Seed the database (optional)

The project includes a seed script (`prisma/seed.ts`) configured in `package.json`:

```bash
npx prisma db seed
```

### Open Prisma Studio

Prisma Studio is a visual interface to browse and edit the data in your database.

```bash
npx prisma studio
```

Then open **http://localhost:5555** in your browser. Keep the terminal open while using it, and press `Ctrl + C` to stop it.

To use another port:

```bash
npx prisma studio --port 5556
```

### Useful Prisma commands

| Command | Purpose |
| --- | --- |
| `npx prisma generate` | Generate the Prisma Client |
| `npx prisma migrate dev` | Create and apply migrations (development) |
| `npx prisma migrate deploy` | Apply migrations (production) |
| `npx prisma migrate reset` | Drop the database, re-apply all migrations and re-seed (**deletes all data**) |
| `npx prisma db push` | Push the schema to the database without creating a migration |
| `npx prisma db seed` | Run the seed script |
| `npx prisma studio` | Open Prisma Studio on port 5555 |
| `npx prisma format` | Format `schema.prisma` |

## Run the application

### Development

```bash
npm run dev
```

The app is available at **http://localhost:3000**.

### Production build

```bash
npm run build
npm run start
```

### Lint

```bash
npm run lint
```

## Run with Docker

A `Dockerfile` and `compose.yaml` are provided. The compose file starts the PostgreSQL database:

```bash
docker compose up -d
```

## Project structure

```
IntervNow/
├── prisma/                # Prisma schema, migrations and seed script
├── public/                # Static assets (images, logos, icons)
├── src/
│   ├── app/               # Next.js App Router (pages and API routes)
│   │   ├── api/           # REST endpoints (stats, chat, webhooks, uploads...)
│   │   ├── dashboard/     # Role-based dashboards and list pages
│   │   └── sign-in/       # Authentication page
│   ├── components/        # Reusable UI components, charts and forms
│   ├── lib/               # Prisma client, actions, validation, helpers
│   └── middleware.ts      # Route protection (Clerk)
├── server.js              # Custom server (Socket.io)
├── Dockerfile
├── compose.yaml
└── package.json
```

## Troubleshooting

- **`Can't reach database server at localhost:5432`**: the database is not running. Start it with `docker compose up -d` and check `DATABASE_URL`.
- **`@prisma/client did not initialize yet`**: run `npx prisma generate`.
- **Port 5432 already in use**: another PostgreSQL instance is running. Stop it or change the port mapping in `compose.yaml` and in `DATABASE_URL`.
- **Prisma Studio shows no tables**: run `npx prisma migrate dev` first.

## Security notes

- Never commit `.env` files, API keys or passwords.
- The database credentials in `compose.yaml` are for local development only. Use strong, private credentials in production.

## Author

Developed by **Farah Abidi** as a final-year project (PFE).

## License

This project was created for academic purposes.
