import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import authRoutes from './routes/auth.routes.js';
import categoryRoutes from './routes/category.routes.js';
import bookRoutes from './routes/book.routes.js';
import reviewRoutes from './routes/review.routes.js';
import orderRoutes from './routes/order.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

if (!process.env.JWT_SECRET) {
  console.error('XƏTA: JWT_SECRET .env faylında təyin edilməyib!');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Sistem sağlamlıq yoxlaması
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'KitabEvi API işləkdir.' });
});

// API marşrutları
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/books', bookRoutes);
app.use('/api', reviewRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Mövcud olmayan marşrut
app.use('/api/*', (req, res) => {
  res.status(404).json({
    message: 'API ünvanı tapılmadı.',
    gelen_unvan: req.originalUrl,
    metod: req.method,
  });
});
// Qlobal xəta idarəedicisi
app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`KitabEvi API http://localhost:${PORT} ünvanında işləyir`);
});
