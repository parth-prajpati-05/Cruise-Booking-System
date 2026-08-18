# Odysseus Cruises - Modern Web-Based Cruise Booking System

A full-stack web-based Cruise Booking System built for technical assessment, featuring pure pricing math, atomic database transaction safety, immutable pricing snapshotting, dynamic database rules, automated Jest unit tests, and a responsive React frontend.

---

## 📁 Repository Structure

```
cruise-booking-system/
├── README.md                 # System overview, quickstart, & run instructions
├── BusinessRequirements.md   # Problem understanding & explicit gap decisions
├── TechnicalApproach.md      # Data model, architecture, & concurrency strategy
├── UnitTestCases.md          # Comprehensive test matrix & verification suite
├── .gitignore
│
├── backend/                  # Node.js + Express + TypeScript + Prisma API
│   ├── package.json
│   ├── tsconfig.json
│   ├── jest.config.js
│   ├── prisma/
│   │   ├── schema.prisma     # Relational schema & dynamic config tables
│   │   └── seed.ts           # 5 Cruises + 4 Promo Codes + Config Rules seed
│   ├── src/
│   │   ├── index.ts          # Server entry point (Port 5000)
│   │   ├── app.ts            # Express setup & CORS middleware
│   │   ├── routes/           # API routes (/api/cruises, /api/quote, /api/bookings)
│   │   ├── controllers/      # Route controllers
│   │   ├── services/
│   │   │   ├── pricing.service.ts # PURE functions: fare, group discount, promo, tax
│   │   │   ├── promo.service.ts   # Validation & redemption counter
│   │   │   ├── booking.service.ts # Transactional capacity locks & snapshot storage
│   │   │   └── cruise.service.ts
│   │   ├── middleware/       # Centralized error handler
│   │   └── utils/            # Reference generator (CRZ-YYYY-XXXXXX)
│   └── tests/
│       ├── pricing.service.test.ts # Pure pricing engine unit tests
│       ├── promo.service.test.ts   # Promo validation tests
│       └── booking.service.test.ts # Transactional capacity & reference tests
│
└── frontend/                 # React 18 + Vite + TypeScript SPA
    ├── package.json
    ├── vite.config.ts        # Vite config with API proxy
    └── src/
        ├── App.tsx           # Step-by-step booking wizard state
        ├── index.css         # Modern glassmorphic ocean design system
        ├── pages/
        │   ├── SearchCruises.tsx  # Cruise itinerary grid & capacity view
        │   ├── BookingForm.tsx    # Passenger age band inputs, add-ons, & promo
        │   ├── QuoteSummary.tsx   # Real-time itemized breakdown before confirm
        │   └── Confirmation.tsx   # Unique reference code & snapshot lookup
        ├── components/       # Header Navbar & Step Indicator
        └── api/client.ts     # REST client helper
```

---

## 🛠️ Technology Stack

- **Backend**: Node.js, Express, TypeScript, Prisma ORM, SQLite (`dev.db`).
- **Frontend**: React 18, Vite, TypeScript, Vanilla CSS (Glassmorphism design system).
- **Testing**: Jest (`ts-jest`).

---

## ⚡ Quick Start Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

---

### Step 1: Setup Backend & Database

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Initialize SQLite database schema and generate Prisma Client:
   ```bash
   npx prisma db push
   ```

4. Seed database with initial cruises, promo codes, and configuration rules:
   ```bash
   npx ts-node prisma/seed.ts
   ```

5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *Backend will run on `http://localhost:5000` (Health Check: `http://localhost:5000/api/health`)*.

---

### Step 2: Run Backend Automated Unit Tests

In the `backend` folder, run:
```bash
npm test
```
*Executes all 24 unit and integration tests covering age band boundaries, group discount tiers, promo rejections, tax calculations, and capacity lock safety.*

---

### Step 3: Setup & Launch Frontend

1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *Frontend will launch at `http://localhost:3000`*.

---

## 🧮 Core Pricing & Business Rules Summary

1. **Age-Band Fares**:
   - Age 0–4: Free (0%)
   - Age 5–11: 50% of adult base fare
   - Age 12–17: 75% of adult base fare
   - Age 18+: Adult (100% of adult base fare)
2. **Booking Limits**:
   - Minimum 1 adult (18+) required per booking.
   - Maximum 6 passengers per booking.
   - Must not exceed cruise remaining capacity (`capacityLeft`).
3. **Group Discount**:
   - 1–2 passengers: 0%
   - 3–4 passengers: 5% on cruise fare
   - 5–6 passengers: 10% on cruise fare
4. **Optional Services**:
   - Insurance: $80.00 flat per passenger
   - Wi-Fi: $15.00 per passenger per night
   - Shore Excursion: $120.00 flat per passenger
5. **Promotional Codes**:
   - `SUMMER10`: 10% off (min spend $1,000)
   - `FIRST150`: $150 fixed off (min spend $2,000)
   - `CREW25`: 25% off
   - `WINTER5`: Expired (testing rejection path)
6. **Tax Rate**: 12.0% applied to `(Net Cruise Fare + Optional Services)`.

---

## 📄 Deliverable Documentation

- **[BusinessRequirements.md](file:///c:/Users/PARTH%20PRAJAPATI/Cruise_Booking_system/BusinessRequirements.md)**: Explicit gap decisions, business rules, and constraints.
- **[TechnicalApproach.md](file:///c:/Users/PARTH%20PRAJAPATI/Cruise_Booking_system/TechnicalApproach.md)**: Architecture, Prisma data model, pure pricing engine pipeline, and race condition strategy.
- **[UnitTestCases.md](file:///c:/Users/PARTH%20PRAJAPATI/Cruise_Booking_system/UnitTestCases.md)**: Comprehensive test matrix covering positive, negative, boundary, and concurrency scenarios.
