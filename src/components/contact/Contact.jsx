import { motion } from 'motion/react'
import { useState } from 'react'
import { profile } from '../../data/profile'
import { scrollToId } from '../../hooks/useSmoothScroll'
import PluckString from './PluckString'
import './Contact.css'

const channels = [
  { label: 'GitHub', value: '@Somnath15dec', href: profile.links.github },
  { label: 'LinkedIn', value: 'in/-somnath-kumar', href: profile.links.linkedin },
  { label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}` },
  { label: 'Résumé', value: 'Download PDF', href: profile.resume },
]

export default function Contact() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard can be blocked (http, permissions): fall back to mail client.
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <section className="section contact" id="contact">
      <div className="grid-bg" />
      <div className="wrap">
        <p className="mono contact__label">
          <span>05</span> model.predict(you)
        </p>

        <motion.h2 className="contact__title" initial="hidden" whileInView="show" viewport={{ once: true }}>
          {['Let’s build', 'something that', '*listens.'].map((line, i) => (
            <span className="contact__mask" key={line}>
              <motion.span
                className="contact__line"
                variants={{ hidden: { y: '105%' }, show: { y: '0%' } }}
                transition={{ duration: 1, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                {line.startsWith('*') ? <em className="serif-i">{line.slice(1)}</em> : line}
              </motion.span>
            </span>
          ))}
        </motion.h2>

        <PluckString />
        <p className="contact__hint mono">↑ pluck the string</p>

        <div className="contact__mail">
          <a href={`mailto:${profile.email}`} className="contact__email">
            {profile.email}
          </a>
          <button className="btn" onClick={copy}>
            {copied ? 'Copied ✓' : 'Copy address'}
          </button>
        </div>

        <ul className="contact__grid">
          {channels.map((c) => (
            <li key={c.label}>
              <a href={c.href} target={c.href.startsWith('http') || c.href.endsWith('.pdf') ? '_blank' : undefined} rel="noreferrer">
                <span className="mono">{c.label}</span>
                <b>{c.value}</b>
                <span className="contact__arr" aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <footer className="wrap foot mono">
        <span>© {new Date().getFullYear()} Somnath Kumar</span>
        <span>Built with React, Motion &amp; a little Fourier analysis</span>
        <button onClick={() => scrollToId('top')}>Back to top ↑</button>
      </footer>
    </section>
  )
}
