import { Router } from 'express';
import { cruiseController } from '../controllers/cruise.controller';

const router = Router();

router.get('/', (req, res, next) => cruiseController.getCruises(req, res, next));
router.post('/custom', (req, res, next) => cruiseController.createCustomCruise(req, res, next));
router.get('/:id', (req, res, next) => cruiseController.getCruiseById(req, res, next));

export default router;
