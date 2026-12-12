import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import newsletterRoutes from './routes/newsletter.js';
import appointmentRoutes from './routes/appointments.js';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/appointments', appointmentRoutes);

async function start() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/boutique');
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
  }
  app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
}

start();
