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
      const { id } = req.params;
      const cruise = await cruiseService.getCruiseById(id);
      res.json({
        success: true,
        data: cruise,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const cruiseController = new CruiseController();
