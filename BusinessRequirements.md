# Business Requirements Document (BRD) - Cruise Booking System

## 1. Executive Summary & Problem Understanding

Odysseus Solutions requires a web-based Cruise Booking System that enables customers to find available cruise holidays, specify travelling passengers (adults and children with explicit ages), select optional add-on services, view an accurate, itemized cost breakdown, apply promotional discount codes, and confirm bookings with guaranteed concurrency safety.

Crucially, the system must persist an **immutable, fully reconstructable pricing snapshot** of every confirmed booking so that charged amounts remain 100% verifiable over time regardless of future changes to base fares, discount tiers, tax rates, or promo codes.

---

## 2. Explicit Gap Resolutions & Design Assumptions

The technical assessment brief deliberately contains intentional gaps and ambiguous rules. Below is the explicit breakdown of every decision made, its rationale, and its business impact:

### 2.1 Tax Calculation Order (12% Sales & Port Tax)
- **Decision**: Tax (12.0%) is applied to the combined total of **(Net Cruise Fare after Group Discount and Promo) + Optional Services**.
- **Formula**: `Taxable Subtotal = Net Cruise Fare + Total Optional Services`, `Tax = Taxable Subtotal * 0.12`.
- **Rationale**: Cruise fare and optional add-ons (Wi-Fi, shore excursions, insurance) represent taxable goods and services provided to the passenger. Promotional discounts reduce the net taxable cruise fare prior to tax assessment.

### 2.2 Promo Minimum Spend Qualification Basis
- **Decision**: The "Minimum Spend" threshold is evaluated against the **Gross Cruise Fare** (the sum of passenger base fares before group discounts and promos).
- **Rationale**: Minimum spend qualifications measure the baseline itinerary commitment of the customer. Evaluating before volume group discounts ensures customers are not disqualified from promo incentives simply because they brought a larger group.

### 2.3 Stacking Order of Group Discount and Promo Code
- **Decision**: **Group Discount applies FIRST**, reducing the base cruise fare based on total passenger volume. Any valid **Promo Code applies SECOND**, deducting percentage or fixed amounts from the remaining cruise fare balance.
- **Formula**: `Discounted Fare = Gross Fare * (1 - Group Discount %)`, `Net Cruise Fare = Discounted Fare - Promo Discount`.
- **Rationale**: Group discounts represent baseline volume tier pricing, whereas promo codes represent checkout incentives. Promo discounts apply strictly to cruise fare and do not reduce optional add-on service totals.

### 2.4 Currency Rounding & Precision
- **Decision**: Intermediate sub-computations retain full IEEE 754 floating-point precision. Itemized line item costs, subtotal before tax, tax amount, and grand total are rounded to 2 decimal places (`Math.round(val * 100) / 100`) at output formatting.
- **Rationale**: Eliminates compound penny-drift errors across multi-passenger breakdowns while ensuring standard financial accounting compliance.

### 2.5 Fixed-Amount Promo Floor
- **Decision**: Fixed-amount promo discounts (e.g. $150 off) are floored at the net cruise fare balance. A promo discount cannot take the cruise fare below `$0.00`.
- **Rationale**: Promotional credits cannot create negative balances or cash payout credits for customers.

---

## 3. Core Business Rules & Functional Requirements

### 3.1 Passenger Age Bands & Cruise Fares
- **Adult Base Fare**: Full price of the selected cruise. Anyone aged 18+ is classified as an adult.
- **Child Fare Percentage**:
  - **Age 0–4**: Free (0% of adult base fare)
  - **Age 5–11**: 50% of adult base fare
  - **Age 12–17**: 75% of adult base fare
  - **Age 18+**: 100% of adult base fare

### 3.2 Booking Limits & Eligibility Constraints
1. **Adult Requirement**: At least 1 adult (age 18+) is strictly required per booking. Bookings containing only children are rejected.
2. **Passenger Volume Limit**: Maximum 6 passengers per booking.
3. **Capacity Constraints**: Bookings cannot exceed the cruise's current `capacityLeft`. Sold-out cruises (capacity = 0) are blocked from new bookings.

### 3.3 Group Discounts
Applies strictly to cruise fare (not optional services):
- **1–2 Passengers**: 0% discount
- **3–4 Passengers**: 5% discount on cruise fare
- **5–6 Passengers**: 10% discount on cruise fare

### 3.4 Optional Add-on Services
- **Insurance**: $80.00 flat per passenger
- **Wi-Fi**: $15.00 per passenger, per night of the cruise duration
- **Shore Excursions**: $120.00 flat per passenger

### 3.5 Promotional Codes & Rejection Paths
Supported attributes: `code`, `type` (`PERCENTAGE` / `FIXED`), `value`, `validFrom`, `validTo`, `maxUses`, `maxUsesPerCustomer`, `minSpend`.
Clear customer-facing error messages must be issued for invalid codes:
- **`INVALID_CODE`**: Code does not exist in database.
- **`NOT_YET_VALID`**: Current date is prior to `validFrom`.
- **`EXPIRED`**: Current date is past `validTo` (e.g. `WINTER5`).
- **`MAX_USES_EXCEEDED`**: Total global redemptions have reached `maxUses`.
- **`CUSTOMER_LIMIT_EXCEEDED`**: Customer email has already redeemed the code `maxUsesPerCustomer` times.
- **`MIN_SPEND_NOT_MET`**: Gross cruise fare is less than `minSpend`.

### 3.6 Concurrency Safety & Race Conditions
- Simultaneous requests must never oversell a cruise's capacity or over-redeem a promotional code.
- Database transactions with row-level locks / serialized isolation must be enforced during booking creation.

### 3.7 Historical Pricing Snapshot & Reference Retrieval
- Confirmed bookings must generate a unique reference code (e.g. `CRZ-2026-X89K2P`).
- Every booking stores an immutable JSON snapshot of all pricing rules, rates, passenger age bands, discounts, and itemized calculations active at booking time. Future dynamic rule updates must never alter past booking records.
