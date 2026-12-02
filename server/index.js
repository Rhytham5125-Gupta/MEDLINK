import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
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
import billingRouter from './routes/billing.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;

// Initialize Database & Seed
try {
  initDatabase();
  // Seed automatically whenever database is empty unless explicitly disabled
  if (process.env.AUTO_SEED !== 'false') {
    seedDatabase();
  }
} catch (err) {
  console.error('[Startup] Database initialization error:', err);
}

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files (lab reports, pdfs) from /tmp/uploads on Vercel and local uploads dir
const isVercel = process.env.VERCEL === '1' || process.env.VERCEL === 'true' || !!process.env.AWS_LAMBDA_FUNCTION_NAME;
if (isVercel) {
  app.use('/uploads', express.static('/tmp/uploads'));
}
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
app.use('/api/billing', billingRouter);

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

// Serve frontend production build if available (Render, Railway, Heroku, Docker, VPS)
const clientDistPath = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.resolve(clientDistPath, 'index.html'));
  });
}


if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` MediLink Central Server running on http://localhost:${PORT}`);
    console.log(` All 7 Portals APIs are live & ready!`);
    console.log(`====================================================`);
  });
}

export default app;
