import { TargetJobRole } from '../types/resume';

export const APP_INFO = {
  appName: 'ResumeAI',
  projectName: 'AI Resume Scoring System',
  taskId: 'AI-RP-002',
  domain: 'Resume & Placement Solutions NLP',
};

export const TARGET_JOB_ROLES: TargetJobRole[] = [
  'Software Developer',
  'Data Scientist',
  'AI Engineer',
  'Web Developer',
  'Java Developer',
  'Python Developer',
  'UI/UX Designer',
  'Business Analyst',
];

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ACCEPTED_FILE_EXTENSIONS = ['.pdf', '.docx', '.txt'];
