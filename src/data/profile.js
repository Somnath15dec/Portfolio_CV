// Single source of truth for personal info. Edit here, the whole site updates.
export const profile = {
  firstName: 'Somnath',
  lastName: 'Kumar',
  initials: 'SK',
  role: 'AI / ML Engineer in training',
  school: 'B.Tech CSE · Lovely Professional University',
  location: 'Hazaribagh, Jharkhand → Phagwara, Punjab',
  timezone: 'Asia/Kolkata',
  tagline:
    'I build machines that listen, see and explain: acoustic classifiers that catch drones for ₹7,300 a unit, and generative pipelines that turn a sentence into an animated lesson.',
  // Drop a real photo at /public/images/portrait.jpg and it will be used automatically.
  portrait: `${import.meta.env.BASE_URL}images/portrait.jpg`,
  resume: `${import.meta.env.BASE_URL}Somnath_Kumar_CV.pdf`,
  email: 'somnathkrhzb@gmail.com',
  phone: '+91 74829 72758',
  links: {
    github: 'https://github.com/Somnath15dec',
    linkedin: 'https://www.linkedin.com/in/-somnath-kumar/',
  },
}

export const bio = [
  'Third-year Computer Science student at LPU (CGPA 8.77), obsessed with the part of machine learning where a model meets the messy real world: noisy microphones, cheap hardware, impatient users.',
  'My favourite problems sit between signal and story. I have trained classifiers on 11,704 field recordings, and wired Gemini, Manim and FFmpeg together so a text prompt comes back as a narrated, animated explainer.',
  'Outside the notebook I run tech for Town Therapy, a civic group in Hazaribagh, and spend weekends at hackathons shipping prototypes against the clock.',
]

export const stats = [
  { value: 8.77, decimals: 2, suffix: '', label: 'CGPA at LPU' },
  { value: 97.3, decimals: 1, suffix: '%', label: 'drone detection accuracy' },
  { value: 11704, decimals: 0, suffix: '', label: 'audio samples trained on' },
  { value: 80, decimals: 0, suffix: '×', label: 'cheaper than radar' },
]

export const sections = [
  { id: 'about', label: 'Readme' },
  { id: 'work', label: 'Experiments' },
  { id: 'skills', label: 'Features' },
  { id: 'journey', label: 'Training log' },
  { id: 'contact', label: 'Inference' },
]
