import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class AdminController {
  /**
   * Fetches all dynamic configuration rules stored in the database (Requirement #10).
   */
  async getConfigRules(req: Request, res: Response, next: NextFunction) {
    try {
      const ageBands = await prisma.ageBandConfig.findMany();
      const discountTiers = await prisma.discountTierConfig.findMany();
      const servicePrices = await prisma.servicePricingConfig.findMany();
      const taxConfig = await prisma.taxConfig.findFirst();
      const promoCodes = await prisma.promoCode.findMany();

      res.json({
        success: true,
        data: {
          ageBands,
          discountTiers,
          servicePrices,
          taxRate: taxConfig ? taxConfig.taxRate : 12.0,
          promoCodes,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Updates the global tax rate in the database (Requirement #10 - dynamic rule update).
   */
  async updateTaxRate(req: Request, res: Response, next: NextFunction) {
    try {
      const { taxRate } = req.body;
      if (taxRate === undefined || typeof taxRate !== 'number' || taxRate < 0) {
        return res.status(400).json({ success: false, error: 'Valid numeric taxRate >= 0 is required.' });
      }

      const existing = await prisma.taxConfig.findFirst();
      let updated;
      if (existing) {
        updated = await prisma.taxConfig.update({
          where: { id: existing.id },
          data: { taxRate },
        });
      } else {
        updated = await prisma.taxConfig.create({
          data: { taxRate },
        });
      }

      res.json({
        success: true,
        data: updated,
        message: `Tax rate updated to ${taxRate}% in database.`,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Updates cruise remaining capacity (Section 7 Stretch Goal - Admin management).
   */
  async updateCruiseCapacity(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const { capacityLeft } = req.body;

      if (capacityLeft === undefined || typeof capacityLeft !== 'number' || capacityLeft < 0) {
        return res.status(400).json({ success: false, error: 'Valid numeric capacityLeft >= 0 is required.' });
      }

      const updated = await prisma.cruise.update({
        where: { id },
        data: { capacityLeft },
      });

      res.json({
        success: true,
        data: updated,
        message: `Cruise ${updated.ship} capacity updated to ${capacityLeft}.`,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Lists all confirmed bookings with persisted pricing snapshots.
   */
  async getAllBookings(req: Request, res: Response, next: NextFunction) {
    try {
      const bookings = await prisma.booking.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          cruise: true,
          customer: true,
          passengers: true,
          promoRedemption: {
            include: { promoCode: true },
          },
        },
      });

      res.json({
        success: true,
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const adminController = new AdminController();
