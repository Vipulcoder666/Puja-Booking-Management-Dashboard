# Aaradhya Setu — Puja Booking Management Dashboard

A full-stack **Puja Booking Management Dashboard** inspired by [Aaradhya Setu](https://www.aaradhyasetu.com/), built for administrators to manage online Vedic Puja bookings, devotee sankalps, ritual statuses, and revenue analytics.

---

## Features

- **Dashboard Overview:** Real-time summary cards (Total, Pending, Confirmed, In Progress, Completed bookings & Total Revenue) powered by MongoDB aggregations, plus Recharts booking/revenue trend and status distribution charts.
- **Bookings Management Table:** Search by Booking ID, Devotee Name, or Puja Name; filter by status and date range; sort by booking date, scheduled date, amount, or devotee name; configurable pagination; and responsive mobile card layout.
- **Create New Booking:** Add devotee bookings directly from the **+ New Booking** modal in the UI with preset Pujas, offerings, and sankalp notes.
- **Booking Details & Activity Timeline:** Inspect booking, devotee, puja, and payment details, edit booking information, and view a timestamped status change audit trail.
- **Status Workflow Management:** Transition bookings across `Pending`, `Confirmed`, `In Progress`, and `Completed` with confirmation dialogs, optional activity notes, and backend Zod validation.
- **Admin Authentication:** JWT + bcrypt protected API routes and admin login portal.

---

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide React, Recharts
- **Backend:** Node.js, Express.js, Zod, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Morgan
- **Database:** MongoDB & Mongoose (`mongodb-memory-server` available for zero-setup testing)

---

## Project Structure

```text
PUJA-BOOKING-MANAGEMENT-DASHBOARD/
├── backend/
│   ├── src/
│   │   ├── config/         # Environment variables & MongoDB connection
│   │   ├── controllers/    # Auth, Booking, and Dashboard controllers
│   │   ├── middleware/     # JWT auth, Zod validation, centralized error handler
│   │   ├── models/         # Mongoose schemas (Booking, Admin)
│   │   ├── routes/         # Express REST API routes
│   │   ├── scripts/        # Seed script (seed.js) & backend verification (verifyBackend.js)
│   │   ├── services/       # Business logic & MongoDB aggregations
│   │   ├── utils/          # AppError & API response helpers
│   │   └── validators/     # Zod schemas
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── app/                # Next.js App Router pages (/, /login, /bookings, /bookings/[id], /settings)
│   ├── components/         # UI, layout, dashboard charts, and booking modals
│   ├── lib/                # API client, formatters, puja media mapping
│   ├── public/images/      # Aaradhya Setu brand & ritual imagery
│   ├── services/           # Typed API service modules
│   ├── types/              # TypeScript interfaces
│   └── package.json
├── .env.example
└── .gitignore
```

---

## Environment Configuration

1. **Backend (`backend/.env`):**
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://127.0.0.1:27017/puja_booking_db
   USE_IN_MEMORY_DB=false
   JWT_SECRET=change_this_to_a_long_random_secret
   JWT_EXPIRES_IN=7d
   CORS_ORIGIN=http://localhost:3000
   ADMIN_EMAIL=admin@aaradhyasetu.com
   ADMIN_PASSWORD=Admin@123456
   ADMIN_NAME=Acharya Admin
   ```
   > Set `USE_IN_MEMORY_DB=true` if you do not have a local MongoDB server running and want an automatic in-memory instance.

2. **Frontend (`frontend/.env.local`):**
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

---

## Getting Started

### 1. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Seed MongoDB (Admin + 22 Sample Bookings)
Make sure your local MongoDB service (or MongoDB Atlas) is running, then run:
```bash
cd backend
npm run seed
```

### 3. Run the Application
Start the backend and frontend in separate terminals:
```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:3000)
cd frontend
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Local Development Admin Credentials

- **Email:** `admin@aaradhyasetu.com`
- **Password:** `Admin@123456`

---

## API Endpoints

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | API health check | Public |
| `POST` | `/api/auth/login` | Admin login (returns JWT) | Public |
| `GET` | `/api/auth/me` | Current admin profile | JWT |
| `GET` | `/api/bookings` | List bookings (search, filter, sort, paginate) | JWT |
| `GET` | `/api/bookings/:id` | Get booking by `_id` or `bookingId` | JWT |
| `POST` | `/api/bookings` | Create a new booking | JWT |
| `PUT` | `/api/bookings/:id` | Update editable booking details | JWT |
| `PATCH` | `/api/bookings/:id/status` | Update status & append `statusHistory` | JWT |
| `DELETE` | `/api/bookings/:id` | Delete a booking | JWT |
| `GET` | `/api/dashboard/stats` | Aggregated KPI counts & total revenue | JWT |
| `GET` | `/api/dashboard/analytics` | Daily booking/revenue trends & status counts | JWT |

---

## Verification

Run the automated backend API test suite:
```bash
cd backend
node src/scripts/verifyBackend.js
```

Run frontend typecheck & production build:
```bash
cd frontend
npx tsc --noEmit
npm run build
```
