import { Request, Response, NextFunction } from 'express';
import { cruiseService } from '../services/cruise.service';

export class CruiseController {
  async getCruises(req: Request, res: Response, next: NextFunction) {
    try {
      const cruises = await cruiseService.getAllCruises();
      res.json({
        success: true,
        data: cruises,
      });
    } catch (error) {
      next(error);
    }
  }

  async getCruiseById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const cruise = await cruiseService.getCruiseById(id);
      res.json({
        success: true,
        data: cruise,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Post handler for creating a custom cruise according to customer specification.
   */
  async createCustomCruise(req: Request, res: Response, next: NextFunction) {
    try {
      const { cruiseLine, ship, destination, nights, adultFare, capacityLeft } = req.body;
      const createdCruise = await cruiseService.createCustomCruise({
        cruiseLine,
        ship,
        destination,
        nights,
        adultFare,
        capacityLeft,
      });

      res.status(201).json({
        success: true,
        data: createdCruise,
        message: `Custom cruise ${createdCruise.ship} successfully created!`,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const cruiseController = new CruiseController();
