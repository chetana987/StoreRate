# StoreRate ⭐

A full-stack store rating web application built with **Express.js**, **MySQL**, and **React**. Users can browse stores, submit ratings, and admins can manage users and stores with role-based access control.

## Features

- **Role-Based Access** — Admin, Normal User, and Store Owner roles with distinct dashboards
- **User Authentication** — Register, login, JWT-based auth, password change
- **Admin Panel** — Dashboard stats (users/stores/ratings), CRUD users & stores with filters and sorting
- **Store Browsing** — Search by name, address, or owner; sort by name/email/address
- **Rating System** — Submit / update ratings (1–5 stars), view average ratings
- **Store Owner Dashboard** — View owned stores, average rating, and per-user rating breakdown
- **Responsive UI** — Gradient design, cards, tables, modals, star ratings, toast notifications
- **Form Validation** — Client + server side: name (20–60 chars), password (8–16, 1 upper, 1 special), email format, address (max 400)
- **Loading & Empty States** — Spinners during fetches, empty-state messages when no data

## Tech Stack

| Layer    | Technology                         |
| -------- | ---------------------------------- |
| Frontend | React 19, Vite, react-router-dom   |
| Backend  | Express.js, JWT (jsonwebtoken)     |
| Database | MySQL (via Sequelize ORM)          |
| Auth     | bcryptjs, JSON Web Tokens          |
| Notifications | react-hot-toast               |

## Test Credentials

| Role         | Email              | Password      |
| ------------ | ------------------ | ------------- |
| Admin        | admin@example.com  | Admin123!     |
| Store Owner  | owner@test.com     | OwnerPass1!   |
| Normal User  | chetana@test.com   | Chetana@123   |
| Normal User  | diksha@test.com    | Diksha@123    |
| Normal User  | cheta@test.com     | Cheta@123     |

## Setup Instructions

### Prerequisites

- Node.js 18+
- MySQL 8+ running on localhost:3306

### 1. Clone and install

```bash
git clone https://github.com/chetana987/StoreRate.git
cd StoreRate
```

### 2. Backend setup

```bash
cd server
npm install
```

Create `server/.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=rating_platform
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_jwt_secret
PORT=5000
```

Start the server (auto-creates tables via `sequelize.sync({ alter: true })`):

```bash
npm start
```

### 3. Frontend setup

```bash
cd client
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The backend runs on `http://localhost:5000`. The Vite dev server proxies API requests automatically.

## API Endpoints

### Auth

| Method | Endpoint              | Auth     | Description            |
| ------ | --------------------- | -------- | ---------------------- |
| POST   | `/api/auth/register`  | Public   | Register new user      |
| POST   | `/api/auth/login`     | Public   | Login, returns JWT     |
| GET    | `/api/auth/me`        | Any      | Get current user       |
| PUT    | `/api/auth/password`  | Any      | Change password        |

### Admin

| Method | Endpoint                    | Auth  | Description                    |
| ------ | --------------------------- | ----- | ------------------------------ |
| GET    | `/api/admin/dashboard`      | Admin | Total users, stores, ratings   |
| GET    | `/api/admin/users`          | Admin | List users (filter + sort)     |
| POST   | `/api/admin/users`          | Admin | Create user                    |
| GET    | `/api/admin/users/:id`      | Admin | User details                   |
| GET    | `/api/admin/stores`         | Admin | List stores (filter + sort)    |
| POST   | `/api/admin/stores`         | Admin | Create store                   |

### Stores

| Method | Endpoint                         | Auth        | Description                   |
| ------ | -------------------------------- | ----------- | ----------------------------- |
| GET    | `/api/stores`                    | Public      | List stores (search + sort)   |
| GET    | `/api/stores/owner/dashboard`    | Store Owner | Owned stores with avg rating & users |

### Ratings

| Method | Endpoint            | Auth           | Description                     |
| ------ | ------------------- | -------------- | ------------------------------- |
| POST   | `/api/ratings`       | Normal / Admin | Submit or update a rating (1–5) |
| GET    | `/api/ratings/my`    | Any            | Get current user's ratings      |

### Query Parameters (List Endpoints)

- `name` — Filter by name (case-insensitive partial match)
- `email` — Filter by email
- `address` — Filter by address
- `user` — Filter stores by owner name (stores endpoint)
- `role` — Filter users by role (admin users endpoint)
- `sortBy` — Sort field (`name`, `email`, `address`, `role`)
- `sortOrder` — `asc` or `desc`

## Database Schema

### User

| Column    | Type        | Notes                    |
| --------- | ----------- | ------------------------ |
| id        | INTEGER PK  | Auto-increment           |
| name      | STRING      | Not null                 |
| email     | STRING      | Unique, not null         |
| password  | STRING      | Hashed via bcrypt        |
| address   | STRING      | Not null                 |
| role      | ENUM        | admin / normal / store_owner |
| createdAt | DATE        | Auto                     |
| updatedAt | DATE        | Auto                     |

### Store

| Column    | Type        | Notes                    |
| --------- | ----------- | ------------------------ |
| id        | INTEGER PK  | Auto-increment           |
| name      | STRING      | Not null                 |
| email     | STRING      | Not null                 |
| address   | STRING      | Not null                 |
| ownerId   | INTEGER FK  | References User.id       |
| createdAt | DATE        | Auto                     |
| updatedAt | DATE        | Auto                     |

### Rating

| Column    | Type        | Notes                    |
| --------- | ----------- | ------------------------ |
| id        | INTEGER PK  | Auto-increment           |
| storeId   | INTEGER FK  | References Store.id      |
| userId    | INTEGER FK  | References User.id       |
| rating    | INTEGER     | 1–5                      |
| createdAt | DATE        | Auto                     |
| updatedAt | DATE        | Auto                     |

### Relations

- **User** 1 → N **Store** (via `ownerId`)
- **Store** 1 → N **Rating** (via `storeId`)
- **User** 1 → N **Rating** (via `userId`)
