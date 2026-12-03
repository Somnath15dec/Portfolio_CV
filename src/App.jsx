import { AnimatePresence } from 'motion/react'
import { useCallback, useState } from 'react'
import About from './components/about/About'
import Beyond from './components/beyond/Beyond'
import Cursor from './components/chrome/Cursor'
import Intro from './components/chrome/Intro'
import Marquee from './components/chrome/Marquee'
import Nav from './components/chrome/Nav'
import Contact from './components/contact/Contact'
import Hero from './components/hero/Hero'
import Journey from './components/journey/Journey'
import Skills from './components/skills/Skills'
import Work from './components/work/Work'
import { useSmoothScroll } from './hooks/useSmoothScroll'

export default function App() {
  const [booted, setBooted] = useState(false)
  const done = useCallback(() => setBooted(true), [])
  useSmoothScroll(booted)

  return (
    <>
      <AnimatePresence>{!booted && <Intro key="intro" onDone={done} />}</AnimatePresence>
      <Cursor />
      <Nav />
      <main>
        {booted && (
          <>
            <Hero />
            <Marquee />
            <About />
            <Work />
            <Skills />
            <Journey />
            <Beyond />
            <Contact />
          </>
        )}
      </main>
    </>
  )
}
