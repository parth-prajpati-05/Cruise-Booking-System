import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';

const router = Router();

router.get('/rules', (req, res, next) => adminController.getConfigRules(req, res, next));
router.put('/rules/tax', (req, res, next) => adminController.updateTaxRate(req, res, next));
router.put('/cruises/:id/capacity', (req, res, next) => adminController.updateCruiseCapacity(req, res, next));
router.get('/bookings', (req, res, next) => adminController.getAllBookings(req, res, next));

export default router;
