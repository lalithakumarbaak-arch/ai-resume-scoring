export const ACTION_VERBS: string[] = [
  'achieved', 'architected', 'automated', 'built', 'collaborated', 'configured',
  'created', 'decreased', 'delivered', 'deployed', 'designed', 'developed',
  'devised', 'directed', 'engineered', 'enhanced', 'established', 'evaluated',
  'executed', 'expanded', 'facilitated', 'formulated', 'generated', 'headed',
  'implemented', 'improved', 'increased', 'initiated', 'integrated', 'launched',
  'led', 'managed', 'mentored', 'migrated', 'modeled', 'modernized',
  'optimized', 'orchestrated', 'organized', 'oversaw', 'pioneered', 'planned',
  'produced', 'programmed', 'proposed', 'published', 'reduced', 'refactored',
  'researched', 'resolved', 'revamped', 'scaled', 'secured', 'simplified',
  'solved', 'spearheaded', 'standardized', 'streamlined', 'strengthened',
  'supervised', 'tested', 'trained', 'transformed', 'upgraded', 'validated',
  'visualized',
];

export const TECHNICAL_SKILLS: string[] = [
  // Languages
  'typescript', 'javascript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'r', 'php', 'ruby', 'kotlin', 'swift', 'sql', 'bash',
  // Web & Frameworks
  'react', 'next.js', 'angular', 'vue', 'node.js', 'express', 'nestjs', 'django', 'flask', 'fastapi',
  'spring', 'spring boot', 'hibernate', 'jpa', 'html', 'css', 'tailwind css', 'sass', 'bootstrap', 'vite', 'webpack', 'redux',
  // Data & AI / ML
  'machine learning', 'deep learning', 'nlp', 'natural language processing', 'computer vision',
  'pytorch', 'tensorflow', 'keras', 'scikit-learn', 'pandas', 'numpy', 'matplotlib', 'seaborn',
  'transformers', 'llm', 'rag', 'langchain', 'hugging face', 'openai', 'feature engineering',
  'statistics', 'hypothesis testing', 'a/b testing', 'data visualization', 'embeddings', 'fine-tuning',
  // Databases & Messaging
  'postgresql', 'mysql', 'mongodb', 'redis', 'sqlite', 'oracle', 'elasticsearch', 'vector database', 'kafka', 'rabbitmq',
  // Cloud, DevOps & Tools
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'ci/cd', 'jenkins', 'github actions', 'terraform', 'linux', 'git', 'github',
  // Testing & APIs
  'rest api', 'graphql', 'grpc', 'jest', 'pytest', 'junit', 'mockito', 'cypress', 'playwright', 'unit testing',
  // BI, Design & PM
  'tableau', 'power bi', 'excel', 'figma', 'adobe xd', 'sketch', 'wireframing', 'prototyping',
  'design systems', 'ui design', 'ux design', 'usability testing', 'accessibility', 'responsive design',
  'interaction design', 'typography', 'user research', 'jira', 'confluence', 'agile', 'scrum',
  'requirements gathering', 'stakeholder management', 'business process modeling', 'data analysis', 'kpi',
  // CS Fundamentals
  'data structures', 'algorithms', 'object oriented programming', 'system design', 'microservices',
  'maven', 'gradle', 'sqlalchemy', 'celery', 'asyncio', 'mlops', 'spark', 'big data',
];

export const SECTION_PATTERNS: Array<{ key: string; label: string; patterns: RegExp[] }> = [
  {
    key: 'summary',
    label: 'Summary / Objective',
    patterns: [/^\s*(professional\s+)?summary\b/im, /^\s*profile\b/im, /^\s*(career\s+)?objective\b/im, /^\s*about\s+me\b/im],
  },
  {
    key: 'skills',
    label: 'Skills',
    patterns: [/^\s*(technical\s+|core\s+|key\s+)?skills\b/im, /^\s*technologies\b/im, /^\s*competencies\b/im, /^\s*tech\s+stack\b/im],
  },
  {
    key: 'experience',
    label: 'Experience',
    patterns: [/^\s*(work\s+|professional\s+|relevant\s+)?experience\b/im, /^\s*employment(\s+history)?\b/im, /^\s*internships?\b/im],
  },
  {
    key: 'education',
    label: 'Education',
    patterns: [/^\s*education(\s+background)?\b/im, /^\s*academic(\s+qualifications?)?\b/im, /^\s*qualifications?\b/im],
  },
  {
    key: 'projects',
    label: 'Projects',
    patterns: [/^\s*(key\s+|academic\s+|personal\s+|selected\s+)?projects\b/im],
  },
  {
    key: 'certifications',
    label: 'Certifications',
    patterns: [/^\s*certifications?(\s*&\s*licenses?)?\b/im, /^\s*licenses?\b/im, /^\s*courses?\b/im, /^\s*training\b/im],
  },
  {
    key: 'achievements',
    label: 'Achievements / Awards',
    patterns: [/^\s*(achievements?|awards?|honors?)\b/im, /^\s*publications?\b/im],
  },
];

export const EDUCATION_KEYWORDS: string[] = [
  'b.tech', 'b.e', 'b.sc', 'b.a', 'bachelor', 'm.tech', 'm.sc', 'm.s', 'master', 'mba', 'phd', 'doctorate',
  'diploma', 'university', 'college', 'institute of technology', 'cgpa', 'gpa', 'computer science',
  'information technology', 'data science', 'engineering', 'high school', 'graduation',
];

export const CERTIFICATION_KEYWORDS: string[] = [
  'certified', 'certification', 'certificate', 'aws certified', 'azure', 'google cloud', 'coursera',
  'udemy', 'edx', 'nptel', 'oracle certified', 'scrum master', 'pmp', 'tensorflow developer',
  'cisco', 'ccna', 'comptia', 'ibm', 'microsoft certified', 'meta', 'deeplearning.ai',
];

export const CUSTOM_STOP_WORDS = new Set<string>([
  'resume', 'curriculum', 'vitae', 'cv', 'page', 'email', 'phone', 'mobile', 'address',
  'linkedin', 'github', 'portfolio', 'http', 'https', 'www', 'com', 'org', 'net',
  'using', 'used', 'work', 'worked', 'working', 'experience', 'project', 'projects',
  'skill', 'skills', 'education', 'summary', 'objective', 'responsible', 'including',
  'various', 'multiple', 'also', 'well', 'strong', 'good', 'great', 'high', 'new',
  'etc', 'within', 'across', 'based', 'per', 'via', 'jan', 'feb', 'mar', 'apr',
  'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec', 'present', 'current',
]);

export const LEMMA_OVERRIDES: Record<string, string> = {
  // Common plural/inflected tech & resume terms
  applications: 'application',
  developed: 'develop',
  developing: 'develop',
  developer: 'developer',
  developers: 'developer',
  designed: 'design',
  designing: 'design',
  engineered: 'engineer',
  engineering: 'engineer',
  managed: 'manage',
  managing: 'manage',
  management: 'management',
  implemented: 'implement',
  implementing: 'implement',
  improved: 'improve',
  improving: 'improve',
  optimized: 'optimize',
  optimizing: 'optimize',
  built: 'build',
  building: 'build',
  created: 'create',
  creating: 'create',
  analyzed: 'analyze',
  analyzing: 'analyze',
  analysis: 'analysis',
  tested: 'test',
  testing: 'test',
  deployed: 'deploy',
  deploying: 'deploy',
  automated: 'automate',
  automating: 'automate',
  integrated: 'integrate',
  integrating: 'integrate',
  collaborated: 'collaborate',
  collaborating: 'collaborate',
  reduced: 'reduce',
  reducing: 'reduce',
  increased: 'increase',
  increasing: 'increase',
  databases: 'database',
  microservices: 'microservice',
  models: 'model',
  modeling: 'model',
  pipelines: 'pipeline',
  algorithms: 'algorithm',
  systems: 'system',
  services: 'service',
  dashboards: 'dashboard',
  technologies: 'technology',
  frameworks: 'framework',
  libraries: 'library',
  apis: 'api',
  reports: 'report',
  reporting: 'report',
  visualizations: 'visualization',
  metrics: 'metric',
  features: 'feature',
  requirements: 'requirement',
  certificates: 'certificate',
  certifications: 'certification',
};
