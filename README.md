# ExpertHub — Real-Time Expert Session Booking System

A full-stack booking platform where customers can browse experts, view real-time slot availability, and book 1-on-1 sessions. Experts manage their profiles, availability, and bookings through a dedicated dashboard.

## Architecture

```
┌──────────────────────┐          ┌──────────────────────┐
│    React Frontend    │◄────────►│  Node.js + Express   │
│   (GitHub Pages)     │  REST +  │    (Render/etc.)     │
│                      │ Socket.io│                      │
│  Vite • React Router │          │  JWT Auth • MongoDB  │
└──────────────────────┘          └──────────────────────┘
```

## Features

### Customer Side
- **Expert Listing** — Search, filter by category, paginated results
- **Expert Detail** — Profile view with real-time slot availability
- **Booking** — Select a slot, add notes, instant confirmation
- **My Bookings** — View all bookings with status tracking

### Expert Side
- **Dashboard** — Manage profile, availability, and bookings
- **Slot Management** — Add/update time slots by date
- **Booking Management** — Confirm, complete, or cancel bookings

### Technical
- **JWT Authentication** with role-based access (customer/expert)
- **Real-time Updates** via Socket.io (slot changes broadcast instantly)
- **Double-booking Prevention** using atomic MongoDB operations + unique compound index
- **Input Validation** with express-validator on all endpoints

## Project Structure

```
├── .github/workflows/deploy.yml   # GitHub Pages auto-deploy
├── client/                        # React frontend
│   ├── public/404.html            # SPA routing fix for GitHub Pages
│   ├── src/
│   │   ├── api/                   # Axios instance + API functions
│   │   │   ├── axios.js           # Configured instance with JWT interceptor
│   │   │   ├── authApi.js         # Login, register
│   │   │   ├── expertApi.js       # Expert CRUD + slot management
│   │   │   └── bookingApi.js      # Booking CRUD + status updates
│   │   ├── components/            # Reusable UI components
│   │   │   ├── Navbar.jsx         # Role-aware navigation
│   │   │   ├── ExpertCard.jsx     # Expert listing card
│   │   │   ├── Pagination.jsx     # Page navigation
│   │   │   ├── ProtectedRoute.jsx # Auth + role guard
│   │   │   └── StateComponents.jsx# Loading, Error, Empty states
│   │   ├── context/               # React contexts
│   │   │   ├── AuthContext.jsx    # JWT auth state management
│   │   │   └── SocketContext.jsx  # Socket.io connection
│   │   ├── pages/                 # Route pages
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ExpertListing.jsx
│   │   │   ├── ExpertDetail.jsx
│   │   │   ├── BookingPage.jsx
│   │   │   ├── MyBookings.jsx
│   │   │   └── ExpertDashboard.jsx
│   │   ├── App.jsx                # Router + providers
│   │   ├── main.jsx               # Entry point
│   │   └── index.css              # Design system
│   └── vite.config.js
├── server/                        # Express backend
│   ├── config/db.js               # MongoDB connection
│   ├── controllers/               # Route handlers
│   │   ├── authController.js      # Register, login, getMe
│   │   ├── expertController.js    # Listing, profile, slot management
│   │   └── bookingController.js   # Booking CRUD with race condition prevention
│   ├── middleware/
│   │   ├── auth.js                # JWT verify + role check
│   │   ├── validators.js          # express-validator rules
│   │   └── handleValidation.js    # Validation error formatter
│   ├── models/
│   │   ├── User.js                # Auth model with bcrypt
│   │   ├── Expert.js              # Profile + nested availability
│   │   └── Booking.js             # Booking with unique compound index
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── expertRoutes.js
│   │   └── bookingRoutes.js
│   ├── index.js                   # Server entry + Socket.io setup
│   └── seed.js                    # Demo data seeder
└── README.md
```

## Local Development

### Prerequisites
- Node.js 18+
- MongoDB running locally

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO

# 2. Backend
cd server
cp .env.example .env        # Edit with your values
npm install
npm run seed                 # Populate demo data
npm start                    # Runs on http://localhost:5000

# 3. Frontend (new terminal)
cd client
npm install
npm run dev                  # Runs on http://localhost:5173
```

### Demo Accounts (after seeding)
| Role     | Email              | Password     |
|----------|--------------------|--------------|
| Customer | customer@demo.com  | password123  |
| Expert   | sarah@expert.com   | password123  |

All seeded experts use password: `password123`

## Deployment

### Frontend → GitHub Pages

1. Push code to GitHub
2. Go to **Settings → Pages → Source → GitHub Actions**
3. Go to **Settings → Variables → Actions** and add:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api`
   - `VITE_SOCKET_URL` = `https://your-backend.onrender.com`
4. Push to `main` — the workflow auto-deploys

> **If deploying to `https://username.github.io/repo-name/`**, update `vite.config.js`:
> ```js
> base: '/repo-name/',
> ```
> And set `pathSegmentsToKeep = 1` in `public/404.html`.

### Backend → Render (free tier)

1. Create a **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repo
3. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `node index.js`
4. Add Environment Variables:
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a strong random secret
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = `https://username.github.io` (comma-separate multiple origins)
   - `NODE_ENV` = `production`

### Database → MongoDB Atlas (free tier)

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a database user
3. Whitelist `0.0.0.0/0` for network access
4. Get the connection string and set it as `MONGODB_URI` on Render

## API Reference

### Auth
| Method | Endpoint            | Auth | Description        |
|--------|---------------------|------|--------------------|
| POST   | `/api/auth/register`| No   | Create account     |
| POST   | `/api/auth/login`   | No   | Get JWT token      |

### Experts
| Method | Endpoint                  | Auth    | Description             |
|--------|---------------------------|---------|-------------------------|
| GET    | `/api/experts`            | No      | List experts (paginated)|
| GET    | `/api/experts/:id`        | No      | Expert detail           |
| GET    | `/api/experts/me`         | Expert  | My profile              |
| PUT    | `/api/experts/me/profile` | Expert  | Update profile          |
| PUT    | `/api/experts/me/slots`   | Expert  | Add/update slots        |

### Bookings
| Method | Endpoint                     | Auth     | Description          |
|--------|------------------------------|----------|----------------------|
| POST   | `/api/bookings`              | Customer | Create booking       |
| GET    | `/api/bookings/my`           | Customer | My bookings          |
| GET    | `/api/bookings/expert`       | Expert   | Bookings for my slots|
| PATCH  | `/api/bookings/:id/status`   | Expert   | Update status        |

## Design Decisions

1. **Atomic slot booking** — Uses `findOneAndUpdate` with `isBooked: false` in the query condition. Two concurrent requests can't both succeed on the same slot.
2. **Unique compound index** — `{ expert, date, timeSlot }` on Booking acts as a secondary safety net against duplicates.
3. **Rollback on failure** — If the Booking.save() fails after the slot was atomically marked, the slot is rolled back to available.
4. **JWT in localStorage** — Simple approach suitable for this app. The Axios interceptor auto-attaches tokens and handles 401 logout.
5. **Socket.io for real-time** — Slot changes are broadcast to all connected clients instantly, keeping the UI in sync across tabs/users.

## Tech Stack

| Layer     | Technology                                    |
|-----------|-----------------------------------------------|
| Frontend  | React 19, Vite, React Router, Axios, Socket.io Client |
| Styling   | Vanilla CSS with design tokens                |
| Backend   | Node.js, Express                              |
| Database  | MongoDB, Mongoose                             |
| Auth      | JWT (jsonwebtoken), bcryptjs                  |
| Realtime  | Socket.io                                     |
| Hosting   | GitHub Pages (frontend), Render (backend)     |
