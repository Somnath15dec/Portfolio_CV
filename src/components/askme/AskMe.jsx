import { motion, AnimatePresence } from 'motion/react'
import { useState, useRef, useEffect, useCallback } from 'react'
import { queryCV, suggestedQuestions } from '../../data/cvKnowledge'
import './AskMe.css'

// Simple markdown-ish renderer for bold, italic, links, and line breaks
function renderMarkdown(text) {
  const parts = []
  let key = 0

  // Split by newlines first
  const lines = text.split('\n')

  lines.forEach((line, lineIdx) => {
    if (lineIdx > 0) parts.push(<br key={`br-${key++}`} />)

    // Process inline markdown
    const regex = /(\*\*(.+?)\*\*)|(_(.+?)_)|(\[(.+?)\]\((.+?)\))/g
    let lastIndex = 0
    let match

    while ((match = regex.exec(line)) !== null) {
      // Text before match
      if (match.index > lastIndex) {
        parts.push(<span key={key++}>{line.slice(lastIndex, match.index)}</span>)
      }

      if (match[1]) {
        // Bold
        parts.push(<strong key={key++}>{match[2]}</strong>)
      } else if (match[3]) {
        // Italic
        parts.push(<em key={key++}>{match[4]}</em>)
      } else if (match[5]) {
        // Link
        parts.push(
          <a key={key++} href={match[7]} target="_blank" rel="noreferrer" className="askme__link">
            {match[6]}
          </a>
        )
      }

      lastIndex = match.index + match[0].length
    }

    if (lastIndex < line.length) {
      parts.push(<span key={key++}>{line.slice(lastIndex)}</span>)
    }
  })

  return parts
}

// Typing animation component
function TypeWriter({ text, onDone }) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)
  const iRef = useRef(0)

  useEffect(() => {
    setDisplayed('')
    setDone(false)
    iRef.current = 0

    const id = setInterval(() => {
      iRef.current++
      if (iRef.current >= text.length) {
        setDisplayed(text)
        setDone(true)
        onDone?.()
        clearInterval(id)
      } else {
        setDisplayed(text.slice(0, iRef.current))
      }
    }, 12)

    return () => clearInterval(id)
  }, [text, onDone])

  return <>{done ? renderMarkdown(displayed) : displayed}</>
}

const INITIAL_MSG = {
  role: 'ai',
  text: "Hey! I'm **Somnath's AI** 🧠 — trained on his entire CV. Ask me about his skills, projects, education, or anything else!",
}

export default function AskMe() {
  const [messages, setMessages] = useState([INITIAL_MSG])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesRef = useRef(null)

  const scrollToBottom = useCallback(() => {
    const el = messagesRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const handleSend = useCallback(
    (text) => {
      const query = (text || input).trim()
      if (!query || isTyping) return

      const userMsg = { role: 'user', text: query }
      setMessages((prev) => [...prev, userMsg])
      setInput('')
      setIsTyping(true)

      // Simulate "thinking" delay
      setTimeout(() => {
        const answer = queryCV(query)
        setMessages((prev) => [...prev, { role: 'ai', text: answer }])
        setIsTyping(false)
      }, 400 + Math.random() * 600)
    },
    [input, isTyping]
  )

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="askme__panel">
      {/* Header */}
      <div className="askme__header">
        <div className="askme__header-left">
          <div className="askme__avatar">
            <span>SK</span>
            <span className="askme__avatar-dot" />
          </div>
          <div>
            <p className="askme__header-title">Somnath's AI</p>
            <p className="askme__header-sub mono">cv-model v1.0 · online</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="askme__messages" ref={messagesRef}>
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            className={`askme__bubble askme__bubble--${msg.role}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {msg.role === 'ai' && i === messages.length - 1 && i > 0 ? (
              <TypeWriter text={msg.text} onDone={scrollToBottom} />
            ) : (
              renderMarkdown(msg.text)
            )}
          </motion.div>
        ))}

        {isTyping && (
          <motion.div
            className="askme__bubble askme__bubble--ai askme__typing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <span className="askme__dot" />
            <span className="askme__dot" />
            <span className="askme__dot" />
          </motion.div>
        )}
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="askme__suggestions">
          {suggestedQuestions.slice(0, 4).map((q) => (
            <button
              key={q}
              className="askme__chip mono"
              onClick={() => handleSend(q)}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="askme__input-wrap">
        <input
          type="text"
          className="askme__input"
          placeholder="Ask about skills, projects, education…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isTyping}
          id="askme-input"
        />
        <button
          className="askme__send"
          onClick={() => handleSend()}
          disabled={!input.trim() || isTyping}
          aria-label="Send message"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </div>
  )
}
