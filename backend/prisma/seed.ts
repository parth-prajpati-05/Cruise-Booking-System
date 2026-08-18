/// <reference types="node" />
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Cruise Booking System database...');

  // Clean existing data
  await prisma.bookingPassenger.deleteMany();
  await prisma.promoRedemption.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.cruise.deleteMany();
  await prisma.promoCode.deleteMany();
  await prisma.ageBandConfig.deleteMany();
  await prisma.discountTierConfig.deleteMany();
  await prisma.servicePricingConfig.deleteMany();
  await prisma.taxConfig.deleteMany();

  // 1. Seed Cruises (Section 6.2 from Design Brief)
  await prisma.cruise.createMany({
    data: [
      {
        cruiseLine: 'Royal Caribbean',
        ship: 'Wonder of the Seas',
        destination: 'Caribbean',
        nights: 7,
        adultFare: 1200.0,
        capacityLeft: 12,
      },
      {
        cruiseLine: 'Celebrity Cruises',
        ship: 'Celebrity Beyond',
        destination: 'Mediterranean',
        nights: 10,
        adultFare: 1850.0,
        capacityLeft: 4,
      },
      {
        cruiseLine: 'Norwegian Cruise Line',
        ship: 'Norwegian Prima',
        destination: 'Alaska',
        nights: 5,
        adultFare: 950.0,
        capacityLeft: 20,
      },
      {
        cruiseLine: 'Princess Cruises',
        ship: 'Sky Princess',
        destination: 'Northern Europe',
        nights: 12,
        adultFare: 2100.0,
        capacityLeft: 2,
      },
      {
        cruiseLine: 'MSC Cruises',
        ship: 'MSC Seascape',
        destination: 'Bahamas',
        nights: 4,
        adultFare: 700.0,
        capacityLeft: 0, // Capacity 0 used to test capacity rejection path
      },
    ],
  });

  // 2. Seed Promo Codes (Section 6.3 from Design Brief)
  await prisma.promoCode.createMany({
    data: [
      {
        code: 'SUMMER10',
        type: 'PERCENTAGE',
        value: 10.0,
        validFrom: new Date('2026-06-01T00:00:00Z'),
        validTo: new Date('2026-08-31T23:59:59Z'),
        maxUses: 100,
        maxUsesPerCustomer: 1,
        minSpend: 1000.0,
      },
      {
        code: 'FIRST150',
        type: 'FIXED',
        value: 150.0,
        validFrom: new Date('2026-01-01T00:00:00Z'),
        validTo: new Date('2026-12-31T23:59:59Z'),
        maxUses: 500,
        maxUsesPerCustomer: 1,
        minSpend: 2000.0,
      },
      {
        code: 'CREW25',
        type: 'PERCENTAGE',
        value: 25.0,
        validFrom: new Date('2026-01-01T00:00:00Z'),
        validTo: new Date('2026-12-31T23:59:59Z'),
        maxUses: 3,
        maxUsesPerCustomer: 3,
        minSpend: null,
      },
      {
        code: 'WINTER5',
        type: 'PERCENTAGE',
        value: 5.0,
        validFrom: new Date('2025-01-01T00:00:00Z'),
        validTo: new Date('2025-03-31T23:59:59Z'), // Expired code used to test expiration rejection path
        maxUses: 1000,
        maxUsesPerCustomer: 5,
        minSpend: null,
      },
    ],
  });

  // 3. Seed Config Rules (Requirement #10 - dynamic rules stored in DB)
  await prisma.ageBandConfig.createMany({
    data: [
      { minAge: 0, maxAge: 4, farePercentage: 0.0 },     // 0-4 free
      { minAge: 5, maxAge: 11, farePercentage: 50.0 },   // 5-11 50%
      { minAge: 12, maxAge: 17, farePercentage: 75.0 },  // 12-17 75%
      { minAge: 18, maxAge: 120, farePercentage: 100.0 },// 18+ adult (100%)
    ],
  });

  await prisma.discountTierConfig.createMany({
    data: [
      { minPassengers: 1, maxPassengers: 2, discountPercent: 0.0 },
      { minPassengers: 3, maxPassengers: 4, discountPercent: 5.0 },
      { minPassengers: 5, maxPassengers: 6, discountPercent: 10.0 },
    ],
  });

  await prisma.servicePricingConfig.createMany({
    data: [
      { serviceName: 'INSURANCE', price: 80.0, unit: 'FLAT_PER_PASSENGER' },
      { serviceName: 'WIFI', price: 15.0, unit: 'PER_PASSENGER_PER_NIGHT' },
      { serviceName: 'SHORE_EXCURSION', price: 120.0, unit: 'FLAT_PER_PASSENGER' },
    ],
  });

  await prisma.taxConfig.create({
    data: { taxRate: 12.0 },
  });

  // 4. Seed default test customer
  await prisma.customer.create({
    data: {
      fullName: 'John Doe',
      email: 'john.doe@example.com',
    },
  });

  console.log('Database successfully seeded with cruises, promo codes, and config rules.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
