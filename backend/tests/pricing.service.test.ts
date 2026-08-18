import {
  calculateFare,
  applyGroupDiscount,
  validateAndApplyPromo,
  calculateOptionalServices,
  applyTax,
  priceBooking,
  PromoCodeData,
} from '../src/services/pricing.service';

describe('Pure Pricing Engine Service', () => {
  const adultBaseFare = 1200.0;
  const nights = 7;
  const testDate = new Date('2026-07-15T12:00:00Z'); // Fixed test date in mid-2026

  describe('1. Passenger Base Fare & Age-Band Boundaries', () => {
    test('Boundary 4 vs 5: Age 4 is free (0%), Age 5 is 50% fare', () => {
      const passengers = [{ age: 18 }, { age: 4 }, { age: 5 }];
      const result = calculateFare(adultBaseFare, passengers);

      expect(result.adultCount).toBe(1);
      expect(result.childCount).toBe(2);
      expect(result.passengerFares[0].fare).toBe(1200.0); // Adult 100%
      expect(result.passengerFares[1].fare).toBe(0.0);    // Child 0-4 (0%)
      expect(result.passengerFares[2].fare).toBe(600.0);  // Child 5-11 (50%)
      expect(result.grossCruiseFare).toBe(1800.0);
    });

    test('Boundary 11 vs 12: Age 11 is 50% fare, Age 12 is 75% fare', () => {
      const passengers = [{ age: 18 }, { age: 11 }, { age: 12 }];
      const result = calculateFare(adultBaseFare, passengers);

      expect(result.passengerFares[1].fare).toBe(600.0); // 50% of 1200
      expect(result.passengerFares[2].fare).toBe(900.0); // 75% of 1200
      expect(result.grossCruiseFare).toBe(2700.0);
    });

    test('Boundary 17 vs 18: Age 17 is 75% child, Age 18 is 100% adult', () => {
      const passengers = [{ age: 17 }, { age: 18 }];
      const result = calculateFare(adultBaseFare, passengers);

      expect(result.adultCount).toBe(1);
      expect(result.childCount).toBe(1);
      expect(result.passengerFares[0].fare).toBe(900.0);  // Age 17 (75%)
      expect(result.passengerFares[1].fare).toBe(1200.0); // Age 18 (100%)
      expect(result.grossCruiseFare).toBe(2100.0);
    });

    test('Rejects booking with zero adults (only children)', () => {
      const passengers = [{ age: 10 }, { age: 15 }];
      expect(() => calculateFare(adultBaseFare, passengers)).toThrow(
        'At least 1 adult (age 18+) is required per booking.'
      );
    });

    test('Rejects booking exceeding max 6 passengers', () => {
      const passengers = [
        { age: 30 }, { age: 28 }, { age: 10 },
        { age: 8 }, { age: 5 }, { age: 3 }, { age: 1 }
      ];
      expect(() => calculateFare(adultBaseFare, passengers)).toThrow(
        'Booking exceeds maximum limit of 6 passengers.'
      );
    });
  });

  describe('2. Group Discount Tiers', () => {
    test('1 to 2 passengers get 0% group discount', () => {
      const grossFare = 2400.0;
      const res1 = applyGroupDiscount(grossFare, 1);
      expect(res1.groupDiscountPercent).toBe(0.0);
      expect(res1.groupDiscountAmount).toBe(0.0);
      expect(res1.discountedCruiseFare).toBe(2400.0);

      const res2 = applyGroupDiscount(grossFare, 2);
      expect(res2.groupDiscountPercent).toBe(0.0);
      expect(res2.groupDiscountAmount).toBe(0.0);
      expect(res2.discountedCruiseFare).toBe(2400.0);
    });

    test('3 to 4 passengers get 5% group discount', () => {
      const grossFare = 3600.0;
      const res3 = applyGroupDiscount(grossFare, 3);
      expect(res3.groupDiscountPercent).toBe(5.0);
      expect(res3.groupDiscountAmount).toBe(180.0); // 5% of 3600
      expect(res3.discountedCruiseFare).toBe(3420.0);

      const res4 = applyGroupDiscount(grossFare, 4);
      expect(res4.groupDiscountPercent).toBe(5.0);
    });

    test('5 to 6 passengers get 10% group discount', () => {
      const grossFare = 6000.0;
      const res5 = applyGroupDiscount(grossFare, 5);
      expect(res5.groupDiscountPercent).toBe(10.0);
      expect(res5.groupDiscountAmount).toBe(600.0); // 10% of 6000
      expect(res5.discountedCruiseFare).toBe(5400.0);

      const res6 = applyGroupDiscount(grossFare, 6);
      expect(res6.groupDiscountPercent).toBe(10.0);
    });
  });

  describe('3. Promotional Code Validation & Rejections', () => {
    const validSummerPromo: PromoCodeData = {
      code: 'SUMMER10',
      type: 'PERCENTAGE',
      value: 10.0,
      validFrom: '2026-06-01T00:00:00Z',
      validTo: '2026-08-31T23:59:59Z',
      maxUses: 100,
      maxUsesPerCustomer: 1,
      minSpend: 1000.0,
      currentUses: 5,
    };

    test('Rejects expired promo code (WINTER5)', () => {
      const expiredPromo: PromoCodeData = {
        code: 'WINTER5',
        type: 'PERCENTAGE',
        value: 5.0,
        validFrom: '2025-01-01T00:00:00Z',
        validTo: '2025-03-31T23:59:59Z',
        maxUses: 1000,
        maxUsesPerCustomer: 5,
        minSpend: null,
        currentUses: 10,
      };

      const result = validateAndApplyPromo(expiredPromo, 1500, 1500, 0, testDate);
      expect(result.isValid).toBe(false);
      expect(result.appliedAmount).toBe(0);
      expect(result.rejectionReason).toContain('expired');
    });

    test('Rejects promo code not yet active', () => {
      const futurePromo: PromoCodeData = {
        ...validSummerPromo,
        validFrom: '2026-09-01T00:00:00Z',
        validTo: '2026-10-31T23:59:59Z',
      };

      const result = validateAndApplyPromo(futurePromo, 1500, 1500, 0, testDate);
      expect(result.isValid).toBe(false);
      expect(result.rejectionReason).toContain('not yet active');
    });

    test('Rejects promo code when max total uses is reached', () => {
      const exhaustedPromo: PromoCodeData = {
        ...validSummerPromo,
        maxUses: 10,
        currentUses: 10,
      };

      const result = validateAndApplyPromo(exhaustedPromo, 1500, 1500, 0, testDate);
      expect(result.isValid).toBe(false);
      expect(result.rejectionReason).toContain('maximum total usage limit');
    });

    test('Rejects promo code when per-customer redemption limit is exceeded', () => {
      const result = validateAndApplyPromo(validSummerPromo, 1500, 1500, 1, testDate); // customer already used 1 time
      expect(result.isValid).toBe(false);
      expect(result.rejectionReason).toContain('maximum allowed redemptions');
    });

    test('Rejects promo code when gross fare is below minimum spend threshold', () => {
      const result = validateAndApplyPromo(validSummerPromo, 800, 800, 0, testDate); // spend 800 < minSpend 1000
      expect(result.isValid).toBe(false);
      expect(result.rejectionReason).toContain('minimum cruise fare spend of $1000.00');
    });

    test('Applies valid percentage promo code (SUMMER10 10%) off discounted cruise fare', () => {
      const grossFare = 1200.0;
      const discountedFare = 1200.0;
      const result = validateAndApplyPromo(validSummerPromo, grossFare, discountedFare, 0, testDate);

      expect(result.isValid).toBe(true);
      expect(result.appliedAmount).toBe(120.0); // 10% of 1200
      expect(result.rejectionReason).toBeNull();
    });

    test('Applies valid fixed promo code (FIRST150 $150 off)', () => {
      const fixedPromo: PromoCodeData = {
        code: 'FIRST150',
        type: 'FIXED',
        value: 150.0,
        validFrom: '2026-01-01T00:00:00Z',
        validTo: '2026-12-31T23:59:59Z',
        maxUses: 500,
        maxUsesPerCustomer: 1,
        minSpend: 2000.0,
        currentUses: 0,
      };

      const grossFare = 2400.0;
      const discountedFare = 2280.0; // after 5% group discount
      const result = validateAndApplyPromo(fixedPromo, grossFare, discountedFare, 0, testDate);

      expect(result.isValid).toBe(true);
      expect(result.appliedAmount).toBe(150.0);
    });

    test('Floors fixed promo discount at discounted fare balance (no negative fare)', () => {
      const largeFixedPromo: PromoCodeData = {
        code: 'MEGA500',
        type: 'FIXED',
        value: 500.0,
        validFrom: '2026-01-01T00:00:00Z',
        validTo: '2026-12-31T23:59:59Z',
        maxUses: 100,
        maxUsesPerCustomer: 1,
        minSpend: null,
        currentUses: 0,
      };

      const result = validateAndApplyPromo(largeFixedPromo, 300.0, 300.0, 0, testDate);
      expect(result.isValid).toBe(true);
      expect(result.appliedAmount).toBe(300.0); // Floored at 300 instead of 500
    });
  });

  describe('4. Optional Services Math', () => {
    test('Calculates Insurance ($80), Wi-Fi ($15 * nights), Excursion ($120)', () => {
      const passengers = [
        { age: 30, services: { insurance: true, wifi: true, shoreExcursion: true } },
        { age: 25, services: { insurance: false, wifi: true, shoreExcursion: false } },
      ];

      const result = calculateOptionalServices(7, passengers);

      expect(result.insuranceTotal).toBe(80.0);          // 1 passenger
      expect(result.wifiTotal).toBe(210.0);              // 2 passengers * 15 * 7 = 210
      expect(result.shoreExcursionTotal).toBe(120.0);    // 1 passenger
      expect(result.grandServicesTotal).toBe(410.0);
    });
  });

  describe('5. Master Composed Function: priceBooking()', () => {
    test('Produces exact itemized breakdown for 3 passengers with promo and services', () => {
      const input = {
        adultBaseFare: 1200.0,
        nights: 7,
        passengers: [
          { age: 35, services: { insurance: true, wifi: true } },
          { age: 10, services: { shoreExcursion: true } },
          { age: 3, services: {} },
        ],
        promoCodeData: {
          code: 'SUMMER10',
          type: 'PERCENTAGE',
          value: 10.0,
          validFrom: '2026-06-01T00:00:00Z',
          validTo: '2026-08-31T23:59:59Z',
          maxUses: 100,
          maxUsesPerCustomer: 1,
          minSpend: 1000.0,
          currentUses: 0,
        },
        customerRedemptionCount: 0,
        currentDate: testDate,
      };

      const quote = priceBooking(input);

      // Gross Fare: Adult 1200 + Child(10) 600 + Child(3) 0 = 1800.00
      expect(quote.grossCruiseFare).toBe(1800.0);
      expect(quote.passengerCount).toBe(3);

      // Group Discount (3 passengers -> 5%): 5% of 1800 = 90.00
      expect(quote.groupDiscountPercent).toBe(5.0);
      expect(quote.groupDiscountAmount).toBe(90.0);
      expect(quote.cruiseFareAfterGroupDiscount).toBe(1710.0);

      // Promo SUMMER10 (10%): minSpend 1000 met by gross 1800. 10% of 1710 = 171.00
      expect(quote.promoValidation.isValid).toBe(true);
      expect(quote.promoValidation.appliedAmount).toBe(171.0);
      expect(quote.netCruiseFare).toBe(1539.0); // 1710 - 171 = 1539

      // Services: Insurance(80) + Wi-Fi(15*7=105) + Excursion(120) = 305.00
      expect(quote.optionalServicesTotal.insuranceTotal).toBe(80.0);
      expect(quote.optionalServicesTotal.wifiTotal).toBe(105.0);
      expect(quote.optionalServicesTotal.shoreExcursionTotal).toBe(120.0);
      expect(quote.optionalServicesTotal.grandServicesTotal).toBe(305.0);

      // Subtotal before tax: 1539 + 305 = 1844.00
      expect(quote.subtotalBeforeTax).toBe(1844.0);

      // Tax (12%): 12% of 1844 = 221.28
      expect(quote.taxRatePercent).toBe(12.0);
      expect(quote.taxAmount).toBe(221.28);

      // Grand Total: 1844 + 221.28 = 2065.28
      expect(quote.grandTotal).toBe(2065.28);
    });
  });
});
