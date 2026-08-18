import { PrismaClient } from '@prisma/client';
import {
  validateAndApplyPromo,
  PromoCodeData,
  PromoValidationResult,
} from './pricing.service';

const prisma = new PrismaClient();

export class PromoService {
  /**
   * Fetches a promotional code from the database by its uppercase string.
   */
  async getPromoByCode(code: string): Promise<PromoCodeData | null> {
    if (!code) return null;
    const dbPromo = await prisma.promoCode.findUnique({
      where: { code: code.trim().toUpperCase() },
    });

    if (!dbPromo) return null;

    return {
      code: dbPromo.code,
      type: dbPromo.type,
      value: dbPromo.value,
      validFrom: dbPromo.validFrom,
      validTo: dbPromo.validTo,
      maxUses: dbPromo.maxUses,
      maxUsesPerCustomer: dbPromo.maxUsesPerCustomer,
      minSpend: dbPromo.minSpend,
      currentUses: dbPromo.currentUses,
    };
  }

  /**
   * Counts how many times a specific customer has redeemed a promo code.
   */
  async getCustomerRedemptionCount(customerId: string, promoCodeId: string): Promise<number> {
    if (!customerId || !promoCodeId) return 0;
    return await prisma.promoRedemption.count({
      where: {
        customerId,
        promoCodeId,
      },
    });
  }

  /**
   * Validates a promotional code against live database records.
   */
  async validatePromoForBooking(
    code: string | undefined | null,
    customerId: string | undefined | null,
    grossFare: number,
    discountedFare: number,
    currentDate = new Date()
  ): Promise<{ promoData: PromoCodeData | null; dbPromoId: string | null; validation: PromoValidationResult }> {
    if (!code) {
      return {
        promoData: null,
        dbPromoId: null,
        validation: validateAndApplyPromo(null, grossFare, discountedFare, 0, currentDate),
      };
    }

    const codeUpper = code.trim().toUpperCase();
    const dbPromo = await prisma.promoCode.findUnique({
      where: { code: codeUpper },
    });

    if (!dbPromo) {
      return {
        promoData: null,
        dbPromoId: null,
        validation: {
          isValid: false,
          promoCode: codeUpper,
          discountType: null,
          discountValue: 0,
          appliedAmount: 0,
          rejectionReason: `Promotional code ${codeUpper} does not exist.`,
        },
      };
    }

    let customerRedemptions = 0;
    if (customerId) {
      customerRedemptions = await this.getCustomerRedemptionCount(customerId, dbPromo.id);
    }

    const promoData: PromoCodeData = {
      code: dbPromo.code,
      type: dbPromo.type,
      value: dbPromo.value,
      validFrom: dbPromo.validFrom,
      validTo: dbPromo.validTo,
      maxUses: dbPromo.maxUses,
      maxUsesPerCustomer: dbPromo.maxUsesPerCustomer,
      minSpend: dbPromo.minSpend,
      currentUses: dbPromo.currentUses,
    };

    const validation = validateAndApplyPromo(
      promoData,
      grossFare,
      discountedFare,
      customerRedemptions,
      currentDate
    );

    return {
      promoData,
      dbPromoId: dbPromo.id,
      validation,
    };
  }
}

export const promoService = new PromoService();
