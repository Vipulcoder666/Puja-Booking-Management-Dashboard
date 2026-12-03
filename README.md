# Aaradhya Setu — Puja Booking Management Dashboard

A full-stack Puja Booking Management Dashboard for an Indian spiritual services platform, built with Next.js (App Router), TypeScript, Tailwind CSS, Node.js, Express.js, and MongoDB/Mongoose.

## Project Structure

```text
PUJA-BOOKING-MANAGEMENT-DASHBOARD/
├── backend/
│   ├── src/
│   │   ├── config/         # Environment & MongoDB connection
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Auth, validation, error handling
│   │   ├── models/         # Mongoose schemas (Booking, Admin)
│   │   ├── routes/         # Express API routes
│   │   ├── scripts/        # Database seed script
│   │   ├── services/       # Business logic & aggregations
│   │   ├── utils/          # Response & error utilities
│   │   └── validators/     # Zod schemas
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── app/                # Next.js App Router pages
│   ├── components/         # UI, layout, dashboard & booking components
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # API client & helpers
│   ├── services/           # Typed API service modules
│   ├── types/              # TypeScript interfaces
│   └── package.json
├── .env.example
└── .gitignore
```

## Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
cp ../.env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET
npm run seed
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
# Create .env.local with NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm run dev
```

## Local Development Admin Credentials
- **Email:** `admin@aaradhyasetu.com`
- **Password:** `Admin@123456`
