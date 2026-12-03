// `visual` picks the live graphic rendered beside each featured project.
export const featured = [
  {
    id: 'manimax',
    index: 'EXP-01',
    title: 'Manimax',
    date: 'July 2026',
    kicker: 'Generative AI · Education',
    summary:
      'Type a concept, get back a narrated, animated explainer video plus an interactive module you can poke at.',
    points: [
      'Gemini API writes the lesson script and the scene code from a plain text prompt.',
      'A Flask pipeline chains Manim, Matplotlib, gTTS and FFmpeg into one automated render: audio and video, synced.',
      'Dark, interactive front end where learners drag parameters in real time instead of watching a static recording.',
    ],
    stack: ['Python', 'Flask', 'Gemini API', 'Manim', 'Matplotlib', 'gTTS', 'FFmpeg'],
    repo: 'https://github.com/Somnath15dec/AI-esential',
    visual: 'wavelab',
  },
  {
    id: 'drone',
    index: 'EXP-02',
    title: 'Acoustic Drone Detection',
    date: 'March 2026',
    kicker: 'Audio ML · Edge hardware',
    summary:
      'A microphone array that tells a drone apart from wind, traffic and birds, at a fraction of the cost of radar.',
    points: [
      'Real-time feature extraction (MFCCs, spectral contrast) with Librosa from a multi-mic array.',
      'Random Forest trained on 11,704 real-world clips: 97.3% accuracy at ~1 s inference.',
      'Complete hardware + software unit at ₹7,300, roughly 80× cheaper than radar-based detection.',
    ],
    stack: ['Python', 'Scikit-learn', 'Random Forest', 'Librosa', 'DSP'],
    repo: 'https://github.com/Somnath15dec/updatedrepo',
    visual: 'spectrogram',
  },
  {
    id: 'shelf',
    index: 'EXP-03',
    title: 'Shelf',
    kicker: 'LLM · Generative recommendation',
    summary: 'Describe a mood in plain words. Get 10 real songs back, each with a one-line reason.',
    points: [
      'A LoRA-tuned Qwen3-0.6B writes 4-token song IDs; a prefix tree keeps 100% of picks real.',
      'One Familiar ↔ Discover dial: novelty 18% → 98%, relevance holds at 0.77–0.83.',
      'Beats a FAISS baseline on held-out songs: 0.479 vs 0.324.',
    ],
    stack: ['PyTorch', 'LoRA', 'FAISS', 'FastAPI', 'React', 'Ollama'],
    demo: 'https://shelf-web-sigma.vercel.app',
    demoNote: 'Live link is a lightweight browser prototype; the trained model runs locally.',
    titleFx: 'eq',
    visual: 'shelf',
  },
]

export const sketches = [
  {
    title: 'Dime',
    note: 'Tracks where your laptop hours actually go.',
    tag: 'Web · Productivity',
    repo: 'https://github.com/Somnath15dec/Dime',
  },
  {
    title: 'Flood Management',
    note: 'Early-warning and relief coordination interface.',
    tag: 'Web · Civic tech',
    repo: 'https://github.com/Somnath15dec/Flood-Management',
  },
  {
    title: 'Piano',
    note: 'A playable keyboard in the browser, built for fun.',
    tag: 'Web · Audio',
    repo: 'https://github.com/Somnath15dec/piano',
  },
  {
    title: 'DevOps Lab',
    note: 'Summer training work: Docker, multi-container apps, CI/CD.',
    tag: 'Python · DevOps',
    repo: 'https://github.com/Somnath15dec/summer_intership',
  },
]
