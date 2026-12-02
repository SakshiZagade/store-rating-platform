# Store Rating Platform

A full-stack web application where users can register, browse stores and submit ratings from 1 to 5. A single login serves three roles (System Administrator, Normal User and Store Owner), and each role sees its own set of features after signing in.

Built as the FullStack Intern Coding Challenge submission.

## Tech Stack

| Layer     | Technology                                              |
| --------- | ------------------------------------------------------- |
| Frontend  | React 18, Vite, React Router, Axios                     |
| Backend   | Node.js, Express.js, express-validator                  |
| Database  | PostgreSQL (`pg` driver, plain SQL queries)             |
| Auth      | JWT (JSON Web Tokens) and bcrypt password hashing       |

## Features

### System Administrator
- Dashboard with total users, total stores and total submitted ratings
- Add new stores, normal users, store owners and other admins
- View all stores (name, email, address, rating)
- View all users (name, email, address, role)
- Filter every list by name, email, address and role
- View full details of any user; store owners also show their store's rating
- Log out

### Normal User
- Sign up through the registration page and log in
- Update password after logging in
- View all registered stores and search them by name and address
- See each store's overall rating and their own submitted rating
- Submit a rating (1 to 5) and modify it later
- Log out

### Store Owner
- Log in and update password
- Dashboard with the average rating of their store
- List of users who rated their store
- Log out

All tables support ascending and descending sorting on their key columns.

## Form Validations

Validation runs on both the frontend (instant feedback) and the backend (the real safeguard).

| Field    | Rule                                                              |
| -------- | ----------------------------------------------------------------- |
| Name     | 20 to 60 characters                                               |
| Address  | Required, maximum 400 characters                                  |
| Password | 8 to 16 characters, at least one uppercase letter and one special character |
| Email    | Standard email format                                             |
| Rating   | Whole number from 1 to 5                                          |

## Project Structure

```
store-rating-platform/
├── backend/
│   ├── schema.sql                 # database tables and indexes
│   └── src/
│       ├── app.js                 # express app and route mounting
│       ├── server.js              # entry point
│       ├── config/db.js           # PostgreSQL connection pool
│       ├── controllers/           # request handling and queries
│       ├── middleware/            # auth, validation, error handling
│       ├── routes/                # route definitions per role
│       ├── validators/rules.js    # shared validation rules
│       ├── utils/                 # async wrapper, filter and sort helpers
│       └── scripts/               # initDb.js and seed.js
└── frontend/
    └── src/
        ├── api/client.js          # axios instance with token handling
        ├── context/AuthContext.jsx
        ├── components/            # Navbar, ProtectedRoute, forms, sortable header
        ├── hooks/                 # useSort, useDebounce
        ├── pages/                 # Login, Signup, StoreList, OwnerDashboard, admin pages
        └── utils/                 # validators and helpers
```
## Environment Variables
 
**backend/.env**
 
| Variable        | Description                                  | Example                  |
| --------------- | -------------------------------------------- | ------------------------ |
| `PORT`          | API port                                     | `5000`                   |
| `DB_HOST`       | PostgreSQL host                              | `localhost`              |
| `DB_PORT`       | PostgreSQL port                              | `5432`                   |
| `DB_USER`       | PostgreSQL user                              | `postgres`               |
| `DB_PASSWORD`   | PostgreSQL password                          | `your_password`          |
| `DB_NAME`       | Database name                                | `store_rating`           |
| `JWT_SECRET`    | Secret used to sign tokens                   | any long random string   |
| `JWT_EXPIRES_IN`| Token lifetime                               | `1d`                     |
| `CLIENT_URL`    | Frontend origin allowed by CORS              | `http://localhost:5173`  |
 
**frontend/.env**
 
| Variable       | Description      | Example                     |
| -------------- | ---------------- | --------------------------- |
| `VITE_API_URL` | Backend API URL  | `http://localhost:5000/api` |
 

## Database Design

**users**
`id`, `name`, `email` (unique), `password_hash`, `address`, `role` (`admin`, `user` or `owner`), `created_at`

**stores**
`id`, `name`, `email` (unique), `address`, `owner_id` (unique, references users), `created_at`

**ratings**
`id`, `user_id` (references users), `store_id` (references stores), `rating` (1 to 5, enforced by a check constraint), `created_at`, `updated_at`

- A unique constraint on (`user_id`, `store_id`) guarantees one rating per user per store, so changing a rating updates the existing row.
- Foreign keys and indexes keep the data consistent and the rating lookups fast.
- Average ratings are calculated from the `ratings` table when requested, so they are never out of date.

## Getting Started

### Prerequisites
- Node.js 18 or newer
- PostgreSQL 13 or newer

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/store-rating-platform.git
cd store-rating-platform
```

### 2. Create the database

Open `psql` (or pgAdmin) and run:

```sql
CREATE DATABASE store_rating;
```

### 3. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and fill in your PostgreSQL password and a JWT secret, then:

```bash
npm run db:init     # creates the tables
npm run db:seed     # optional: adds demo accounts and a sample store
npm run dev         # starts the API on http://localhost:5000
```

On Windows Command Prompt use `copy .env.example .env` instead of `cp`.

### 4. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev         # starts the app on http://localhost:5173
```


## Demo Accounts

Created by `npm run db:seed`:

| Role                 | Email                    | Password     |
| -------------------- | ------------------------ | ------------ |
| System Administrator | admin@storerating.com    | Admin@1234   |
| Store Owner          | owner@storerating.com    | Owner@1234   |
| Normal User          | user@storerating.com     | User@1234    |

Normal users can also create their own account from the signup page. Store owners and extra admins are created by an administrator.


## Author

**Sakshi Zagade**
[GitHub](https://github.com/SakshiZagade) · [LinkedIn](https://linkedin.com/in/SakshiZagade)
