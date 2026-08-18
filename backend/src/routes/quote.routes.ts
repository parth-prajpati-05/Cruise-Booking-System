import { Router } from 'express';
import { quoteController } from '../controllers/quote.controller';

const router = Router();

router.post('/', (req, res, next) => quoteController.getQuote(req, res, next));

export default router;
