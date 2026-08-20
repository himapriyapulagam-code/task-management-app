# 🚀 TaskMaster — Full-Stack Intelligent Task Management Platform

[![NestJS](https://img.shields.io/badge/Backend-NestJS-E0234E?style=flat-square&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Next.js 14](https://img.shields.io/badge/Frontend-Next.js%2014-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-336791?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/ORM-Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

> A production-grade Task Management web application featuring private user accounts, JWT authentication, real-time contextual weather updates, cloud file attachments (Cloudinary/S3), automated lifecycle email triggers (Resend/Nodemailer), and dual Kanban Board & Data Table view modes.

---

## 🌟 Live Demo & Links

- **Frontend (Vercel)**: `https://your-taskmaster-app.vercel.app` *(Replace with your deployed URL)*
- **Backend API (Render/Railway)**: `https://your-taskmaster-api.onrender.com` *(Replace with your deployed URL)*
- **Interactive Swagger API Docs**: `https://your-taskmaster-api.onrender.com/api/docs` (or `http://localhost:4000/api/docs` locally)

---

## 📋 Features Overview

### 🔐 1. Authentication & Security
- **Strict Tenant Isolation**: Every task is securely linked to the authenticated user ID (`userId`). Users cannot read, edit, or delete tasks belonging to other accounts.
- **JWT-Based Authentication**: Secure token issuance (`/auth/register`, `/auth/login`, `/auth/me`) using Passport and `@nestjs/jwt`.
- **Password Security**: Strong salting and hashing using `bcryptjs` (salt rounds: 10).
- **Protected Routes & Interceptors**: Guarded backend endpoints (`JwtAuthGuard`) and Axios interceptors on Next.js frontend with automated redirect on expiration.

### 🗂️ 2. Task Management & Workflow
- **Full CRUD Operations**: Create, read, update, and delete tasks with comprehensive DTO validation (`class-validator`, `class-transformer`).
- **Rich Task Fields**:
  - `title`: String (indexed)
  - `description`: Text
  - `status`: `TODO` | `IN_PROGRESS` | `DONE`
  - `priority`: `LOW` | `MEDIUM` | `HIGH` | `URGENT`
  - `dueDate`: ISO Date string
  - `location`: City or place name (for live weather context)
  - `attachmentUrl` & `attachmentName`: Cloudinary or S3 hosted assets
- **Multi-Faceted Filtering & Pagination**:
  - Filter by `status` (Todo, In Progress, Done)
  - Filter by `priority` (Low, Medium, High, Urgent)
  - Filter by `startDate` & `endDate` (Due date range)
  - Full-text search across `title`, `description`, and `location`
  - Sort by `dueDate`, `createdAt`, `priority`, `title` (Asc/Desc)
  - Paginated responses with `totalCount`, `totalPages`, `hasNextPage`, `hasPreviousPage`.

### ☁️ 3. Third-Party Integrations
- 🌦️ **OpenWeatherMap Integration**:
  - Real-time weather lookup for each task's `location` (Temperature °C, Weather icon, Condition, Humidity, Wind speed, and Outdoor Suitability badge).
  - Built-in in-memory caching (15 min TTL) to avoid hitting rate limits.
  - Zero-config fallback (Open-Meteo & simulated provider) ensuring the app works smoothly even without an API key!
- 📎 **Cloudinary / S3 File Uploads**:
  - Single-click and drag-and-drop file uploader supporting images (PNG, JPG, WebP) and documents (PDF, DOCX) up to 10MB.
  - Generates secure CDN URLs stored directly on the task model.
  - Built-in local disk fallback for offline/development environments.
- 📧 **Automated Email Notifications (Resend / Nodemailer)**:
  - **Task Created**: Automatically sends a styled HTML confirmation email with task details, priority badge, and deadline.
  - **Task Completed**: Automatically sends a congratulatory notification email when a task's status transitions to `DONE`.
  - Non-blocking asynchronous dispatch so API responses remain lightning fast.

### 🎨 4. Frontend Experience (Next.js 14)
- **Interactive Dual Views**:
  - **Kanban Board**: Drag-and-drop / column-based board (`TODO`, `IN_PROGRESS`, `DONE`) with quick task addition.
  - **Data Table**: Compact list view with sorting, date highlights, and quick status dropdowns.
- **Analytics & Productivity Dashboard**: Visual metrics for completion velocity, task distribution by priority, and overdue alerts.
- **Dark & Light Mode**: Seamless theme switching with persistent state.
- **Server State Management**: Powered by **TanStack React Query** (caching, optimistic mutations, background refetching) and **Zustand** for client auth state.

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Frontend["Frontend (Next.js 14 App Router)"]
        UI["React UI + Tailwind + Lucide Icons"]
        TQ["TanStack Query (Cache & State)"]
        Zustand["Zustand (Auth Store & JWT)"]
        UI --> TQ
        UI --> Zustand
    end

    subgraph Backend["Backend (NestJS API Server)"]
        Controller["Controllers (/auth, /tasks, /upload, /weather)"]
        Guards["JwtAuthGuard & Passport"]
        Service["Services (Tasks, Users, Integrations)"]
        Filter["HttpExceptionFilter (Centralized Errors)"]
        Controller --> Guards
        Guards --> Service
        Controller --> Filter
    end

    subgraph Storage["Persistence & Integrations"]
        DB[(PostgreSQL / Prisma ORM)]
        WeatherAPI["OpenWeatherMap API"]
        CloudStorage["Cloudinary CDN"]
        EmailService["Resend / Nodemailer"]
    end

    TQ -->|HTTP REST + Bearer Token| Controller
    Service --> DB
    Service --> WeatherAPI
    Service --> CloudStorage
    Service --> EmailService
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.0 or higher
- **npm** or **pnpm** / **yarn**
- **Docker & Docker Compose** (Optional, for instant 1-command startup)
- **PostgreSQL** database (or Supabase / Neon free cloud DB)

---

### Option A: Run with Docker Compose (1-Command Startup)

```bash
# Clone the repository
git clone https://github.com/your-username/task-management-app.git
cd task-management-app

# Start PostgreSQL, Backend, and Frontend containers
docker-compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:4000`
- Swagger Docs: `http://localhost:4000/api/docs`

---

### Option B: Local Manual Setup

#### 1. Backend Setup (NestJS)

```bash
cd backend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your PostgreSQL database URL and API keys (or leave defaults for fallbacks)
# Example DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskdb?schema=public"

# Push Prisma Schema to database and generate client
npx prisma db push
npx prisma generate

# Start Backend development server
npm run start:dev
```
The backend will start at `http://localhost:4000`.

#### 2. Frontend Setup (Next.js)

```bash
# In a new terminal window
cd frontend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Start Next.js development server
npm run dev
```
The frontend will start at `http://localhost:3000`.

---

## 🔑 Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Required | Description | Example / Default |
| :--- | :---: | :--- | :--- |
| `PORT` | No | Port for NestJS server | `4000` |
| `DATABASE_URL` | **Yes** | PostgreSQL connection string | `postgresql://user:pass@host:5432/taskdb?schema=public` |
| `JWT_SECRET` | **Yes** | Secret key for signing JWT tokens | `super_secret_jwt_key_2026` |
| `JWT_EXPIRES_IN` | No | JWT token expiry duration | `7d` |
| `FRONTEND_URL` | No | Allowed CORS origin | `http://localhost:3000` |
| `OPENWEATHER_API_KEY`| No | OpenWeatherMap API Key (falls back to Open-Meteo) | `your_openweather_key` |
| `CLOUDINARY_CLOUD_NAME`| No | Cloudinary Cloud Name (falls back to local uploads) | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | No | Cloudinary API Key | `your_api_key` |
| `CLOUDINARY_API_SECRET`| No | Cloudinary API Secret | `your_api_secret` |
| `RESEND_API_KEY` | No | Resend API Key for emails (falls back to console log) | `re_12345678` |
| `EMAIL_FROM` | No | Sender email address | `TaskMaster <notifications@taskmaster.app>` |
| `SMTP_HOST` / `PORT` | No | Optional SMTP fallback for Nodemailer | `smtp.ethereal.email` |

### Frontend (`frontend/.env.local`)

| Variable | Required | Description | Default |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | **Yes** | Backend REST API endpoint URL | `http://localhost:4000` |

---

## 📡 API Endpoints Reference

Explore and execute live requests using the interactive Swagger UI at `/api/docs`.

### Authentication
- `POST /auth/register` — Register new user account.
- `POST /auth/login` — Login with email/password and receive JWT token.
- `GET /auth/me` — Get current authenticated user profile *(Requires Bearer Token)*.

### Tasks (Protected by `JwtAuthGuard`)
- `POST /tasks` — Create a new task (triggers creation email & live weather fetch).
- `GET /tasks` — Get paginated & filtered list of tasks for authenticated user.
  - *Query Params*: `page`, `limit`, `status`, `priority`, `startDate`, `endDate`, `search`, `sortBy`, `sortOrder`.
- `GET /tasks/stats` — Get KPI metrics (total, in progress, completed, overdue, urgent).
- `GET /tasks/:id` — Get task details with embedded live weather and attachment URL.
- `PATCH /tasks/:id` — Update task (triggers completion email if marked `DONE`).
- `DELETE /tasks/:id` — Delete task.

### Integrations
- `POST /upload` — Upload an attachment (Images, PDF, Documents up to 10MB).
- `GET /weather?city={city}` — Fetch current weather for any location.

---

## 🚢 Deployment Guide

### Deploying Backend to Render / Railway / Fly.io

1. Create a free PostgreSQL database on [Supabase](https://supabase.com), [Neon](https://neon.tech), or [Railway](https://railway.app).
2. Connect your GitHub repository to **Render** as a **Web Service**.
3. Set the following Build and Start settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npx prisma generate && npx prisma db push && npm run build`
   - **Start Command**: `npm run start:prod`
4. Add the Environment Variables from `backend/.env.example` (especially `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, and integration keys).

### Deploying Frontend to Vercel

1. Import your GitHub repository on [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL`: Your deployed Render/Railway backend URL (e.g. `https://taskmaster-api.onrender.com`).
4. Click **Deploy**.

---

## ⚖️ Trade-Offs & Future Improvements

### Trade-offs Made
1. **In-Memory Weather Caching vs. Redis**: Used an in-memory TTL cache for weather lookups to keep deployment zero-infrastructure. In high-traffic distributed deployments, Redis would prevent cache misses across multiple container replicas.
2. **Synchronous Email Dispatch vs. Background Job Queue**: Email triggers are handled asynchronously in the service lifecycle. For ultra-high volume systems, utilizing BullMQ with Redis would provide guaranteed retries and dead-letter queues.
3. **Monorepo Directory Structure**: Used a clean multi-folder structure (`/backend` and `/frontend`) for straightforward Dockerization and independent deployments to Vercel and Render.

### What I Would Improve With More Time
- [ ] **Drag-and-Drop Kanban Physics**: Add `@hello-pangea/dnd` for smooth drag-and-drop transitions between Kanban columns.
- [ ] **Task Collaboration & Teams**: Allow sharing tasks or assigning sub-tasks to team members with granular permission roles.
- [ ] **Recurring Tasks & Reminders**: Cron-based scheduled job to send reminder emails 24 hours before a task's due date.
- [ ] **WebSockets / Server-Sent Events (SSE)**: Real-time multi-device task sync.
- [ ] **End-to-End Automated Tests**: Comprehensive Playwright / Cypress suite covering the entire user journey.

---

## 📄 License
This project is licensed under the MIT License.
