# ExpertHub — Real-Time Expert Session Booking System

A full-stack web application for booking 1-on-1 sessions with industry experts. Features real-time slot availability updates via Socket.io, double-booking prevention with MongoDB transactions, and a clean React-based UI.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Setup Instructions](#setup-instructions)
- [Usage Guide](#usage-guide)
- [API Reference](#api-reference)
- [Key Architectural Decisions](#key-architectural-decisions)

---

## Project Overview

ExpertHub allows users to:

1. **Browse Experts** — Search by name, filter by category, paginated listing
2. **View Expert Details** — See profile, bio, specializations, and real-time available time slots
3. **Book Sessions** — Fill in details, select a slot, and confirm. Booked slots update in real-time for all connected users
4. **Track Bookings** — Look up bookings by email and see status (Pending / Confirmed / Completed / Cancelled)

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 19, Vite, React Router 7     |
| Backend    | Node.js, Express 4                  |
| Database   | MongoDB 8 + Mongoose 8              |
| Real-time  | Socket.io 4                         |
| Validation | express-validator                   |
| HTTP       | Axios                               |
| UI Icons   | Lucide React                        |
| Toasts     | React Hot Toast                     |

---

## Architecture

```
┌──────────────────┐     WebSocket      ┌──────────────────┐
│                  │◄──────────────────►│                  │
│   React Client   │                    │  Express Server  │
│   (Port 5173)    │────── REST ──────►│   (Port 5000)    │
│                  │                    │                  │
└──────────────────┘                    └────────┬─────────┘
                                                 │
                                                 │ Mongoose
                                                 ▼
                                        ┌──────────────────┐
                                        │     MongoDB      │
                                        │  (Port 27017)    │
                                        └──────────────────┘
```

- **REST API** handles CRUD operations (experts, bookings)
- **Socket.io** pushes real-time slot updates to all connected clients
- **MongoDB transactions** + unique compound indexes prevent double-booking race conditions

---

## Folder Structure

```
project-root/
│
├── server/                     # Backend
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/
│   │   ├── expertController.js # Expert listing & detail logic
│   │   └── bookingController.js# Booking CRUD with transactions
│   ├── middleware/
│   │   ├── validators.js       # express-validator rules
│   │   └── handleValidation.js # Validation error formatter
│   ├── models/
│   │   ├── Expert.js           # Expert schema with availability slots
│   │   └── Booking.js          # Booking schema with unique index
│   ├── routes/
│   │   ├── expertRoutes.js     # GET /api/experts, GET /api/experts/:id
│   │   └── bookingRoutes.js    # POST/GET/PATCH /api/bookings
│   ├── index.js                # Server entry — Express + Socket.io
│   ├── seed.js                 # Seed 12 experts with 14 days of slots
│   ├── .env                    # Environment variables
│   └── package.json
│
├── client/                     # Frontend
│   ├── src/
│   │   ├── api/
│   │   │   ├── axios.js        # Axios instance with interceptors
│   │   │   ├── expertApi.js    # Expert API calls
│   │   │   └── bookingApi.js   # Booking API calls
│   │   ├── components/
│   │   │   ├── Navbar.jsx      # Navigation bar
│   │   │   ├── ExpertCard.jsx  # Expert listing card
│   │   │   ├── Pagination.jsx  # Pagination controls
│   │   │   └── StateComponents.jsx # Loading, Error, Empty states
│   │   ├── context/
│   │   │   └── SocketContext.jsx # Socket.io provider
│   │   ├── pages/
│   │   │   ├── ExpertListing.jsx  # Browse experts
│   │   │   ├── ExpertDetail.jsx   # Expert profile + live slots
│   │   │   ├── BookingPage.jsx    # Booking form
│   │   │   └── MyBookings.jsx     # View bookings by email
│   │   ├── App.jsx             # Router + layout
│   │   ├── main.jsx            # React entry
│   │   └── index.css           # Complete design system
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## Setup Instructions

### Prerequisites

- **Node.js** v18+ — [Download](https://nodejs.org)
- **MongoDB** v6+ running locally on port 27017

  To check: `mongosh` or verify the MongoDB service is running.

  Install via: `winget install MongoDB.Server` (Windows) or [mongodb.com/try/download](https://www.mongodb.com/try/download/community)

### 1. Clone & Install

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment

Edit `server/.env` if needed:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/expert_booking
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Seed the Database

```bash
cd server
npm run seed
```

This creates 12 experts across 8 categories, each with 14 days of available time slots.

### 4. Start the Application

Open **two terminals**:

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

- Backend: [http://localhost:5000](http://localhost:5000)
- Frontend: [http://localhost:5173](http://localhost:5173)

---

## Usage Guide

### Browse Experts
- Open `http://localhost:5173`
- Use the search bar to find experts by name
- Use the dropdown to filter by category (AI, Web Dev, etc.)
- Click any card to view the expert's details

### Book a Session
1. On an expert's detail page, click an available (non-strikethrough) time slot
2. Fill in your name, email, phone, and optional notes
3. Click **Confirm Booking**
4. See the success confirmation

### Real-Time Updates
- When another user books a slot, it instantly becomes unavailable on your screen (no refresh needed)
- The "Live updates" indicator shows your Socket.io connection status

### View Bookings
- Navigate to **My Bookings**
- Enter the email you used during booking
- View all your bookings with their current status

---

## API Reference

| Method  | Endpoint                    | Description                       |
|---------|-----------------------------|-----------------------------------|
| GET     | `/api/experts`              | List experts (paginated + filter) |
| GET     | `/api/experts/:id`          | Get expert detail with slots      |
| POST    | `/api/bookings`             | Create a new booking              |
| GET     | `/api/bookings?email=`      | Get bookings by email             |
| PATCH   | `/api/bookings/:id/status`  | Update booking status             |
| GET     | `/api/health`               | Health check                      |

### Query Parameters for GET /api/experts

| Param    | Type   | Default | Description              |
|----------|--------|---------|--------------------------|
| page     | number | 1       | Page number              |
| limit    | number | 8       | Items per page (max 50)  |
| search   | string | ""      | Search by expert name    |
| category | string | ""      | Filter by category       |

### POST /api/bookings Body

```json
{
  "expertId": "mongo_object_id",
  "userName": "John Doe",
  "userEmail": "john@example.com",
  "userPhone": "+1 234 567 8900",
  "date": "2026-02-25",
  "timeSlot": "10:00 AM",
  "notes": "Optional notes"
}
```

---

## Key Architectural Decisions

### 1. Double-Booking Prevention (Two-Layer Defense)

The most critical requirement. We use two complementary strategies:

- **MongoDB Transaction**: When creating a booking, we start a session, check if the slot is available, create the booking, and mark the slot as booked — all within a single atomic transaction. If any step fails, the entire operation rolls back.

- **Unique Compound Index**: `Booking` model has a unique index on `(expert, date, timeSlot)`. Even if two requests pass the transaction check simultaneously (race condition), the database will reject the duplicate at the index level, returning a `11000` duplicate key error which we catch and return as a user-friendly message.

### 2. Real-Time Updates via Socket.io

We chose Socket.io over polling because:
- **Instant feedback** — sub-second updates when slots are booked
- **Scalable** — uses WebSocket with automatic fallback to HTTP long-polling
- **Room-based** — clients join expert-specific rooms to receive only relevant updates, reducing unnecessary network traffic

### 3. Slot Availability Embedded in Expert Document

Time slots are stored as nested arrays inside the Expert document rather than in a separate collection. This means:
- **Single query** to get an expert with all their availability
- **Atomic updates** within a transaction (no cross-collection consistency issues)
- Trade-off: Expert documents are larger, but within MongoDB's 16MB limit for realistic scheduling data

### 4. Frontend State Architecture

- **No global state library** (Redux, Zustand) — the app's state needs are simple enough that React's built-in `useState` + `useEffect` + Context API suffice
- **Socket.io Context** — a single provider at the app root manages the WebSocket connection, shared across all pages
- **API layer** — centralized Axios instance with error interceptors avoids repetitive error handling

### 5. Validation Strategy

- **Backend**: express-validator middleware runs before controllers, ensuring data integrity regardless of the client
- **Frontend**: Client-side validation provides immediate feedback before making API calls
- Both layers validate the same rules (email format, required fields, phone format) for a consistent UX

---

## License

MIT
