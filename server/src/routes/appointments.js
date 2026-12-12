import { Router } from 'express';
import mongoose from 'mongoose';
import Appointment from '../models/Appointment.js';

const router = Router();
const memoryAppointments = [];

router.post('/', async (req, res) => {
  const { name, email, phone, preferredDate, message } = req.body;
  if (!name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) {
    return res.status(400).json({ message: 'Name and a valid email are required.' });
  }
  try {
    let id;
    if (mongoose.connection.readyState === 1) {
      const appointment = await Appointment.create({ name, email, phone, preferredDate, message });
      id = appointment.id;
    } else {
      id = `local-${Date.now()}`;
      memoryAppointments.push({ id, name, email, phone, preferredDate, message, createdAt: new Date().toISOString() });
    }
    return res.status(201).json({ id, message: 'Your appointment request has been received.' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Unable to save the appointment request.' });
  }
});

export default router;
