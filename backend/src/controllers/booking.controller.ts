import { Request, Response, NextFunction } from 'express';
import { bookingService } from '../services/booking.service';

export class BookingController {
  /**
   * Confirms a booking, locks capacity, redeems promo code, and stores pricing snapshot.
   */
  async confirmBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const { cruiseId, customer, passengers, promoCode } = req.body;

      if (!cruiseId) {
        return res.status(400).json({ success: false, error: 'cruiseId is required.' });
      }

      if (!customer || !customer.fullName || !customer.email) {
        return res.status(400).json({ success: false, error: 'Customer fullName and email are required.' });
      }

      if (!passengers || !Array.isArray(passengers) || passengers.length === 0) {
        return res.status(400).json({ success: false, error: 'passengers array is required.' });
      }

      const bookingResult = await bookingService.confirmBooking({
        cruiseId,
        customer,
        passengers,
        promoCode,
      });

      res.status(201).json({
        success: true,
        data: bookingResult,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Retrieves a booking by its unique customer reference code.
   */
  async getBookingByReference(req: Request, res: Response, next: NextFunction) {
    try {
      const reference = req.params.reference as string;
      const booking = await bookingService.getBookingByReference(reference);

      res.json({
        success: true,
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const bookingController = new BookingController();
