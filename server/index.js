import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase } from './db/database.js';
import { seedDatabase } from './db/seedData.js';

import authRouter from './routes/auth.js';
import patientsRouter from './routes/patients.js';
import appointmentsRouter from './routes/appointments.js';
import doctorsRouter from './routes/doctors.js';
import prescriptionsRouter from './routes/prescriptions.js';
import labRouter from './routes/lab.js';
import pharmacyRouter from './routes/pharmacy.js';
import hospitalAdminRouter from './routes/hospitalAdmin.js';
import superAdminRouter from './routes/superAdmin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;

// Initialize Database & Seed
try {
  initDatabase();
  seedDatabase();
} catch (err) {
  console.error('[Startup] Database initialization error:', err);
}

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files (lab reports, pdfs)
app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

// API Routes for all 7 Portals
app.use('/api/auth', authRouter);
app.use('/api/patients', patientsRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/prescriptions', prescriptionsRouter);
app.use('/api/lab', labRouter);
app.use('/api/pharmacy', pharmacyRouter);
app.use('/api/hospital-admin', hospitalAdminRouter);
app.use('/api/super-admin', superAdminRouter);

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'Healthy',
    platform: 'MediLink Centralized Healthcare Cloud',
    version: '1.0.0',
    compliance: 'ABDM-M3 & National Health Authority Ready',
    timestamp: new Date().toISOString()
  });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` MediLink Central Server running on http://localhost:${PORT}`);
    console.log(` All 7 Portals APIs are live & ready!`);
    console.log(`====================================================`);
  });
}

export default app;
