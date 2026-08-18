/**
 * Pure Pricing Engine Service
 * 
 * Provides deterministic, pure calculation functions for:
 * 1. Base Cruise Fare by passenger age bands
 * 2. Group Discounts based on total passenger count
 * 3. Promotional Code validation and discount application
 * 4. Optional Services calculation (Insurance, Wi-Fi, Shore Excursion)
 * 5. Tax assessment and Grand Total rounding
 * 
 * Design Decisions & Intentional Gap Resolution:
 * - Tax Calculation Order: Tax (12%) is applied to (Net Cruise Fare after Group Discount & Promo) + Optional Services.
 * - Promo Minimum Spend Basis: Checked against Gross Cruise Fare (before group discount and promo) to assess baseline customer commitment.
 * - Stacking Order: Group discount is calculated on base fare first. Promo discount then applies to the remaining cruise fare.
 * - Rounding: Intermediate numbers retain floating precision; itemized outputs and final total are rounded to 2 decimal places.
 * - Promo Floor: Fixed dollar discounts are floored at the net cruise fare balance (discount cannot result in negative fare).
 */

export interface PassengerAgeInput {
  age: number;
}

export interface PassengerServiceSelection {
  insurance?: boolean;
  wifi?: boolean;
  shoreExcursion?: boolean;
}

export interface PassengerInput {
  age: number;
  services?: PassengerServiceSelection;
}

export interface AgeBandRule {
  minAge: number;
  maxAge: number;
  farePercentage: number;
}

export interface DiscountTierRule {
  minPassengers: number;
  maxPassengers: number;
  discountPercent: number;
}

export interface ServicePriceRule {
  serviceName: string;
  price: number;
  unit: string;
}

export interface PromoCodeData {
  code: string;
  type: 'PERCENTAGE' | 'FIXED' | string;
  value: number;
  validFrom: Date | string;
  validTo: Date | string;
  maxUses: number;
  maxUsesPerCustomer: number;
  minSpend?: number | null;
  currentUses: number;
}

export interface PricingInput {
  adultBaseFare: number;
  nights: number;
  passengers: PassengerInput[];
  promoCodeData?: PromoCodeData | null;
  customerRedemptionCount?: number;
  currentDate?: Date;
  // Optional custom configuration overrides (Requirement #10 - dynamic DB rules)
  ageBandRules?: AgeBandRule[];
  discountTierRules?: DiscountTierRule[];
  servicePriceRules?: ServicePriceRule[];
  taxRatePercent?: number;
}

export interface PassengerBreakdown {
  passengerIndex: number;
  age: number;
  ageBandLabel: string;
  farePercentage: number;
  baseFare: number;
  insuranceCost: number;
  wifiCost: number;
  shoreExcursionCost: number;
  servicesTotal: number;
}

export interface PromoValidationResult {
  isValid: boolean;
  promoCode: string | null;
  discountType: string | null;
  discountValue: number;
  appliedAmount: number;
  rejectionReason: string | null;
}

export interface ItemizedQuoteResult {
  passengerCount: number;
  adultCount: number;
  childCount: number;
  grossCruiseFare: number;
  groupDiscountPercent: number;
  groupDiscountAmount: number;
  cruiseFareAfterGroupDiscount: number;
  promoValidation: PromoValidationResult;
  netCruiseFare: number;
  optionalServicesTotal: {
    insuranceTotal: number;
    wifiTotal: number;
    shoreExcursionTotal: number;
    grandServicesTotal: number;
  };
  subtotalBeforeTax: number;
  taxRatePercent: number;
  taxAmount: number;
  grandTotal: number;
  passengerBreakdown: PassengerBreakdown[];
}

// Default dynamic fallback rules matching brief specifications
export const DEFAULT_AGE_BANDS: AgeBandRule[] = [
  { minAge: 0, maxAge: 4, farePercentage: 0.0 },     // 0-4 years: Free
  { minAge: 5, maxAge: 11, farePercentage: 50.0 },   // 5-11 years: 50% of adult fare
  { minAge: 12, maxAge: 17, farePercentage: 75.0 },  // 12-17 years: 75% of adult fare
  { minAge: 18, maxAge: 120, farePercentage: 100.0 },// 18+ years: Adult (100% of base fare)
];

export const DEFAULT_DISCOUNT_TIERS: DiscountTierRule[] = [
  { minPassengers: 1, maxPassengers: 2, discountPercent: 0.0 },  // 1-2 passengers: 0%
  { minPassengers: 3, maxPassengers: 4, discountPercent: 5.0 },  // 3-4 passengers: 5%
  { minPassengers: 5, maxPassengers: 6, discountPercent: 10.0 }, // 5-6 passengers: 10%
];

export const DEFAULT_SERVICE_PRICES: Record<string, number> = {
  INSURANCE: 80.0,      // $80 flat per passenger
  WIFI: 15.0,           // $15 per passenger per night
  SHORE_EXCURSION: 120.0// $120 flat per passenger
};

export const DEFAULT_TAX_RATE = 12.0; // 12% flat tax rate

/**
 * Helper utility for standard round to 2 decimal places.
 */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Step 1: Calculate Base Cruise Fare per passenger based on age band rules.
 * Enforces booking limits:
 * - At least 1 adult (18+) required
 * - Max 6 passengers allowed
 */
export function calculateFare(
  adultBaseFare: number,
  passengers: PassengerInput[],
  ageBandRules: AgeBandRule[] = DEFAULT_AGE_BANDS
): {
  grossCruiseFare: number;
  adultCount: number;
  childCount: number;
  passengerFares: { age: number; farePercentage: number; fare: number; label: string }[];
} {
  if (!passengers || passengers.length === 0) {
    throw new Error('Booking must contain at least 1 passenger.');
  }

  if (passengers.length > 6) {
    throw new Error('Booking exceeds maximum limit of 6 passengers.');
  }

  let adultCount = 0;
  let childCount = 0;
  let grossCruiseFare = 0;

  const passengerFares = passengers.map((p) => {
    if (p.age < 0) {
      throw new Error(`Invalid passenger age: ${p.age}`);
    }

    if (p.age >= 18) {
      adultCount++;
    } else {
      childCount++;
    }

    // Match age band rule
    const rule = ageBandRules.find((r) => p.age >= r.minAge && p.age <= r.maxAge) || {
      minAge: 18,
      maxAge: 120,
      farePercentage: 100.0,
    };

    const fare = (adultBaseFare * rule.farePercentage) / 100;
    grossCruiseFare += fare;

    let label = 'Adult (18+)';
    if (p.age <= 4) label = 'Child (0-4) [Free]';
    else if (p.age <= 11) label = 'Child (5-11) [50%]';
    else if (p.age <= 17) label = 'Child (12-17) [75%]';

    return {
      age: p.age,
      farePercentage: rule.farePercentage,
      fare,
      label,
    };
  });

  if (adultCount < 1) {
    throw new Error('At least 1 adult (age 18+) is required per booking.');
  }

  return {
    grossCruiseFare: round2(grossCruiseFare),
    adultCount,
    childCount,
    passengerFares,
  };
}

/**
 * Step 2: Apply Group Discount based on passenger volume.
 * Business Rule: Group discount applies ONLY to cruise fare, not optional services.
 */
export function applyGroupDiscount(
  grossCruiseFare: number,
  passengerCount: number,
  discountTiers: DiscountTierRule[] = DEFAULT_DISCOUNT_TIERS
): {
  groupDiscountPercent: number;
  groupDiscountAmount: number;
  discountedCruiseFare: number;
} {
  const tier = discountTiers.find(
    (t) => passengerCount >= t.minPassengers && passengerCount <= t.maxPassengers
  );

  const groupDiscountPercent = tier ? tier.discountPercent : 0.0;
  const groupDiscountAmount = round2((grossCruiseFare * groupDiscountPercent) / 100);
  const discountedCruiseFare = round2(grossCruiseFare - groupDiscountAmount);

  return {
    groupDiscountPercent,
    groupDiscountAmount,
    discountedCruiseFare,
  };
}

/**
 * Step 3: Validate and Apply Promotional Code.
 * 
 * Edge Case Validations:
 * 1. Code Existence: Invalid code.
 * 2. Expiration / Validity Window: Current date vs validFrom / validTo.
 * 3. Total Uses Exhaustion: currentUses >= maxUses.
 * 4. Per-Customer Limit: customerRedemptionCount >= maxUsesPerCustomer.
 * 5. Minimum Spend Qualification: grossCruiseFare >= minSpend (or 0 if null).
 * 
 * Stacking & Floor Rules:
 * - Promo is applied to cruise fare balance after group discount.
 * - Promo discount amount is capped so net cruise fare never goes below $0.00.
 */
export function validateAndApplyPromo(
  promo: PromoCodeData | null | undefined,
  grossCruiseFare: number,
  discountedCruiseFare: number,
  customerRedemptionCount = 0,
  currentDate: Date = new Date()
): PromoValidationResult {
  if (!promo) {
    return {
      isValid: false,
      promoCode: null,
      discountType: null,
      discountValue: 0,
      appliedAmount: 0,
      rejectionReason: null, // No code entered by user
    };
  }

  const codeUpper = promo.code.trim().toUpperCase();

  // Date boundary check
  const now = currentDate.getTime();
  const validFrom = new Date(promo.validFrom).getTime();
  const validTo = new Date(promo.validTo).getTime();

  if (now < validFrom) {
    return {
      isValid: false,
      promoCode: codeUpper,
      discountType: promo.type,
      discountValue: promo.value,
      appliedAmount: 0,
      rejectionReason: `Promotional code ${codeUpper} is not yet active. Valid from ${new Date(
        promo.validFrom
      ).toISOString().split('T')[0]}.`,
    };
  }

  if (now > validTo) {
    return {
      isValid: false,
      promoCode: codeUpper,
      discountType: promo.type,
      discountValue: promo.value,
      appliedAmount: 0,
      rejectionReason: `Promotional code ${codeUpper} expired on ${new Date(
        promo.validTo
      ).toISOString().split('T')[0]}.`,
    };
  }

  // Max total uses check
  if (promo.currentUses >= promo.maxUses) {
    return {
      isValid: false,
      promoCode: codeUpper,
      discountType: promo.type,
      discountValue: promo.value,
      appliedAmount: 0,
      rejectionReason: `Promotional code ${codeUpper} has reached its maximum total usage limit (${promo.maxUses}).`,
    };
  }

  // Max per-customer limit check
  if (customerRedemptionCount >= promo.maxUsesPerCustomer) {
    return {
      isValid: false,
      promoCode: codeUpper,
      discountType: promo.type,
      discountValue: promo.value,
      appliedAmount: 0,
      rejectionReason: `You have reached the maximum allowed redemptions (${promo.maxUsesPerCustomer}) for code ${codeUpper}.`,
    };
  }

  // Minimum spend threshold check (evaluated on gross cruise fare)
  if (promo.minSpend !== null && promo.minSpend !== undefined && grossCruiseFare < promo.minSpend) {
    return {
      isValid: false,
      promoCode: codeUpper,
      discountType: promo.type,
      discountValue: promo.value,
      appliedAmount: 0,
      rejectionReason: `Promotional code ${codeUpper} requires a minimum cruise fare spend of $${promo.minSpend.toFixed(
        2
      )}. Current fare: $${grossCruiseFare.toFixed(2)}.`,
    };
  }

  // Calculate discount amount
  let rawDiscount = 0;
  if (promo.type.toUpperCase() === 'PERCENTAGE') {
    rawDiscount = (discountedCruiseFare * promo.value) / 100;
  } else if (promo.type.toUpperCase() === 'FIXED') {
    rawDiscount = promo.value;
  }

  // Floor at discounted cruise fare balance (cannot create negative total)
  const appliedAmount = round2(Math.min(rawDiscount, discountedCruiseFare));

  return {
    isValid: true,
    promoCode: codeUpper,
    discountType: promo.type,
    discountValue: promo.value,
    appliedAmount,
    rejectionReason: null,
  };
}

/**
 * Step 4: Calculate Optional Services Costs.
 * - Insurance: $80 flat per passenger
 * - Wi-Fi: $15 per passenger per night
 * - Shore Excursion: $120 flat per passenger
 */
export function calculateOptionalServices(
  nights: number,
  passengers: PassengerInput[],
  servicePrices: Record<string, number> = DEFAULT_SERVICE_PRICES
): {
  insuranceTotal: number;
  wifiTotal: number;
  shoreExcursionTotal: number;
  grandServicesTotal: number;
  passengerServiceBreakdown: {
    insuranceCost: number;
    wifiCost: number;
    shoreExcursionCost: number;
    total: number;
  }[];
} {
  const insuranceRate = servicePrices.INSURANCE ?? 80.0;
  const wifiRatePerNight = servicePrices.WIFI ?? 15.0;
  const excursionRate = servicePrices.SHORE_EXCURSION ?? 120.0;

  let insuranceTotal = 0;
  let wifiTotal = 0;
  let shoreExcursionTotal = 0;

  const passengerServiceBreakdown = passengers.map((p) => {
    const services = p.services || {};
    const insuranceCost = services.insurance ? insuranceRate : 0.0;
    const wifiCost = services.wifi ? wifiRatePerNight * nights : 0.0;
    const shoreExcursionCost = services.shoreExcursion ? excursionRate : 0.0;

    insuranceTotal += insuranceCost;
    wifiTotal += wifiCost;
    shoreExcursionTotal += shoreExcursionCost;

    const total = insuranceCost + wifiCost + shoreExcursionCost;

    return {
      insuranceCost: round2(insuranceCost),
      wifiCost: round2(wifiCost),
      shoreExcursionCost: round2(shoreExcursionCost),
      total: round2(total),
    };
  });

  const grandServicesTotal = round2(insuranceTotal + wifiTotal + shoreExcursionTotal);

  return {
    insuranceTotal: round2(insuranceTotal),
    wifiTotal: round2(wifiTotal),
    shoreExcursionTotal: round2(shoreExcursionTotal),
    grandServicesTotal,
    passengerServiceBreakdown,
  };
}

/**
 * Step 5: Tax Assessment.
 * Tax (12%) applies to net cruise fare + optional services.
 */
export function applyTax(
  taxableSubtotal: number,
  taxRatePercent = DEFAULT_TAX_RATE
): { taxRatePercent: number; taxAmount: number; grandTotal: number } {
  const taxAmount = round2((taxableSubtotal * taxRatePercent) / 100);
  const grandTotal = round2(taxableSubtotal + taxAmount);

  return {
    taxRatePercent,
    taxAmount,
    grandTotal,
  };
}

/**
 * Master Pricing Composition Function: priceBooking()
 * Pure function composing all 5 calculation steps.
 */
export function priceBooking(input: PricingInput): ItemizedQuoteResult {
  const {
    adultBaseFare,
    nights,
    passengers,
    promoCodeData,
    customerRedemptionCount = 0,
    currentDate = new Date(),
    ageBandRules = DEFAULT_AGE_BANDS,
    discountTierRules = DEFAULT_DISCOUNT_TIERS,
    servicePriceRules,
    taxRatePercent = DEFAULT_TAX_RATE,
  } = input;

  // Build service pricing dictionary if provided
  let servicePrices = DEFAULT_SERVICE_PRICES;
  if (servicePriceRules && servicePriceRules.length > 0) {
    servicePrices = {};
    servicePriceRules.forEach((r) => {
      servicePrices[r.serviceName] = r.price;
    });
  }

  // 1. Calculate base fares
  const fareResult = calculateFare(adultBaseFare, passengers, ageBandRules);

  // 2. Apply volume group discount
  const groupDiscountResult = applyGroupDiscount(
    fareResult.grossCruiseFare,
    passengers.length,
    discountTierRules
  );

  // 3. Validate and apply promo code
  const promoValidation = validateAndApplyPromo(
    promoCodeData,
    fareResult.grossCruiseFare,
    groupDiscountResult.discountedCruiseFare,
    customerRedemptionCount,
    currentDate
  );

  const netCruiseFare = round2(groupDiscountResult.discountedCruiseFare - promoValidation.appliedAmount);

  // 4. Calculate optional add-ons
  const servicesResult = calculateOptionalServices(nights, passengers, servicePrices);

  // 5. Compute taxable subtotal and tax
  const subtotalBeforeTax = round2(netCruiseFare + servicesResult.grandServicesTotal);
  const taxResult = applyTax(subtotalBeforeTax, taxRatePercent);

  // Build detailed passenger breakdown
  const passengerBreakdown: PassengerBreakdown[] = passengers.map((p, idx) => {
    const pf = fareResult.passengerFares[idx];
    const ps = servicesResult.passengerServiceBreakdown[idx];

    return {
      passengerIndex: idx + 1,
      age: p.age,
      ageBandLabel: pf.label,
      farePercentage: pf.farePercentage,
      baseFare: round2(pf.fare),
      insuranceCost: ps.insuranceCost,
      wifiCost: ps.wifiCost,
      shoreExcursionCost: ps.shoreExcursionCost,
      servicesTotal: ps.total,
    };
  });

  return {
    passengerCount: passengers.length,
    adultCount: fareResult.adultCount,
    childCount: fareResult.childCount,
    grossCruiseFare: fareResult.grossCruiseFare,
    groupDiscountPercent: groupDiscountResult.groupDiscountPercent,
    groupDiscountAmount: groupDiscountResult.groupDiscountAmount,
    cruiseFareAfterGroupDiscount: groupDiscountResult.discountedCruiseFare,
    promoValidation,
    netCruiseFare,
    optionalServicesTotal: {
      insuranceTotal: servicesResult.insuranceTotal,
      wifiTotal: servicesResult.wifiTotal,
      shoreExcursionTotal: servicesResult.shoreExcursionTotal,
      grandServicesTotal: servicesResult.grandServicesTotal,
    },
    subtotalBeforeTax,
    taxRatePercent: taxResult.taxRatePercent,
    taxAmount: taxResult.taxAmount,
    grandTotal: taxResult.grandTotal,
    passengerBreakdown,
  };
}
