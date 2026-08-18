import express from 'express';
import cors from 'cors';
import cruisesRoutes from './routes/cruises.routes';
import quoteRoutes from './routes/quote.routes';
import bookingsRoutes from './routes/bookings.routes';
import adminRoutes from './routes/admin.routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/cruises', cruisesRoutes);
app.use('/api/quote', quoteRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Cruise Booking Backend API' });
});

// Centralized error handler
app.use(errorHandler);

export default app;
