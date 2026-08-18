import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';

const router = Router();

router.post('/', (req, res, next) => bookingController.confirmBooking(req, res, next));
router.get('/:reference', (req, res, next) => bookingController.getBookingByReference(req, res, next));

export default router;
