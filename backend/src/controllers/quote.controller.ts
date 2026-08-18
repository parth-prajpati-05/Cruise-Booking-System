import { Request, Response, NextFunction } from 'express';
import { bookingService } from '../services/booking.service';

export class QuoteController {
  /**
   * Post handler for calculating an itemized pricing breakdown (quote).
   * Side-effect free (no DB state mutations).
   */
  async getQuote(req: Request, res: Response, next: NextFunction) {
    try {
      const { cruiseId, passengers, promoCode, customerEmail } = req.body;

      if (!cruiseId) {
        return res.status(400).json({ success: false, error: 'cruiseId is required.' });
      }

      if (!passengers || !Array.isArray(passengers) || passengers.length === 0) {
        return res.status(400).json({ success: false, error: 'passengers array is required and must not be empty.' });
      }

      const quoteResult = await bookingService.calculateQuote({
        cruiseId,
        passengers,
        promoCode,
        customerEmail,
      });

      res.json({
        success: true,
        data: quoteResult,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const quoteController = new QuoteController();
