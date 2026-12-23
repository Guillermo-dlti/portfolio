import type { SkillGroup } from './types'

/** Every skill, as grouped on the board. Only what Guillermo can explain in an interview. */
export const skillGroups: SkillGroup[] = [
  {
    name: 'Languages',
    skills: [
      { name: 'C++', icon: 'cpp', used: ['research-assistant'] },
      { name: 'C#', icon: 'csharp', used: ['experience'] },
      { name: 'C', icon: 'c', note: 'from a data structures and algorithms course on Udemy' },
      { name: 'Python', icon: 'python', used: ['routing', 'research-assistant', 'logistics', 'smart-mirror'] },
      { name: 'JavaScript', icon: 'javascript', used: ['stack'] },
      { name: 'TypeScript', icon: 'typescript', used: ['stack', 'voluntapp', 'smart-mirror'] },
      { name: 'SQL', icon: 'sql', used: ['experience', 'stack'] },
      { name: 'HTML/CSS', icon: 'html', note: 'in all my web projects' },
    ],
  },
  {
    name: 'Frameworks',
    skills: [
      { name: '.NET / ASP.NET', icon: 'dotnet', used: ['experience'] },
      { name: 'Angular', icon: 'angular', used: ['experience'] },
      { name: 'React', icon: 'react', used: ['smart-mirror', 'stack'] },
      { name: 'React Native', icon: 'react', used: ['voluntapp'] },
      { name: 'Node.js', icon: 'node', used: ['smart-mirror', 'voluntapp'] },
      { name: 'Express', icon: 'express', used: ['smart-mirror', 'voluntapp'] },
      { name: 'Flask', icon: 'flask', used: ['ruta-consciente'] },
      { name: 'Tailwind CSS', icon: 'tailwind', used: ['smart-mirror', 'logistics'] },
      { name: 'Bootstrap', icon: 'bootstrap', note: 'in the final project of The Web Developer Bootcamp, among others' },
    ],
  },
  {
    name: 'Databases',
    skills: [
      { name: 'SQL Server', icon: 'sqlserver', used: ['experience'] },
      { name: 'PostgreSQL', icon: 'postgresql', used: ['stack'] },
      { name: 'MySQL', icon: 'mysql', used: ['smart-mirror'] },
      { name: 'MongoDB', icon: 'mongodb', used: ['smart-mirror', 'voluntapp'] },
      { name: 'Supabase', icon: 'supabase', used: ['stack'] },
    ],
  },
  {
    name: 'AI',
    skills: [
      { name: 'RAG', icon: 'rag', used: ['research-assistant'] },
      { name: 'Hugging Face', icon: 'huggingface', used: ['research-assistant'] },
      { name: 'Gemini API', icon: 'gemini', used: ['logistics'] },
      { name: 'OpenCV', icon: 'opencv', used: ['smart-mirror'] },
    ],
  },
  {
    name: 'Tools and basics',
    skills: [
      { name: 'Git', icon: 'git', note: 'in every project here' },
      { name: 'GitHub', icon: 'github', note: 'in every project here' },
      { name: 'Postman', icon: 'postman', note: 'to test most of my projects' },
      { name: 'AWS', icon: 'aws', note: 'from the Cloud Practitioner Essentials course' },
      { name: 'Windows Server', icon: 'server', used: ['experience'] },
      { name: 'REST APIs', icon: 'api', used: ['voluntapp', 'ruta-consciente'] },
      { name: 'DSA', icon: 'tree', used: ['research-assistant', 'routing'] },
      { name: 'Networking', icon: 'globe', note: 'from university classes on network devices, routing and protocols' },
    ],
  },
]

/** The ones to find with the flashlight, by locker. Names match the board, or how they start. */
export const lockers: string[][] = [
  ['C++', 'C#', 'Python', 'TypeScript'],
  ['.NET', 'React', 'Node.js'],
  ['SQL Server', 'MongoDB', 'Git'],
]
