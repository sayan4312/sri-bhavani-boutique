import { Router } from 'express';
import mongoose from 'mongoose';
import Newsletter from '../models/Newsletter.js';

const router = Router();
const memorySubscriptions = new Map();

router.post('/', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }
  try {
    if (mongoose.connection.readyState === 1) {
      await Newsletter.findOneAndUpdate({ email }, { email, subscribedAt: new Date() }, { upsert: true, new: true });
    } else {
      memorySubscriptions.set(email, new Date().toISOString());
    }
    return res.status(201).json({ message: "Thank you. We'll be in touch." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to save your subscription.' });
  }
});

export default router;
