# MERN Stack Machine Task — Role-Based Auth & User Management

A simple role-based authentication system and user management dashboard built with the **MERN Stack** (MongoDB, Express.js, React.js, Node.js).

## Tech Stack
- **Frontend:** React.js (Vite), React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT & bcrypt

## Features
- **Signup & Login** with client-side and server-side validations and inline error messages
- **Password hashing** using `bcryptjs` and **JWT authentication**
- **Token & Session Management** using `sessionStorage` (`token`, `role`, `user`)
- **Axios Interceptor** attaching `Authorization: Bearer <token>` to requests and auto-clearing session + redirecting to `/login` on `401`
- **Dynamic Header** showing user name, role badge, and Logout button when logged in (Login/Signup when logged out)
- **Protected Routes & Role Guards** on both frontend and backend
- **Admin Dashboard (`/admin`)** — User Management table (`Name`, `Email`, `Role`, `Edit | Delete`) with reusable **Add / Edit User Modal** (password required for Add, optional for Edit)
- **User Dashboard (`/dashboard`)** — Simple welcome card with user role and Logout button

## Project Structure
```text
TASK_MERN/
├── backend/
│   ├── middleware/auth.js
│   ├── models/User.js
│   ├── server.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── AdminDashboard.jsx
    │   │   ├── Login.jsx
    │   │   ├── Signup.jsx
    │   │   └── UserDashboard.jsx
    │   ├── api.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## How to Run Locally

### 1. Start MongoDB
Ensure MongoDB is running on `127.0.0.1:27017` (e.g., `mongod --dbpath C:\data\db`).

### 2. Backend Setup
Create `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/clarigo_auth
JWT_SECRET=your_secret_key
```
Install dependencies and start the server:
```bash
cd backend
npm install
npm start
```
Backend runs at `http://localhost:5000`.

### 3. Frontend Setup
In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

## API Endpoints
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | Public | Register a new user (`Admin` / `User`) |
| POST | `/api/auth/login` | Public | Login and receive JWT token |
| GET | `/api/auth/me` | Protected | Get logged-in user info |
| GET | `/api/users` | Admin Only | List all users |
| POST | `/api/users` | Admin Only | Add a new user |
| PUT | `/api/users/:id` | Admin Only | Update a user (password optional) |
| DELETE | `/api/users/:id` | Admin Only | Delete a user |
