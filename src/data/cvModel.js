// ─── A tiny retrieval model over the CV ───────────────────────────────────
// "Training" happens once at import: every knowledge entry becomes a
// TF-IDF vector built from its keywords (weighted 3×) and its full answer
// text. A question is vectorised the same way (with typo correction against
// the learned vocabulary) and matched by cosine similarity. The winner says
// a short answer and names the section of the page that holds the details.

import { knowledgeBase } from './cvKnowledge'
import { featured } from './projects'
import { profile } from './profile'

const STOP = new Set(
  'a an the is are was were be been am do does did of to in on at for with and or but it its this that these those i me my you your he him his she her they them their what whats which who whom how can could would should will shall may might tell show give let know about please any some somnath somnaths kumar from into than then there here also just like want see find get'.split(
    ' ',
  ),
)
// Words that carry meaning for our entries even though they look generic.
const KEEP = new Set(['who', 'from', 'where'])

function stem(w) {
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3)
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1)
  return w
}

function tokens(text, keepAll = false) {
  return text
    .toLowerCase()
    .replace(/c\+\+/g, 'cpp')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && (keepAll || KEEP.has(w) || !STOP.has(w)))
    .map(stem)
}

// Where each answer lives on the page, and what the robot says out loud.
const META = {
  greeting: { target: null, say: () => "Hi! 👋 Ask me about Somnath's projects, skills, education or how to reach him. I'll take you to the right part of the page." },
  who: { target: 'about', say: () => `${profile.firstName} is a third-year CSE student at LPU (CGPA 8.77) who builds ML that meets the messy real world: audio, cheap hardware, LLMs.` },
  contact: { target: 'contact', say: () => `Email **${profile.email}** or call **${profile.phone}**. The contact section has the rest.` },
  resume: { target: null, say: () => `Here's the résumé: [Somnath_Kumar_CV.pdf](${profile.resume})` },
  education: { target: 'journey', say: () => 'B.Tech CSE at Lovely Professional University (CGPA 8.77), after 95% in matriculation and 82% in intermediate at DAV Hazaribagh.' },
  skills_all: { target: 'skills', say: () => 'Strongest in Python, audio ML and generative AI, with C++, Java, PyTorch, Scikit-learn and LLM tooling alongside.' },
  python: { target: 'skills', say: () => 'Python is his strongest language (94%). Almost every project, from Shelf to the drone detector, is built in it.' },
  cpp: { target: 'skills', say: () => 'C/C++ at 82%, with an Infosys "Programming Using C++" certification (Aug 2025).' },
  java: { target: 'skills', say: () => 'Java at 74%, certified by Neocolab (May 2026).' },
  ml_ai: { target: 'skills', say: () => 'Audio ML, generative AI and LLM fine-tuning (LoRA on Qwen3 for Shelf), plus some computer vision.' },
  projects_all: { target: 'work', say: () => `Three headline builds: ${featured.map((p) => p.title).join(', ')}, plus a lab notebook of smaller ones.` },
  manimax: { target: 'exp-manimax', say: () => 'Manimax turns a typed concept into a narrated, animated explainer video, using Gemini, Manim and FFmpeg.' },
  drone: { target: 'exp-drone', say: () => 'A ₹7,300 microphone-array detector that picks out drones from noise with 97.3% accuracy, about 80× cheaper than radar.' },
  shelf: { target: 'exp-shelf', say: () => 'Shelf is a music recommender: a LoRA-tuned Qwen3 writes Semantic IDs for real songs from a mood you describe, with a Familiar ↔ Discover dial.' },
  certifications: { target: 'journey', say: () => 'Infosys "Programming Using C++" (Aug 2025) and Neocolab "Programming using Java" (May 2026), among others on the training log.' },
  experience: { target: 'journey', say: () => 'DevOps summer training (Docker, CI/CD), hackathons, and running tech for the civic group Town Therapy.' },
  extracurricular: { target: 'beyond', say: () => 'He runs tech for Town Therapy, a civic group in Hazaribagh, and ships prototypes at weekend hackathons.' },
  location: { target: 'about', say: () => `From Hazaribagh, Jharkhand, studying in Phagwara, Punjab (${profile.timezone}).` },
  github: { target: 'contact', say: () => `His code is at [github.com/Somnath15dec](${profile.links.github}).` },
  linkedin: { target: 'contact', say: () => `Here's his [LinkedIn](${profile.links.linkedin}).` },
  stats: { target: 'about', say: () => 'CGPA 8.77, 97.3% drone-detection accuracy on 11,704 clips, 80× cheaper than radar.' },
  strength: { target: 'about', say: () => 'His sweet spot is signal + story: audio ML, generative pipelines and cost-conscious engineering.' },
  hire: { target: 'contact', say: () => `Yes! He's **open to ML internships for 2026–27**. Reach him at ${profile.email}.` },
  dime: { target: 'lab', say: () => 'Dime tracks where your laptop hours actually go.' },
  flood: { target: 'lab', say: () => 'Flood Management is an early-warning and relief coordination interface.' },
  piano: { target: 'lab', say: () => 'A playable piano keyboard in the browser, built for fun.' },
  devops_project: { target: 'lab', say: () => 'DevOps Lab: summer training work with Docker, multi-container apps and CI/CD.' },
  age: { target: 'journey', say: () => 'He finished matriculation in 2022 and is now a third-year undergrad.' },
}

export const TARGET_LABELS = {
  about: 'Readme',
  work: 'Experiments',
  skills: 'Features',
  journey: 'Training log',
  contact: 'Inference',
  beyond: 'Outside the notebook',
  lab: 'Lab notebook',
  'exp-manimax': 'Manimax',
  'exp-drone': 'Drone detection',
  'exp-shelf': 'Shelf',
}

// ─── Training ─────────────────────────────────────────────────────────────
const docs = knowledgeBase.map((e) => {
  const kw = e.keywords.flatMap((k) => tokens(k, true))
  const text = tokens(e.response())
  // keywords are the labelled signal; answer text adds weaker context
  const tf = new Map()
  for (const t of kw) tf.set(t, (tf.get(t) || 0) + 3)
  for (const t of text) tf.set(t, (tf.get(t) || 0) + 0.4)
  return { id: e.id, tf }
})

const df = new Map()
for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) || 0) + 1)
const N = docs.length
const idf = (t) => Math.log((N + 1) / ((df.get(t) || 0) + 1)) + 1
const vocab = [...df.keys()]

for (const d of docs) {
  d.vec = new Map()
  let norm = 0
  for (const [t, c] of d.tf) {
    const w = Math.log(1 + c) * idf(t)
    d.vec.set(t, w)
    norm += w * w
  }
  d.norm = Math.sqrt(norm)
}

export const modelInfo = { docs: N, terms: vocab.length }

// ─── Inference ────────────────────────────────────────────────────────────
function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return row[b.length]
}

// Snap an unknown word to the closest learned term ("projetcs" → "project").
function correct(t) {
  if (df.has(t) || t.length < 4) return t
  const limit = t.length >= 7 ? 2 : 1
  let best = t
  let bestD = limit + 1
  for (const v of vocab) {
    const d = editDistance(t, v)
    if (d < bestD) {
      bestD = d
      best = v
    }
  }
  return best
}

export function ask(question) {
  const q = question.trim()
  if (!q) return null

  let qt = tokens(q).map(correct)
  if (!qt.length && /\b(somnath|him|he|yourself)\b/i.test(q)) qt = ['who']

  const qv = new Map()
  for (const t of qt) qv.set(t, (qv.get(t) || 0) + 1)

  const scored = []
  let best = null
  let bestScore = 0
  for (const d of docs) {
    let dot = 0
    let qn = 0
    for (const [t, c] of qv) {
      const w = (1 + Math.log(c)) * idf(t)
      qn += w * w
      dot += w * (d.vec.get(t) || 0)
    }
    const score = qn ? dot / (Math.sqrt(qn) * d.norm) : 0
    scored.push({ id: d.id, score })
    if (score > bestScore) {
      bestScore = score
      best = d
    }
  }

  if (!best || bestScore < 0.08) {
    return {
      id: null,
      confidence: bestScore,
      target: null,
      say: "I don't know that one. I only know what's on Somnath's CV: try his **projects**, **skills**, **education** or **contact**.",
    }
  }

  const meta = META[best.id] || { target: null, say: () => '' }

  // Up to two other sections that also scored well, as extra options.
  const seen = new Set([meta.target])
  const also = []
  for (const c of scored.sort((x, y) => y.score - x.score)) {
    const t = META[c.id]?.target
    if (also.length >= 2 || c.score < bestScore * 0.55) break
    if (t && !seen.has(t)) {
      seen.add(t)
      also.push(t)
    }
  }

  return { id: best.id, confidence: bestScore, target: meta.target, also, say: meta.say() }
}

export const suggestions = ['What is Shelf?', 'His skills?', 'Is he open to internships?', 'Education']
