import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class CruiseService {
  /**
   * Fetches all available cruises with their current capacity and fares.
   */
  async getAllCruises() {
    return await prisma.cruise.findMany({
      orderBy: {
        cruiseLine: 'asc',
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
}

export const cruiseService = new CruiseService();
