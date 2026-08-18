# Unit Test Cases & Verification Plan - Cruise Booking System

## 1. Overview & Test Strategy

The test suite is built using Jest (`backend/tests/`) to validate all business logic, pricing math, promo constraints, edge-case boundaries, and transactional database safety.

Tests are divided into three suites:
1. **`pricing.service.test.ts`**: Pure functions testing age bands, group discount tiers, promo validation, optional services, and pricing composition.
2. **`promo.service.test.ts`**: DB-wired promo lookup and validation against seeded database codes.
3. **`booking.service.test.ts`**: End-to-end transactional booking confirmation, capacity locks, and snapshot retrieval.

---

## 2. Test Matrix & Detailed Scenarios

### Category A: Passenger Age Band Boundaries

| Test Case ID | Description | Input Setup | Expected Output | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-AGE-01** | Boundary 4 vs 5 | 1 Adult (18), Child Age 4, Child Age 5 | Age 4 = $0.00 (0%), Age 5 = $600.00 (50%). Gross = $1,800.00 | **PASS** |
| **TC-AGE-02** | Boundary 11 vs 12 | 1 Adult (18), Child Age 11, Child Age 12 | Age 11 = $600.00 (50%), Age 12 = $900.00 (75%). Gross = $2,700.00 | **PASS** |
| **TC-AGE-03** | Boundary 17 vs 18 | Child Age 17, Adult Age 18 | Age 17 = $900.00 (75%), Age 18 = $1,200.00 (100%). Gross = $2,100.00 | **PASS** |
| **TC-AGE-04** | Zero Adults Rejection | 2 Children (Ages 10, 15), 0 Adults | Throws Error: `"At least 1 adult (age 18+) is required per booking."` | **PASS** |
| **TC-AGE-05** | Max Passengers Exceeded | 7 Passengers total | Throws Error: `"Booking exceeds maximum limit of 6 passengers."` | **PASS** |

---

### Category B: Group Discount Volume Tiers

| Test Case ID | Description | Input Setup | Expected Output | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-GRP-01** | 1–2 Passengers | 2 Adults ($1,200 fare) | Group Discount = 0%. Discount Amount = $0.00 | **PASS** |
| **TC-GRP-02** | 3–4 Passengers Boundary | 3 Passengers ($3,600 gross fare) | Group Discount = 5%. Discount Amount = $180.00. Discounted Fare = $3,420.00 | **PASS** |
| **TC-GRP-03** | 5–6 Passengers Boundary | 5 Passengers ($6,000 gross fare) | Group Discount = 10%. Discount Amount = $600.00. Discounted Fare = $5,400.00 | **PASS** |

---

### Category C: Promotional Code Rejections & Validations

| Test Case ID | Code | Scenario / Condition | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-PRM-01** | `WINTER5` | Current date (2026) is past validTo (2025-03-31) | `isValid: false`, Rejection: `"Promotional code WINTER5 expired on 2025-03-31"` | **PASS** |
| **TC-PRM-02** | Future Code | Current date is prior to validFrom | `isValid: false`, Rejection: `"Promotional code FUTURE10 is not yet active"` | **PASS** |
| **TC-PRM-03** | Exhausted Code | `currentUses` (10) >= `maxUses` (10) | `isValid: false`, Rejection: `"reached its maximum total usage limit"` | **PASS** |
| **TC-PRM-04** | Per-Customer Limit | Customer redemptions (1) >= `maxUsesPerCustomer` (1) | `isValid: false`, Rejection: `"reached the maximum allowed redemptions"` | **PASS** |
| **TC-PRM-05** | Min Spend Unmet | Gross Fare ($800) < `minSpend` ($1,000) for `SUMMER10` | `isValid: false`, Rejection: `"requires a minimum cruise fare spend of $1000.00"` | **PASS** |
| **TC-PRM-06** | Valid Percentage | Gross Fare ($1,200) >= $1,000 for `SUMMER10` (10%) | `isValid: true`, Discount = $120.00 (10% off $1,200) | **PASS** |
| **TC-PRM-07** | Valid Fixed | `FIRST150` ($150 off) with spend >= $2,000 | `isValid: true`, Discount = $150.00 flat | **PASS** |
| **TC-PRM-08** | Fixed Floor | Fixed discount ($500) > Fare balance ($300) | `isValid: true`, Discount floored at $300.00 (Fare balance = $0) | **PASS** |

---

### Category D: Optional Services & Tax Math

| Test Case ID | Description | Input Setup | Expected Output | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-SRV-01** | Add-on Math | 7-Night Cruise, P1 (Insurance+WiFi), P2 (WiFi), P3 (Excursion) | Insurance = $80.00, WiFi = 2 * 15 * 7 = $210.00, Excursion = $120.00. Total = $410.00 | **PASS** |
| **TC-TAX-01** | Tax Assessment | Subtotal (Net Fare + Add-ons) = $1,844.00 | Tax (12%) = $221.28. Grand Total = $2,065.28 | **PASS** |

---

### Category E: Transactional Orchestration & Concurrency

| Test Case ID | Description | Scenario / Execution | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-TX-01** | Capacity Exceeded Rejection | Attempt to book MSC Seascape (`capacityLeft` = 0) | Throws Error: `"Cruise capacity exceeded. Requested: 1, Available: 0"` | **PASS** |
| **TC-TX-02** | Atomic Decrement & Snapshot | Book 2 passengers on Wonder of the Seas (`capacityLeft` = 12) | `capacityLeft` updated to 10. Reference code generated (e.g. `CRZ-2026-X89K2P`). `pricingSnapshot` JSON persisted | **PASS** |
| **TC-TX-03** | Reference Lookup | Retrieve booking by reference code via API | Returns persisted JSON snapshot matching charged total | **PASS** |

---

## 3. Automated Test Execution Commands

To execute all unit and integration tests across the project:

```bash
cd backend
npm test
```
