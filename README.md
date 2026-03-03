# 🚀 React Vite + Hono.js Starter Template

A full-stack starter template combining a **React + Vite** frontend with a **Hono.js + Bun + Prisma** REST API backend.

---

## 📁 Project Structure

```
react-vite-hono/
├── backend/          # Hono.js REST API (Bun runtime + Prisma ORM)
└── frontend/         # React 19 + Vite SPA (Stisla template + TailwindCSS)
```

---

## ✨ Tech Stack

### Backend

|            |                                          |
| ---------- | ---------------------------------------- |
| Runtime    | [Bun](https://bun.sh)                    |
| Framework  | [Hono.js](https://hono.dev)              |
| ORM        | [Prisma](https://www.prisma.io)          |
| Database   | MySQL                                    |
| Validation | [Zod](https://zod.dev)                   |
| Auth       | JWT Dual-Token (Access 15m / Refresh 7d) |
| Docs       | Swagger UI (`/docs`)                     |

### Frontend

|              |                             |
| ------------ | --------------------------- |
| Framework    | React 19                    |
| Build Tool   | Vite 7                      |
| Routing      | React Router v7             |
| State / Data | TanStack React Query v5     |
| HTTP Client  | Axios                       |
| UI Template  | Stisla + Bootstrap          |
| Styling      | TailwindCSS (prefix: `tw-`) |
| Alerts       | SweetAlert2                 |

---

## ⚡ Prerequisites

Make sure the following are installed:

- [Bun](https://bun.sh) `>= 1.0`
- [Node.js](https://nodejs.org) `>= 18`
- MySQL Server running locally

---

## 🛠️ Setup

### 1. Clone the repository

```bash
git clone https://github.com/fahmiibrahimdevs/honojs-api.git
cd react-vite-hono
```

### 2. Setup Backend

```bash
cd backend
```

**Install dependencies:**

```bash
bun install
```

**Create environment file:**

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/DB_NAME"
JWT_SECRET="your-super-secret-key-here"
PORT=3000
```

**Run database migration:**

```bash
bun run db:migrate
```

**Start backend dev server:**

```bash
bun run dev
```

Backend runs at: `http://localhost:3000`  
Swagger docs at: `http://localhost:3000/docs`

---

### 3. Setup Frontend

```bash
cd frontend
```

**Install dependencies:**

```bash
npm install
```

**Create environment file:**

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_URL=/api
```

**Start frontend dev server:**

```bash
npm run dev
```

Frontend runs at: `http://localhost:5173`

> The Vite dev server proxies `/api` and `/uploads` requests to `http://localhost:3000` automatically — no CORS issues.

---

## 👤 First Admin Setup

After running migrations, create the first admin account via the setup endpoint:

```bash
curl -X POST http://localhost:3000/api/auth/setup-admin \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin",
    "email": "admin@example.com",
    "password": "password123"
  }'
```

> This endpoint can only be called **once**. After the first admin is created, it will return an error.

---

## 📦 Available Scripts

### Backend (`/backend`)

| Script                | Description                      |
| --------------------- | -------------------------------- |
| `bun run dev`         | Start dev server with hot reload |
| `bun run start`       | Start production server          |
| `bun run db:migrate`  | Run Prisma migrations            |
| `bun run db:generate` | Regenerate Prisma client         |
| `bun run db:push`     | Push schema to DB (no migration) |
| `bun run db:studio`   | Open Prisma Studio               |

### Frontend (`/frontend`)

| Script            | Description              |
| ----------------- | ------------------------ |
| `npm run dev`     | Start Vite dev server    |
| `npm run build`   | Build for production     |
| `npm run preview` | Preview production build |

---

## 🗄️ Database Schema

```
User         — id, email, password, name, phone, birthDate, role, status, refreshToken
Todo         — id, title, description, completed, userId
Post         — id, title, content, published, authorId
PostFile     — id, postId, originalName, storedName, path, mimeType, size
```

**User Roles:** `ADMIN` · `MODERATOR` · `USER`  
**User Status:** `ACTIVE` · `INACTIVE`

---

## 🔐 API Endpoints

### Auth (`/api/auth`)

| Method | Endpoint                | Auth | Description                   |
| ------ | ----------------------- | ---- | ----------------------------- |
| POST   | `/auth/register`        | ❌   | Register new user             |
| POST   | `/auth/login`           | ❌   | Login & get tokens            |
| POST   | `/auth/logout`          | ✅   | Logout (revoke refresh token) |
| POST   | `/auth/refresh`         | ❌   | Refresh access token          |
| GET    | `/auth/profile`         | ✅   | Get current user profile      |
| PUT    | `/auth/profile`         | ✅   | Update profile                |
| POST   | `/auth/change-password` | ✅   | Change password               |
| POST   | `/auth/setup-admin`     | ❌   | Create first admin (one-time) |

### Todos (`/api/todos`) — Auth required

| Method | Endpoint     | Description                    |
| ------ | ------------ | ------------------------------ |
| GET    | `/todos`     | List todos (paginated, search) |
| POST   | `/todos`     | Create todo                    |
| GET    | `/todos/:id` | Get todo detail                |
| PUT    | `/todos/:id` | Update todo                    |
| DELETE | `/todos/:id` | Delete todo                    |

### Posts (`/api/posts`) — Auth required

| Method | Endpoint                   | Description                    |
| ------ | -------------------------- | ------------------------------ |
| GET    | `/posts`                   | List posts (paginated, search) |
| POST   | `/posts`                   | Create post                    |
| GET    | `/posts/:id`               | Get post detail                |
| PUT    | `/posts/:id`               | Update post                    |
| DELETE | `/posts/:id`               | Delete post                    |
| POST   | `/posts/:id/files`         | Upload files to post           |
| DELETE | `/posts/:id/files/:fileId` | Delete post file               |

### Users (`/api/users`) — Admin only

| Method | Endpoint            | Description                      |
| ------ | ------------------- | -------------------------------- |
| GET    | `/users`            | List all users (paginated)       |
| POST   | `/users`            | Create user (with role & status) |
| GET    | `/users/:id`        | Get user detail                  |
| DELETE | `/users/:id`        | Delete user                      |
| PATCH  | `/users/:id/role`   | Update user role                 |
| PATCH  | `/users/:id/status` | Toggle user status               |

---

## 🖥️ Frontend Pages

| Path         | Page                            | Access        |
| ------------ | ------------------------------- | ------------- |
| `/`          | Login                           | Guest only    |
| `/register`  | Register                        | Guest only    |
| `/dashboard` | Dashboard                       | Auth required |
| `/todos`     | Todo Management                 | Auth required |
| `/posts`     | Post Management + File Upload   | Auth required |
| `/users`     | User Management (role & status) | Admin only    |
| `/profile`   | Profile & Change Password       | Auth required |
| `/generator` | CRUD Code Generator             | Auth required |

---

## 🔧 CRUD Generator

The app includes a built-in **CRUD Code Generator** at `/generator`.

Input your model name and columns, and it generates ready-to-use code for:

- Prisma Schema model
- Zod Validator
- Repository
- Service
- Controller
- Route
- Register Route snippet
- Frontend API Service
- Frontend Hook (TanStack Query)
- Frontend Page (table + modal CRUD)
- Router snippet
- Navigation snippet
- **CLI commands** to create all files at once

---

## 📂 Backend Architecture

```
src/
├── index.ts              # Entry point, middleware, route registration
├── config/               # App config (port, JWT secret)
├── controllers/          # HTTP handlers (thin layer)
├── services/             # Business logic
├── repositories/         # Database queries (Prisma)
├── validators/           # Zod schemas
├── middleware/           # Auth & role middleware
├── routes/               # Route definitions
├── exceptions/           # Custom exception classes
├── utils/                # JWT, password hash, response helper, logger
└── types/                # Shared TypeScript types
```

---

## 📂 Frontend Architecture

```
src/
├── components/           # Router, Navigation, GuestRoute, ProtectedRoute
├── hooks/                # useAuth, useTodos, usePosts, useUsers, usePagination, useForm
├── pages/                # Auth, Dashboard, Todos, Posts, Users, Profile, Generator
│   └── Layout/
│       └── Components/   # Reusable: InputValidation, SelectValidation, Pagination, etc.
├── services/             # api.js — all Axios API calls
├── utils/                # toast.js, validation.js, session.js
└── lib/                  # axios.js (configured instance)
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — feel free to use this as a starter template for your projects.
