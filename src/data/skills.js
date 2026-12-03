// "Importance" is a self-assessed weight (0–1) rendered like a
// Random Forest feature-importance plot.
export const skillGroups = [
  { id: 'ml', label: 'AI / ML' },
  { id: 'lang', label: 'Languages' },
  { id: 'lib', label: 'Libraries' },
  { id: 'tools', label: 'Tools' },
  { id: 'cs', label: 'Core CS' },
]

export const skills = [
  { name: 'Python', group: 'lang', weight: 0.94 },
  { name: 'C / C++', group: 'lang', weight: 0.82 },
  { name: 'Java', group: 'lang', weight: 0.74 },
  { name: 'SQL', group: 'lang', weight: 0.68 },
  { name: 'Kotlin', group: 'lang', weight: 0.52 },

  { name: 'Audio Processing', group: 'ml', weight: 0.88 },
  { name: 'Generative AI', group: 'ml', weight: 0.84 },
  { name: 'Large Language Models', group: 'ml', weight: 0.78 },
  { name: 'Computer Vision', group: 'ml', weight: 0.7 },

  { name: 'Scikit-learn', group: 'lib', weight: 0.9 },
  { name: 'NumPy / Pandas', group: 'lib', weight: 0.88 },
  { name: 'Librosa', group: 'lib', weight: 0.86 },
  { name: 'Manim', group: 'lib', weight: 0.8 },
  { name: 'Flask', group: 'lib', weight: 0.78 },
  { name: 'PyTorch', group: 'lib', weight: 0.66 },
  { name: 'TensorFlow', group: 'lib', weight: 0.6 },
  { name: 'OpenCV', group: 'lib', weight: 0.62 },

  { name: 'Git / GitHub', group: 'tools', weight: 0.88 },
  { name: 'Docker', group: 'tools', weight: 0.72 },
  { name: 'VS Code', group: 'tools', weight: 0.9 },
  { name: 'Android Studio', group: 'tools', weight: 0.55 },

  { name: 'Data Structures & Algorithms', group: 'cs', weight: 0.84 },
  { name: 'DBMS', group: 'cs', weight: 0.76 },
  { name: 'Operating Systems', group: 'cs', weight: 0.7 },
  { name: 'Computer Networks', group: 'cs', weight: 0.66 },
]

export const marqueeWords = [
  'Random Forests',
  'Spectrograms',
  'Gemini API',
  'Manim',
  'PyTorch',
  'Librosa',
  'Flask',
  'Docker',
  'OpenCV',
  'LLMs',
  'FFmpeg',
  'C++',
]
