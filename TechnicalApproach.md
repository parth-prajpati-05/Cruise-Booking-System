# Technical Approach & Architecture - Cruise Booking System

## 1. Architecture & System Overview

The system is built as a decoupled, full-stack TypeScript application following clean layered architecture and domain-driven design principles:

- **Backend**: Node.js + Express + TypeScript + Prisma ORM + SQLite database.
- **Frontend**: React 18 + Vite + TypeScript + Vanilla CSS Design System with responsive glassmorphism.
- **Testing**: Jest unit test framework with `ts-jest` for pure pricing engine and service layer verification.

```
[ React SPA Frontend (Vite) ]
          │  HTTP / REST (JSON)
          ▼
[ Express API Controllers & Middleware ]
          │
          ▼
[ Pure Pricing Engine (pricing.service.ts) ]  ◄── Deterministic Math (Pure Functions)
          │
          ▼
[ Transactional Services (booking.service.ts, promo.service.ts) ]
          │  Prisma ORM ($transaction)
          ▼
[ SQLite Database (dev.db) ]
  ├── Cruise (capacityLeft decrement)
  ├── PromoCode (currentUses increment)
  ├── Booking (pricingSnapshot JSON)
  └── Dynamic Config Tables (AgeBand, DiscountTier, ServicePricing, TaxConfig)
```

---

## 2. Database Schema & Data Model

The database is modeled via Prisma (`backend/prisma/schema.prisma`).

### Key Entities & Relations:

1. **`Cruise`**: Holds itinerary details and real-time inventory (`capacityLeft`).
2. **`Customer`**: Stores lead customer contact details (unique `email`).
3. **`PromoCode`**: Defines promotional constraints (`code`, `type`, `value`, `validFrom`, `validTo`, `maxUses`, `maxUsesPerCustomer`, `minSpend`, `currentUses`).
4. **`PromoRedemption`**: Junction table tracking customer redemptions linked to `Booking`.
5. **`Booking`**: Stores core booking records, unique `bookingReference`, financial line totals, and the **`pricingSnapshot` JSON string**.
6. **`BookingPassenger`**: Individual passenger age and add-on selections (insurance, wifi, shoreExcursion).
7. **Dynamic Config Tables (`AgeBandConfig`, `DiscountTierConfig`, `ServicePricingConfig`, `TaxConfig`)**: Stores operational rules in the database to satisfy Requirement #10 (rule updates without code redeployment).

---

## 3. Pure Pricing Engine (`pricing.service.ts`)

To guarantee testability and prevent drift between pre-confirmation quotes and post-confirmation charges (Requirement #9), all pricing logic is implemented as **pure functions** isolated from database side-effects and HTTP handlers.

### Pure Function Pipeline:
1. `calculateFare(adultBaseFare, passengers, ageBands)`: Evaluates passenger age bands and calculates gross cruise fare.
2. `applyGroupDiscount(grossCruiseFare, passengerCount, discountTiers)`: Calculates group discount (0%, 5%, 10%) on cruise fare.
3. `validateAndApplyPromo(promoCodeData, grossCruiseFare, discountedFare, customerRedemptions, currentDate)`: Validates promo constraints and applies percentage or fixed dollar discounts.
4. `calculateOptionalServices(nights, passengers, servicePrices)`: Computes flat and per-night add-on costs.
5. `applyTax(taxableSubtotal, taxRatePercent)`: Assesses 12% sales tax.
6. `priceBooking(input)`: Composes all functions above into an itemized quote result.

---

## 4. Race Condition & Concurrency Safety

### The Challenge:
Two simultaneous customers attempt to book the last available seats on a cruise, or redeem the final use of a promotional code.

### Solution: Atomic Database Transactions
`BookingService.confirmBooking()` wraps all validation, capacity checks, and persistence operations inside an atomic Prisma transaction (`prisma.$transaction`).

```typescript
return await prisma.$transaction(async (tx) => {
  // 1. Fetch Cruise inside transaction
  const cruise = await tx.cruise.findUnique({ where: { id: cruiseId } });
  if (cruise.capacityLeft < passengers.length) {
    throw new Error('Cruise capacity exceeded.');
  }

  // 2. Promo redemption check inside transaction
  if (promoDbRecord) {
    const customerRedemptions = await tx.promoRedemption.count({ ... });
    if (promoDbRecord.currentUses >= promoDbRecord.maxUses || customerRedemptions >= promoDbRecord.maxUsesPerCustomer) {
      throw new Error('Promo code limit reached.');
    }
  }

  // 3. Atomic Capacity Decrement
  await tx.cruise.update({
    where: { id: cruise.id },
    data: { capacityLeft: { decrement: passengers.length } }
  });

  // 4. Atomic Promo Usage Increment
  if (promoDbRecord) {
    await tx.promoCode.update({
      where: { id: promoDbRecord.id },
      data: { currentUses: { increment: 1 } }
    });
  }

  // 5. Persist Booking & Snapshot
  // ...
});
```

Because SQLite operates in serialized transaction mode (and PostgreSQL/MySQL enforce row locks during updates), concurrent requests trying to over-book or over-redeem are safely serialized or failed with an explicit error.

---

## 5. Immutable Pricing Snapshot Strategy

To satisfy Requirements #8 and #10, confirmed bookings must remain 100% reconstructable even if future fares, age band percentages, or tax rates change.

When a booking is confirmed, the full output of `priceBooking()` along with itinerary metadata and customer details is serialized into a JSON string and stored in `Booking.pricingSnapshot`:

```json
{
  "bookingReference": "CRZ-2026-X89K2P",
  "cruise": {
    "ship": "Wonder of the Seas",
    "adultFareAtBooking": 1200.0
  },
  "itemizedQuote": {
    "grossCruiseFare": 1800.0,
    "groupDiscountPercent": 5.0,
    "groupDiscountAmount": 90.0,
    "promoValidation": { "promoCode": "SUMMER10", "appliedAmount": 171.0 },
    "optionalServicesTotal": { "grandServicesTotal": 305.0 },
    "taxRatePercent": 12.0,
    "taxAmount": 221.28,
    "grandTotal": 2065.28
  },
  "timestamp": "2026-08-18T18:00:00.000Z"
}
```

When a user or support agent retrieves a booking via `GET /api/bookings/:reference`, the endpoint returns the persisted JSON snapshot rather than re-calculating against current DB rates.

---

## 6. Status of Implementation & Future Extensibility

### Completed Core Features:
- Prisma schema, migrations, and seed script for 5 cruises and 4 promo codes.
- Pure pricing engine service with unit test suite covering edge cases.
- Transactional service layer with concurrency locks and reference code generation.
- Express REST API endpoints (`/api/cruises`, `/api/quote`, `/api/bookings`).
- React SPA frontend with 4-step booking workflow and reference lookup tool.
- Full documentation suite (`BusinessRequirements.md`, `TechnicalApproach.md`, `UnitTestCases.md`, `README.md`).

### Future Stretch Goal Accommodations:
- **Admin Management API**: Dynamic rule tables (`AgeBandConfig`, `DiscountTierConfig`, `ServicePricingConfig`, `TaxConfig`) are already in place; an admin UI panel can perform CRUD operations on these tables directly.
- **Role-Based Authentication (RBAC)**: JWT middleware can be attached to `/api/bookings` and `/api/admin` routes to differentiate Admin, Agent, and Customer roles.
