import { PrismaClient } from '@prisma/client';
import {
  priceBooking,
  ItemizedQuoteResult,
  PassengerInput,
  AgeBandRule,
  DiscountTierRule,
  ServicePriceRule,
} from './pricing.service';
import { promoService } from './promo.service';
import { generateBookingReference } from '../utils/referenceGenerator';
import { BookingValidator } from '../validators/booking.validator';

const prisma = new PrismaClient();

export interface CustomerInput {
  fullName: string;
  email: string;
}

export interface CreateBookingRequest {
  cruiseId: string;
  customer: CustomerInput;
  passengers: PassengerInput[];
  promoCode?: string;
}

export interface GetQuoteRequest {
  cruiseId: string;
  passengers: PassengerInput[];
  promoCode?: string;
  customerEmail?: string;
}

export class BookingService {
  /**
   * Fetches active configuration rules from database tables (Requirement #10).
   * Ensures business rules can be updated in DB without requiring code redeployment.
   */
  private async getDynamicConfigRules() {
    const ageBands = await prisma.ageBandConfig.findMany();
    const discountTiers = await prisma.discountTierConfig.findMany();
    const servicePrices = await prisma.servicePricingConfig.findMany();
    const taxConfig = await prisma.taxConfig.findFirst();

    return {
      ageBandRules: ageBands.map((a) => ({
        minAge: a.minAge,
        maxAge: a.maxAge,
        farePercentage: a.farePercentage,
      })),
      discountTierRules: discountTiers.map((d) => ({
        minPassengers: d.minPassengers,
        maxPassengers: d.maxPassengers,
        discountPercent: d.discountPercent,
      })),
      servicePriceRules: servicePrices.map((s) => ({
        serviceName: s.serviceName,
        price: s.price,
        unit: s.unit,
      })),
      taxRatePercent: taxConfig ? taxConfig.taxRate : 12.0,
    };
  }

  /**
   * Generates a side-effect-free itemized quote for a proposed booking.
   */
  async calculateQuote(request: GetQuoteRequest): Promise<{
    cruise: {
      id: string;
      cruiseLine: string;
      ship: string;
      destination: string;
      nights: number;
      adultFare: number;
      capacityLeft: number;
    };
    quote: ItemizedQuoteResult;
  }> {
    const { cruiseId, passengers, promoCode, customerEmail } = request;

    // Validate passenger age criteria and limits
    const validation = BookingValidator.validatePassengers(passengers);
    if (!validation.isValid) {
      throw new Error(validation.error!);
    }

    const cruise = await prisma.cruise.findUnique({
      where: { id: cruiseId },
    });

    if (!cruise) {
      throw new Error(`Cruise with ID ${cruiseId} not found.`);
    }

    // Check capacity early for quote feedback
    if (cruise.capacityLeft < passengers.length) {
      throw new Error(
        `Cruise capacity exceeded. Requested passengers: ${passengers.length}, Available capacity: ${cruise.capacityLeft}.`
      );
    }

    let customerId: string | null = null;
    if (customerEmail) {
      const existingCustomer = await prisma.customer.findUnique({
        where: { email: customerEmail.trim().toLowerCase() },
      });
      if (existingCustomer) {
        customerId = existingCustomer.id;
      }
    }

    // Load DB dynamic config rules
    const configRules = await this.getDynamicConfigRules();

    // Validate promo code against DB if provided
    let promoCodeData = null;
    let customerRedemptions = 0;

    if (promoCode) {
      const promoResult = await promoService.validatePromoForBooking(
        promoCode,
        customerId,
        0, // placeholder gross fare (evaluated in pricing engine)
        0
      );
      promoCodeData = promoResult.promoData;
      if (customerId && promoResult.dbPromoId) {
        customerRedemptions = await promoService.getCustomerRedemptionCount(
          customerId,
          promoResult.dbPromoId
        );
      }
    }

    // Compute pricing quote using pure pricing engine
    const quote = priceBooking({
      adultBaseFare: cruise.adultFare,
      nights: cruise.nights,
      passengers,
      promoCodeData,
      customerRedemptionCount: customerRedemptions,
      currentDate: new Date(),
      ageBandRules: configRules.ageBandRules,
      discountTierRules: configRules.discountTierRules,
      servicePriceRules: configRules.servicePriceRules,
      taxRatePercent: configRules.taxRatePercent,
    });

    return {
      cruise: {
        id: cruise.id,
        cruiseLine: cruise.cruiseLine,
        ship: cruise.ship,
        destination: cruise.destination,
        nights: cruise.nights,
        adultFare: cruise.adultFare,
        capacityLeft: cruise.capacityLeft,
      },
      quote,
    };
  }

  /**
   * Confirms a booking atomically inside a database transaction.
   * 
   * Race-Condition & Concurrency Safety:
   * - Capacity decrement and promo redemption increment occur inside `prisma.$transaction`.
   * - Under concurrent requests, SQLite's serialized transaction mode prevents overbooking
   *   and promo code over-redemptions.
   * 
   * Immutable Snapshot Storage (Req #8 & #10):
   * - Full itemized quote details are persisted as a JSON string on the `Booking` record
   *   so historic charged amounts remain 100% reconstructable even if future fares change.
   */
  async confirmBooking(request: CreateBookingRequest) {
    const { cruiseId, customer, passengers, promoCode } = request;

    // Validate passenger age criteria and limits
    const validation = BookingValidator.validatePassengers(passengers);
    if (!validation.isValid) {
      throw new Error(validation.error!);
    }

    const emailNormalized = customer.email.trim().toLowerCase();

    return await prisma.$transaction(async (tx) => {
      // 1. Fetch or create Customer record
      let dbCustomer = await tx.customer.findUnique({
        where: { email: emailNormalized },
      });

      if (!dbCustomer) {
        dbCustomer = await tx.customer.create({
          data: {
            fullName: customer.fullName.trim(),
            email: emailNormalized,
          },
        });
      }

      // 2. Fetch Cruise record and check remaining capacity
      const cruise = await tx.cruise.findUnique({
        where: { id: cruiseId },
      });

      if (!cruise) {
        throw new Error(`Cruise with ID ${cruiseId} not found.`);
      }

      if (cruise.capacityLeft < passengers.length) {
        throw new Error(
          `Booking failed: Cruise capacity exceeded. Requested: ${passengers.length}, Available: ${cruise.capacityLeft}.`
        );
      }

      // 3. Load dynamic configuration rules
      const ageBands = await tx.ageBandConfig.findMany();
      const discountTiers = await tx.discountTierConfig.findMany();
      const servicePrices = await tx.servicePricingConfig.findMany();
      const taxConfig = await tx.taxConfig.findFirst();

      const configRules = {
        ageBandRules: ageBands.map((a) => ({
          minAge: a.minAge,
          maxAge: a.maxAge,
          farePercentage: a.farePercentage,
        })),
        discountTierRules: discountTiers.map((d) => ({
          minPassengers: d.minPassengers,
          maxPassengers: d.maxPassengers,
          discountPercent: d.discountPercent,
        })),
        servicePriceRules: servicePrices.map((s) => ({
          serviceName: s.serviceName,
          price: s.price,
          unit: s.unit,
        })),
        taxRatePercent: taxConfig ? taxConfig.taxRate : 12.0,
      };

      // 4. Promo code validation & atomic redemption check
      let promoDbRecord = null;
      let promoCodeData = null;
      let customerRedemptions = 0;

      if (promoCode && promoCode.trim().length > 0) {
        const codeUpper = promoCode.trim().toUpperCase();
        promoDbRecord = await tx.promoCode.findUnique({
          where: { code: codeUpper },
        });

        if (!promoDbRecord) {
          throw new Error(`Invalid promotional code: ${codeUpper}`);
        }

        customerRedemptions = await tx.promoRedemption.count({
          where: {
            customerId: dbCustomer.id,
            promoCodeId: promoDbRecord.id,
          },
        });

        promoCodeData = {
          code: promoDbRecord.code,
          type: promoDbRecord.type,
          value: promoDbRecord.value,
          validFrom: promoDbRecord.validFrom,
          validTo: promoDbRecord.validTo,
          maxUses: promoDbRecord.maxUses,
          maxUsesPerCustomer: promoDbRecord.maxUsesPerCustomer,
          minSpend: promoDbRecord.minSpend,
          currentUses: promoDbRecord.currentUses,
        };
      }

      // 5. Calculate itemized quote using exact same pricing engine code path (Req #9)
      const quote = priceBooking({
        adultBaseFare: cruise.adultFare,
        nights: cruise.nights,
        passengers,
        promoCodeData,
        customerRedemptionCount: customerRedemptions,
        currentDate: new Date(),
        ageBandRules: configRules.ageBandRules,
        discountTierRules: configRules.discountTierRules,
        servicePriceRules: configRules.servicePriceRules,
        taxRatePercent: configRules.taxRatePercent,
      });

      // Verify promo validation success if user submitted a code
      if (promoCode && (!quote.promoValidation.isValid || quote.promoValidation.rejectionReason)) {
        throw new Error(`Promo code error: ${quote.promoValidation.rejectionReason}`);
      }

      // 6. Transactional Capacity Decrement
      await tx.cruise.update({
        where: { id: cruise.id },
        data: {
          capacityLeft: {
            decrement: passengers.length,
          },
        },
      });

      // 7. Transactional Promo Usage Increment
      if (promoDbRecord && quote.promoValidation.isValid) {
        await tx.promoCode.update({
          where: { id: promoDbRecord.id },
          data: {
            currentUses: {
              increment: 1,
            },
          },
        });
      }

      // 8. Generate Unique Customer Reference Code (Req #7)
      const bookingReference = generateBookingReference();

      // 9. Persist Immutable Booking Record with Pricing Snapshot (Req #8 & #10)
      const snapshotObject = {
        bookingReference,
        cruise: {
          cruiseLine: cruise.cruiseLine,
          ship: cruise.ship,
          destination: cruise.destination,
          nights: cruise.nights,
          adultFareAtBooking: cruise.adultFare,
        },
        customer: {
          fullName: dbCustomer.fullName,
          email: dbCustomer.email,
        },
        itemizedQuote: quote,
        timestamp: new Date().toISOString(),
      };

      const booking = await tx.booking.create({
        data: {
          bookingReference,
          cruiseId: cruise.id,
          customerId: dbCustomer.id,
          passengerCount: passengers.length,
          adultCount: quote.adultCount,
          childCount: quote.childCount,
          baseFareTotal: quote.grossCruiseFare,
          groupDiscountPercent: quote.groupDiscountPercent,
          groupDiscountAmount: quote.groupDiscountAmount,
          promoCodeApplied: quote.promoValidation.promoCode,
          promoDiscountAmount: quote.promoValidation.appliedAmount,
          optionalServicesTotal: quote.optionalServicesTotal.grandServicesTotal,
          taxRate: quote.taxRatePercent,
          taxAmount: quote.taxAmount,
          grandTotal: quote.grandTotal,
          pricingSnapshot: JSON.stringify(snapshotObject),
        },
      });

      // 10. Create Passenger rows linked to booking
      for (let idx = 0; idx < passengers.length; idx++) {
        const p = passengers[idx];
        const pb = quote.passengerBreakdown[idx];

        await tx.bookingPassenger.create({
          data: {
            bookingId: booking.id,
            age: p.age,
            fareApplied: pb ? pb.baseFare : cruise.adultFare,
            insurance: !!p.services?.insurance,
            wifi: !!p.services?.wifi,
            shoreExcursion: !!p.services?.shoreExcursion,
          },
        });
      }

      // 11. Create PromoRedemption record if promo was applied
      if (promoDbRecord && quote.promoValidation.isValid) {
        await tx.promoRedemption.create({
          data: {
            promoCodeId: promoDbRecord.id,
            customerId: dbCustomer.id,
            bookingId: booking.id,
          },
        });
      }

      return {
        bookingReference: booking.bookingReference,
        grandTotal: booking.grandTotal,
        cruise: {
          cruiseLine: cruise.cruiseLine,
          ship: cruise.ship,
          destination: cruise.destination,
          nights: cruise.nights,
        },
        customer: {
          fullName: dbCustomer.fullName,
          email: dbCustomer.email,
        },
        breakdown: quote,
        pricingSnapshot: snapshotObject,
      };
    });
  }

  /**
   * Retrieves an existing booking by its unique customer reference code.
   */
  async getBookingByReference(referenceCode: string) {
    if (!referenceCode) {
      throw new Error('Booking reference code is required.');
    }

    const booking = await prisma.booking.findUnique({
      where: { bookingReference: referenceCode.trim().toUpperCase() },
      include: {
        cruise: true,
        customer: true,
        passengers: true,
        promoRedemption: {
          include: {
            promoCode: true,
          },
        },
      },
    });

    if (!booking) {
      throw new Error(`Booking reference ${referenceCode} not found.`);
    }

    const snapshot = JSON.parse(booking.pricingSnapshot);

    return {
      id: booking.id,
      bookingReference: booking.bookingReference,
      createdAt: booking.createdAt,
      cruise: booking.cruise,
      customer: booking.customer,
      passengers: booking.passengers,
      summary: {
        baseFareTotal: booking.baseFareTotal,
        groupDiscountPercent: booking.groupDiscountPercent,
        groupDiscountAmount: booking.groupDiscountAmount,
        promoCodeApplied: booking.promoCodeApplied,
        promoDiscountAmount: booking.promoDiscountAmount,
        optionalServicesTotal: booking.optionalServicesTotal,
        taxRate: booking.taxRate,
        taxAmount: booking.taxAmount,
        grandTotal: booking.grandTotal,
      },
      pricingSnapshot: snapshot,
    };
  }
}

export const bookingService = new BookingService();
