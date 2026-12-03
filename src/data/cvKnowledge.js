// ─── CV Knowledge Base ──────────────────────────────────────────────────
// This file encodes Somnath's entire CV into a structured Q&A engine.
// Each entry has: intent keywords, a matcher function, and a response builder.
// The chat engine scores every entry against the user query and picks the best.

import { profile, bio, stats } from './profile'
import { featured, sketches } from './projects'
import { skillGroups, skills } from './skills'
import { epochs, kindLabel, offPolicy } from './timeline'

// ─── Helpers ──────────────────────────────────────────────────────
function normalize(str) {
  return str.toLowerCase().replace(/[^\w\s]/g, '').trim()
}

function matchScore(query, keywords) {
  const q = normalize(query)
  const words = q.split(/\s+/)
  let score = 0
  for (const kw of keywords) {
    const nk = normalize(kw)
    if (q.includes(nk)) score += nk.split(/\s+/).length * 2
    for (const w of words) {
      if (nk.includes(w) || w.includes(nk)) score += 1
    }
  }
  return score
}

// ─── Knowledge entries ──────────────────────────────────────────────────
export const knowledgeBase = [
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'sup', 'greetings', 'howdy', 'good morning', 'good evening', 'good afternoon', 'whats up', 'yo'],
    response: () =>
      `Hey there! 👋 I'm Somnath's AI assistant. I know everything about his CV — skills, projects, education, certifications, and more. Ask me anything!`,
  },
  {
    id: 'who',
    keywords: ['who', 'about', 'yourself', 'tell me about', 'introduce', 'who is somnath', 'who are you', 'about somnath', 'describe'],
    response: () =>
      `**${profile.firstName} ${profile.lastName}** — ${profile.role}\n\n${bio.join('\n\n')}\n\n📍 ${profile.location}\n🎓 ${profile.school}`,
  },
  {
    id: 'contact',
    keywords: ['contact', 'email', 'phone', 'reach', 'connect', 'get in touch', 'mail', 'number', 'call'],
    response: () =>
      `📧 **Email:** ${profile.email}\n📱 **Phone:** ${profile.phone}\n🔗 **GitHub:** [${profile.links.github}](${profile.links.github})\n🔗 **LinkedIn:** [${profile.links.linkedin}](${profile.links.linkedin})`,
  },
  {
    id: 'resume',
    keywords: ['resume', 'cv', 'curriculum', 'download', 'pdf'],
    response: () =>
      `You can download Somnath's résumé here: [📄 Resume PDF](${profile.resume})`,
  },
  {
    id: 'education',
    keywords: ['education', 'college', 'university', 'degree', 'school', 'btech', 'lpu', 'cgpa', 'gpa', 'study', 'studying', 'matriculation', 'intermediate', 'dav', 'qualification', 'academic'],
    response: () => {
      const eduEpochs = epochs.filter(e => e.kind === 'edu')
      const lines = eduEpochs.map(e => `• **${e.title}** — ${e.where} _(${e.when})_`)
      return `🎓 **Education**\n\n${lines.join('\n')}\n\nCurrent CGPA: **${stats[0].value}**`
    },
  },
  {
    id: 'skills_all',
    keywords: ['skills', 'technologies', 'tech stack', 'what can you do', 'tools', 'languages', 'frameworks', 'libraries', 'proficient', 'know', 'abilities', 'expertise', 'competencies'],
    response: () => {
      const grouped = skillGroups.map(g => {
        const items = skills.filter(s => s.group === g.id).sort((a, b) => b.weight - a.weight)
        return `**${g.label}:** ${items.map(s => `${s.name} (${Math.round(s.weight * 100)}%)`).join(', ')}`
      })
      return `🛠️ **Skills Overview**\n\n${grouped.join('\n\n')}`
    },
  },
  {
    id: 'python',
    keywords: ['python', 'python programming'],
    response: () =>
      `🐍 **Python** is Somnath's strongest language (94% proficiency). He uses it extensively for ML projects — from training Random Forest classifiers with Scikit-learn to building Generative AI pipelines with Flask, Manim, and the Gemini API.`,
  },
  {
    id: 'cpp',
    keywords: ['c++', 'cpp', 'c plus plus', 'c programming'],
    response: () =>
      `⚡ **C/C++** — 82% proficiency. Somnath has an Infosys certification in "Programming Using C++" (Aug 2025). He applies it for DSA and performance-critical code.`,
  },
  {
    id: 'java',
    keywords: ['java', 'java programming'],
    response: () =>
      `☕ **Java** — 74% proficiency. Certified in "Programming using Java" from Neocolab (May 2026). Used for object-oriented design and Android development.`,
  },
  {
    id: 'ml_ai',
    keywords: ['machine learning', 'ml', 'ai', 'artificial intelligence', 'deep learning', 'neural network', 'model', 'training'],
    response: () =>
      `🤖 **AI/ML Expertise**\n\n• **Audio Processing** (88%) — trained on 11,704 real-world audio clips\n• **Generative AI** (84%) — built Manimax using Gemini API\n• **Large Language Models** (78%) — experienced with LLM integration\n• **Computer Vision** (70%) — worked with OpenCV\n\nKey libraries: Scikit-learn, PyTorch, TensorFlow, Librosa, NumPy/Pandas`,
  },
  {
    id: 'projects_all',
    keywords: ['projects', 'work', 'portfolio', 'experiments', 'what have you built', 'built', 'build', 'made', 'created'],
    response: () => {
      const feats = featured.map(p => `🔬 **${p.title}** _(${p.date})_ — ${p.summary}`)
      const sides = sketches.map(s => `📝 **${s.title}** — ${s.note}`)
      return `**Featured Projects:**\n\n${feats.join('\n\n')}\n\n**Side Projects:**\n\n${sides.join('\n')}`
    },
  },
  {
    id: 'manimax',
    keywords: ['manimax', 'animated', 'explainer', 'manim', 'gemini', 'video generation', 'lesson'],
    response: () => {
      const p = featured[0]
      return `🎬 **${p.title}** _(${p.date})_\n${p.kicker}\n\n${p.summary}\n\n${p.points.map(pt => `• ${pt}`).join('\n')}\n\n**Stack:** ${p.stack.join(', ')}\n🔗 [GitHub Repo](${p.repo})`
    },
  },
  {
    id: 'drone',
    keywords: ['drone', 'acoustic', 'detection', 'audio', 'microphone', 'radar', 'random forest', 'mfcc', 'spectrogram', 'librosa'],
    response: () => {
      const p = featured[1]
      return `🛩️ **${p.title}** _(${p.date})_\n${p.kicker}\n\n${p.summary}\n\n${p.points.map(pt => `• ${pt}`).join('\n')}\n\n**Stack:** ${p.stack.join(', ')}\n🔗 [GitHub Repo](${p.repo})`
    },
  },
  {
    id: 'shelf',
    keywords: ['shelf', 'music', 'song', 'songs', 'recommender', 'recommendation', 'playlist', 'semantic id', 'qwen', 'lora', 'fine tune', 'fine tuned', 'llm', 'faiss', 'beam search', 'prefix tree', 'discover', 'familiar', 'ollama', 'mood'],
    response: () => {
      const p = featured.find(f => f.id === 'shelf')
      return `🎧 **${p.title}**\n${p.kicker}\n\n${p.summary}\n\n${p.points.map(pt => `• ${pt}`).join('\n')}\n\n**Stack:** ${p.stack.join(', ')}\n🔗 [Live prototype](${p.demo})`
    },
  },
  {
    id: 'certifications',
    keywords: ['certification', 'certificate', 'certified', 'infosys', 'neocolab', 'udemy', 'course'],
    response: () => {
      const certs = epochs.filter(e => e.kind === 'cert')
      const lines = certs.map(e => `🏅 **${e.title}** — ${e.where} _(${e.when})_`)
      return `**Certifications:**\n\n${lines.join('\n')}`
    },
  },
  {
    id: 'experience',
    keywords: ['experience', 'work experience', 'internship', 'job', 'career', 'professional', 'training', 'devops', 'docker', 'summer'],
    response: () => {
      const trainEpochs = epochs.filter(e => e.kind === 'train')
      const lines = trainEpochs.map(e => `💼 **${e.title}** — ${e.where} _(${e.when})_`)
      return `**Training & Experience:**\n\n${lines.join('\n')}\n\n**Extracurriculars:**\n${offPolicy.map(o => `• **${o.title}** — ${o.body}`).join('\n')}`
    },
  },
  {
    id: 'extracurricular',
    keywords: ['extracurricular', 'hackathon', 'town therapy', 'civic', 'volunteer', 'activities', 'clubs', 'hobbies', 'beyond', 'outside'],
    response: () =>
      offPolicy.map(o => `🌟 **${o.title}**\n${o.body}`).join('\n\n'),
  },
  {
    id: 'location',
    keywords: ['location', 'where', 'city', 'state', 'live', 'based', 'from', 'hazaribagh', 'jharkhand', 'phagwara', 'punjab'],
    response: () =>
      `📍 **Location:** ${profile.location}\n🕐 **Timezone:** ${profile.timezone}`,
  },
  {
    id: 'github',
    keywords: ['github', 'repository', 'repos', 'open source', 'code', 'source code'],
    response: () =>
      `🐙 **GitHub:** [${profile.links.github}](${profile.links.github})\n\nNotable repositories:\n${[...featured, ...sketches].filter(p => p.repo).map(p => `• [${p.title}](${p.repo})`).join('\n')}`,
  },
  {
    id: 'linkedin',
    keywords: ['linkedin', 'professional network', 'profile'],
    response: () =>
      `🔗 **LinkedIn:** [${profile.links.linkedin}](${profile.links.linkedin})`,
  },
  {
    id: 'stats',
    keywords: ['stats', 'numbers', 'achievements', 'accuracy', 'cgpa', 'highlights', 'metrics'],
    response: () => {
      const lines = stats.map(s => `• **${s.value}${s.suffix}** ${s.label}`)
      return `📊 **Key Stats:**\n\n${lines.join('\n')}`
    },
  },
  {
    id: 'strength',
    keywords: ['strength', 'strongest', 'best at', 'good at', 'specialization', 'specialty'],
    response: () =>
      `Somnath's core strengths lie at the intersection of **signal processing** and **storytelling with AI**:\n\n• 🎯 Audio ML — trained on 11,704 field recordings, 97.3% drone detection accuracy\n• 🎬 Generative AI — built end-to-end pipelines turning text into narrated animated lessons\n• 💰 Cost-conscious engineering — built a complete detection unit at ₹7,300 (80× cheaper than radar)`,
  },
  {
    id: 'hire',
    keywords: ['hire', 'recruit', 'intern', 'internship', 'opportunity', 'available', 'open to', 'looking for'],
    response: () =>
      `✅ Somnath is **open to ML internships for 2026–27**!\n\n📧 Reach out: ${profile.email}\n📱 Call: ${profile.phone}\n🔗 [LinkedIn](${profile.links.linkedin})\n📄 [Download Résumé](${profile.resume})`,
  },
  {
    id: 'dime',
    keywords: ['dime', 'productivity', 'laptop hours', 'time tracking'],
    response: () => {
      const s = sketches[0]
      return `⏱️ **${s.title}** — ${s.note}\n_${s.tag}_\n🔗 [GitHub](${s.repo})`
    },
  },
  {
    id: 'flood',
    keywords: ['flood', 'flood management', 'disaster', 'relief', 'early warning'],
    response: () => {
      const s = sketches[1]
      return `🌊 **${s.title}** — ${s.note}\n_${s.tag}_\n🔗 [GitHub](${s.repo})`
    },
  },
  {
    id: 'piano',
    keywords: ['piano', 'keyboard', 'playable'],
    response: () => {
      const s = sketches[2]
      return `🎹 **${s.title}** — ${s.note}\n_${s.tag}_\n🔗 [GitHub](${s.repo})`
    },
  },
  {
    id: 'devops_project',
    keywords: ['devops lab', 'devops', 'ci cd', 'container'],
    response: () => {
      const s = sketches[3]
      return `🐳 **${s.title}** — ${s.note}\n_${s.tag}_\n🔗 [GitHub](${s.repo})`
    },
  },
  {
    id: 'age',
    keywords: ['age', 'how old', 'born', 'birthday', 'year of birth'],
    response: () =>
      `Based on the timeline: Somnath completed matriculation in March 2022 and started B.Tech in July 2024, making him a third-year undergraduate student currently.`,
  },
]

// ─── Suggested questions ──────────────────────────────────────────────────
export const suggestedQuestions = [
  'Who is Somnath?',
  'What are his top skills?',
  'Tell me about the drone project',
  'What is Manimax?',
  'Show me his education',
  'Is he open for internships?',
  'What certifications does he have?',
  'How can I contact him?',
]

// ─── Query engine ──────────────────────────────────────────────────────
export function queryCV(userInput) {
  if (!userInput || !userInput.trim()) {
    return `Please ask me something about Somnath! For example: "${suggestedQuestions[Math.floor(Math.random() * suggestedQuestions.length)]}"`
  }

  let bestEntry = null
  let bestScore = 0

  for (const entry of knowledgeBase) {
    const score = matchScore(userInput, entry.keywords)
    if (score > bestScore) {
      bestScore = score
      bestEntry = entry
    }
  }

  if (bestEntry && bestScore >= 2) {
    return bestEntry.response()
  }

  // Fallback: fuzzy search across all data
  const q = normalize(userInput)

  // Search in skills
  const matchedSkill = skills.find(s => q.includes(normalize(s.name)))
  if (matchedSkill) {
    const group = skillGroups.find(g => g.id === matchedSkill.group)
    return `**${matchedSkill.name}** — Category: ${group?.label || 'General'}\nProficiency: ${Math.round(matchedSkill.weight * 100)}%`
  }

  // Search in projects
  const matchedProject = [...featured, ...sketches].find(p => q.includes(normalize(p.title)))
  if (matchedProject) {
    return `**${matchedProject.title}** — ${matchedProject.summary || matchedProject.note}\n🔗 [GitHub](${matchedProject.repo})`
  }

  return `🤔 I'm not sure about that one. I only know about Somnath's CV — try asking about his **skills**, **projects**, **education**, **certifications**, or **experience**!\n\nSuggested: _"${suggestedQuestions[Math.floor(Math.random() * suggestedQuestions.length)]}"_`
}
