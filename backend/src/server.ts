import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import resumeRoutes from './routes/resumeRoutes';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: CORS_ORIGIN.split(',').map((o) => o.trim()),
    methods: ['GET', 'POST', 'DELETE'],
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'ResumeAI Backend (AI-RP-002)',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', resumeRoutes);

// Global error handler (including multer upload errors)
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: 'File size exceeds the 5 MB upload limit.' });
      return;
    }
    res.status(400).json({ error: `Upload error: ${err.message}` });
    return;
  }
  res.status(400).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`ResumeAI backend server running on http://localhost:${PORT}`);
});
