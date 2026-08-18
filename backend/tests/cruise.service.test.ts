import { cruiseService } from '../src/services/cruise.service';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Cruise Service Custom Specification', () => {
  test('Creates a new custom cruise itinerary with specific requirements', async () => {
    const customInput = {
      cruiseLine: 'Odysseus Custom Line',
      ship: 'Aegean Empress',
      destination: 'Greek Islands & Athens',
      nights: 8,
      adultFare: 1450.0,
      capacityLeft: 15,
    };

    const created = await cruiseService.createCustomCruise(customInput);

    expect(created.id).toBeDefined();
    expect(created.ship).toBe('Aegean Empress');
    expect(created.nights).toBe(8);
    expect(created.adultFare).toBe(1450.0);
    expect(created.capacityLeft).toBe(15);

    const fetched = await cruiseService.getCruiseById(created.id);
    expect(fetched.destination).toBe('Greek Islands & Athens');
  });

  test('Validates invalid input during custom cruise creation', async () => {
    await expect(
      cruiseService.createCustomCruise({
        cruiseLine: '',
        ship: 'Invalid Ship',
        destination: 'Test',
        nights: 5,
        adultFare: 1000,
        capacityLeft: 10,
      })
    ).rejects.toThrow('Cruise line name is required.');
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });
});
