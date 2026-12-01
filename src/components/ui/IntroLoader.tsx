import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { businessInfo } from '../../config/business'
import { galleryImages } from '../../data/gallery'

const SESSION_KEY = 'viva-stil-intro-seen'

const WORDS = businessInfo.tagline
  .split('.')
  .map((w) => w.trim())
  .filter(Boolean)
  .map((w) => `${w}.`)

type Phase = 'words' | 'brand' | 'split' | 'gone'

function hasSeenIntro() {
  if (typeof window === 'undefined') return true
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function markIntroSeen() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    /* ignore */
  }
}

function ImageColumn({
  images,
  side,
  active,
}: {
  images: { src: string; alt: string }[]
  side: 'left' | 'right'
  active: boolean
}) {
  const doubled = [...images, ...images]
  return (
    <div
      className={[
        'pointer-events-none absolute top-0 hidden h-full w-[28%] overflow-hidden sm:block md:w-[30%]',
        side === 'left' ? 'left-3 md:left-6' : 'right-3 md:right-6',
      ].join(' ')}
      aria-hidden
    >
      <motion.div
        className="flex flex-col gap-3 py-4"
        initial={{ y: side === 'left' ? '20%' : '-40%' }}
        animate={
          active
            ? { y: side === 'left' ? ['20%', '-55%'] : ['-40%', '15%'] }
            : { y: side === 'left' ? '20%' : '-40%' }
        }
        transition={
          active
            ? {
                duration: side === 'left' ? 7.5 : 8.5,
                ease: 'linear',
                repeat: Infinity,
              }
            : { duration: 0.6 }
        }
      >
        {doubled.map((img, i) => (
          <div
            key={`${side}-${img.src}-${i}`}
            className="overflow-hidden border border-line/60 bg-elevated shadow-[var(--shadow-lift)]"
            style={{
              aspectRatio: i % 3 === 0 ? '3/4' : i % 3 === 1 ? '4/5' : '1/1',
            }}
          >
            <img
              src={img.src}
              alt=""
              className="h-full w-full object-cover opacity-90"
              draggable={false}
              loading="eager"
            />
          </div>
        ))}
      </motion.div>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-bg to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-bg to-transparent" />
    </div>
  )
}

export function IntroLoader() {
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<Phase>(() =>
    hasSeenIntro() ? 'gone' : 'words',
  )
  const [wordIndex, setWordIndex] = useState(-1)

  const leftImages = useMemo(
    () =>
      galleryImages.slice(0, 5).map((g) => ({ src: g.src, alt: g.alt })),
    [],
  )
  const rightImages = useMemo(
    () =>
      galleryImages.slice(5, 10).map((g) => ({ src: g.src, alt: g.alt })),
    [],
  )

  // Dacă reduced motion se detectează după mount, sare peste intro
  useEffect(() => {
    if (reduced && phase !== 'gone') {
      markIntroSeen()
      setPhase('gone')
    }
  }, [reduced, phase])

  // Blochează scroll în timpul intro
  useEffect(() => {
    if (phase === 'gone') return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [phase])

  // Sequencer
  useEffect(() => {
    if (phase === 'gone' || reduced) return

    const timers: number[] = []

    if (phase === 'words') {
      // cuvinte pe rând
      WORDS.forEach((_, i) => {
        timers.push(
          window.setTimeout(() => setWordIndex(i), 280 + i * 520),
        )
      })
      timers.push(
        window.setTimeout(() => {
          setPhase('brand')
        }, 280 + WORDS.length * 520 + 700),
      )
    }

    if (phase === 'brand') {
      timers.push(
        window.setTimeout(() => {
          setPhase('split')
        }, 2800),
      )
    }

    if (phase === 'split') {
      timers.push(
        window.setTimeout(() => {
          markIntroSeen()
          setPhase('gone')
        }, 900),
      )
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [phase, reduced])

  if (phase === 'gone') return null

  const showBrand = phase === 'brand' || phase === 'split'
  const splitting = phase === 'split'

  return (
    <div
      className="fixed inset-0 z-[200]"
      role="dialog"
      aria-modal="true"
      aria-label="Introducere Viva Stil"
      aria-live="polite"
    >
      {/* Jumătăți pentru split */}
      <motion.div
        className="absolute inset-y-0 left-0 w-1/2 overflow-hidden bg-bg"
        animate={splitting ? { x: '-100%' } : { x: 0 }}
        transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
      >
        <div className="relative h-full w-[200%]">
          <IntroStage
            phase={phase}
            wordIndex={wordIndex}
            showBrand={showBrand}
            leftImages={leftImages}
            rightImages={rightImages}
          />
        </div>
      </motion.div>

      <motion.div
        className="absolute inset-y-0 right-0 w-1/2 overflow-hidden bg-bg"
        animate={splitting ? { x: '100%' } : { x: 0 }}
        transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
      >
        <div className="relative right-0 h-full w-[200%] -translate-x-1/2">
          <IntroStage
            phase={phase}
            wordIndex={wordIndex}
            showBrand={showBrand}
            leftImages={leftImages}
            rightImages={rightImages}
          />
        </div>
      </motion.div>

      {/* Linie mediană subtilă înainte de split */}
      <motion.div
        className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-px -translate-x-1/2 bg-champagne/30"
        initial={{ scaleY: 0, opacity: 0 }}
        animate={
          showBrand && !splitting
            ? { scaleY: 1, opacity: 1 }
            : { scaleY: 0, opacity: 0 }
        }
        transition={{ duration: 0.5 }}
        aria-hidden
      />
    </div>
  )
}

function IntroStage({
  phase,
  wordIndex,
  showBrand,
  leftImages,
  rightImages,
}: {
  phase: Phase
  wordIndex: number
  showBrand: boolean
  leftImages: { src: string; alt: string }[]
  rightImages: { src: string; alt: string }[]
}) {
  return (
    <div className="relative flex h-full w-screen flex-col items-center justify-center bg-bg px-6">
      {/* accent ambiental */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(ellipse 60% 40% at 50% 45%, color-mix(in srgb, var(--color-champagne) 22%, transparent), transparent 70%)',
        }}
        aria-hidden
      />

      <ImageColumn images={leftImages} side="left" active={showBrand} />
      <ImageColumn images={rightImages} side="right" active={showBrand} />

      <div className="relative z-20 flex min-h-[8rem] flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait">
          {phase === 'words' ? (
            <motion.div
              key="words"
              className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:gap-x-5"
              exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
              transition={{ duration: 0.45 }}
            >
              {WORDS.map((word, i) => (
                <motion.span
                  key={word}
                  className="font-display text-3xl font-medium tracking-wide text-text sm:text-5xl md:text-6xl"
                  initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
                  animate={
                    i <= wordIndex
                      ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                      : { opacity: 0.12, y: 10, filter: 'blur(4px)' }
                  }
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
              ))}
            </motion.div>
          ) : null}

          {showBrand ? (
            <motion.div
              key="brand"
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 28, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="mb-3 text-[0.65rem] font-medium uppercase tracking-[0.32em] text-champagne-soft sm:text-[0.7rem]">
                Salon de frumusețe
              </p>
              <p className="font-display text-5xl font-semibold leading-none tracking-[0.18em] text-text sm:text-6xl md:text-7xl">
                VIVA
              </p>
              <div className="my-3 flex w-40 items-center gap-2 text-champagne sm:w-52">
                <span className="h-px flex-1 bg-champagne/70" />
                <span className="text-[0.65rem] tracking-[0.2em]">✦</span>
                <span className="h-px flex-1 bg-champagne/70" />
              </div>
              <p className="text-sm font-semibold uppercase tracking-[0.5em] text-champagne sm:text-base">
                Stil
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {phase === 'words' ? (
        <motion.p
          className="absolute bottom-10 left-0 right-0 text-center text-[0.65rem] uppercase tracking-[0.28em] text-muted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ delay: 0.4 }}
        >
          {businessInfo.city}
        </motion.p>
      ) : null}
    </div>
  )
}
