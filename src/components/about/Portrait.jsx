import { useState } from 'react'
import { motion } from 'motion/react'
import { profile } from '../../data/profile'

// Shows /images/portrait.jpg if present; otherwise a generated placeholder
// (concentric "sound rings" + initials) so the layout never looks broken.
function Placeholder() {
  const rings = Array.from({ length: 14 }, (_, i) => i)
  return (
    <svg className="portrait__ph" viewBox="0 0 300 380" role="img" aria-label="Portrait placeholder">
      <rect width="300" height="380" fill="#fff" />
      {rings.map((i) => (
        <motion.circle
          key={i}
          cx="150"
          cy="190"
          r={14 + i * 13}
          initial={{ r: 14 + i * 13 }}
          fill="none"
          stroke={i % 4 === 0 ? '#ff3d00' : '#0b0b0c'}
          strokeOpacity={i % 4 === 0 ? 0.9 : 0.14}
          strokeWidth={i % 4 === 0 ? 1.6 : 1}
          strokeDasharray={i % 2 ? '2 5' : undefined}
          animate={{ r: [14 + i * 13, 18 + i * 13, 14 + i * 13] }}
          transition={{ duration: 3, delay: i * 0.12, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      <text
        x="150"
        y="214"
        textAnchor="middle"
        fontFamily="Anybody, sans-serif"
        fontWeight="900"
        fontSize="84"
        style={{ fontVariationSettings: "'wdth' 60" }}
        fill="#0b0b0c"
      >
        {profile.initials}
      </text>
      <text x="16" y="364" fontFamily="Martian Mono, monospace" fontSize="9" fill="#8a8b91">
        portrait.jpg · pending upload
      </text>
    </svg>
  )
}

export default function Portrait() {
  const [ok, setOk] = useState(true)

  return (
    <figure className="portrait" data-hot>
      <div className="portrait__frame">
        {ok ? (
          <img
            src={profile.portrait}
            alt={`${profile.firstName} ${profile.lastName}`}
            onError={() => setOk(false)}
            loading="lazy"
          />
        ) : (
          <Placeholder />
        )}
        <span className="portrait__scan" />
      </div>
      <figcaption className="mono portrait__cap">
        <span>subject: {profile.firstName.toLowerCase()}_kumar</span>
        <span>class: human · p=0.999</span>
      </figcaption>
      <span className="portrait__box" aria-hidden="true">
        <span className="mono">human 0.999</span>
      </span>
    </figure>
  )
}
