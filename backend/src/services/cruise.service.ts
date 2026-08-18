import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateCustomCruiseInput {
  cruiseLine: string;
  ship: string;
  destination: string;
  nights: number;
  adultFare: number;
  capacityLeft: number;
}

export class CruiseService {
  /**
   * Fetches all available cruises with their current capacity and fares.
   */
  async getAllCruises() {
    return await prisma.cruise.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Fetches a single cruise by ID.
   */
  async getCruiseById(id: string) {
    const cruise = await prisma.cruise.findUnique({
      where: { id },
    });
    if (!cruise) {
      throw new Error(`Cruise with ID ${id} not found.`);
    }
    return cruise;
  }

  /**
   * Allows customers to manually create a custom cruise according to their specifications.
   */
  async createCustomCruise(input: CreateCustomCruiseInput) {
    const { cruiseLine, ship, destination, nights, adultFare, capacityLeft } = input;

    if (!cruiseLine || !cruiseLine.trim()) throw new Error('Cruise line name is required.');
    if (!ship || !ship.trim()) throw new Error('Ship name is required.');
    if (!destination || !destination.trim()) throw new Error('Destination is required.');
    if (!nights || nights <= 0) throw new Error('Nights duration must be at least 1.');
    if (adultFare === undefined || adultFare < 0) throw new Error('Adult fare must be a positive number.');
    if (capacityLeft === undefined || capacityLeft < 1) throw new Error('Initial capacity must be at least 1.');

    const newCruise = await prisma.cruise.create({
      data: {
        cruiseLine: cruiseLine.trim(),
        ship: ship.trim(),
        destination: destination.trim(),
        nights: Number(nights),
        adultFare: Number(adultFare),
        capacityLeft: Number(capacityLeft),
      },
    });

    return newCruise;
  }
}

export const cruiseService = new CruiseService();
