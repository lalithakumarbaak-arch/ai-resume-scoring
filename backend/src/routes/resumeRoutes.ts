import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import {
  analyzeResume,
  fetchAnalysisById,
  fetchDashboardStats,
  fetchHistory,
  listJobRoles,
  previewExtractedText,
  removeHistoryRecord,
  wipeHistory,
} from '../controllers/resumeController';

const maxSizeMb = Number(process.env.MAX_FILE_SIZE_MB || 5);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxSizeMb * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const allowedExts = ['.pdf', '.docx', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedMimes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'application/octet-stream',
    ];
    if (allowedExts.includes(ext) && allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOCX, and TXT files are allowed.'));
    }
  },
});

const router = Router();

router.get('/roles', listJobRoles);
router.get('/dashboard', fetchDashboardStats);
router.get('/history', fetchHistory);
router.get('/history/:id', fetchAnalysisById);
router.delete('/history/:id', removeHistoryRecord);
router.delete('/history', wipeHistory);

router.post('/resumes/preview', upload.single('resume'), previewExtractedText);
router.post('/resumes/analyze', upload.single('resume'), analyzeResume);

export default router;
