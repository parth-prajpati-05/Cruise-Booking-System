import { bookingService } from '../src/services/booking.service';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Booking Service Transactional Orchestration', () => {
  let wonderCruiseId: string;
  let mscCruiseId: string;

  beforeAll(async () => {
    // Clean any previous test bookings to ensure idempotent test runs
    await prisma.bookingPassenger.deleteMany();
    await prisma.promoRedemption.deleteMany();
    await prisma.booking.deleteMany();

    const wonder = await prisma.cruise.findFirst({
      where: { ship: 'Wonder of the Seas' },
    });
    const msc = await prisma.cruise.findFirst({
      where: { ship: 'MSC Seascape' },
    });

    wonderCruiseId = wonder!.id;
    mscCruiseId = msc!.id;
  });

  test('Calculates quote for 2 adult passengers on Wonder of the Seas', async () => {
    const quoteResult = await bookingService.calculateQuote({
      cruiseId: wonderCruiseId,
      passengers: [{ age: 30 }, { age: 28 }],
    });

    expect(quoteResult.cruise.ship).toBe('Wonder of the Seas');
    expect(quoteResult.quote.passengerCount).toBe(2);
    expect(quoteResult.quote.grossCruiseFare).toBe(2400.0);
    expect(quoteResult.quote.taxRatePercent).toBe(12.0);
  });

  test('Rejects booking when cruise has zero remaining capacity (MSC Seascape)', async () => {
    await expect(
      bookingService.confirmBooking({
        cruiseId: mscCruiseId,
        customer: { fullName: 'Test User', email: `test.zero.${Date.now()}@example.com` },
        passengers: [{ age: 30 }],
      })
    ).rejects.toThrow('Cruise capacity exceeded');
  });

  test('Successfully completes transactional booking, decrements capacity, stores snapshot, and retrieves by reference', async () => {
    const initialCruise = await prisma.cruise.findUnique({ where: { id: wonderCruiseId } });
    const initialCapacity = initialCruise!.capacityLeft;
    const testEmail = `jane.smith.${Date.now()}@example.com`;

    const result = await bookingService.confirmBooking({
      cruiseId: wonderCruiseId,
      customer: { fullName: 'Jane Smith', email: testEmail },
      passengers: [
        { age: 35, services: { insurance: true, wifi: true } },
        { age: 8, services: { shoreExcursion: true } },
      ],
      promoCode: 'SUMMER10',
    });

    expect(result.bookingReference).toBeDefined();
    expect(result.bookingReference).toMatch(/^CRZ-2026-[A-F0-9]{6}$/);
    expect(result.breakdown.promoValidation.isValid).toBe(true);

    // Verify capacity was decremented by 2
    const updatedCruise = await prisma.cruise.findUnique({ where: { id: wonderCruiseId } });
    expect(updatedCruise!.capacityLeft).toBe(initialCapacity - 2);

    // Retrieve booking by reference
    const retrieved = await bookingService.getBookingByReference(result.bookingReference);
    expect(retrieved.bookingReference).toBe(result.bookingReference);
    expect(retrieved.customer.email).toBe(testEmail);
    expect(retrieved.pricingSnapshot).toBeDefined();
    expect(retrieved.pricingSnapshot.itemizedQuote.grandTotal).toBe(result.breakdown.grandTotal);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });
});
