import { promoService } from '../src/services/promo.service';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Promo Service Integration & Validation', () => {
  test('Fetches valid seed promo code SUMMER10', async () => {
    const promo = await promoService.getPromoByCode('SUMMER10');
    expect(promo).not.toBeNull();
    expect(promo?.code).toBe('SUMMER10');
    expect(promo?.type).toBe('PERCENTAGE');
    expect(promo?.value).toBe(10.0);
  });

  test('Rejects non-existent promo code INVALIDCODE', async () => {
    const result = await promoService.validatePromoForBooking('INVALIDCODE', null, 1500, 1500);
    expect(result.validation.isValid).toBe(false);
    expect(result.validation.rejectionReason).toContain('does not exist');
  });

  test('Validates expired promo code WINTER5 from DB', async () => {
    const result = await promoService.validatePromoForBooking('WINTER5', null, 1500, 1500);
    expect(result.validation.isValid).toBe(false);
    expect(result.validation.rejectionReason).toContain('expired');
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });
});
