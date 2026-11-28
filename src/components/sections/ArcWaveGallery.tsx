import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { galleryImages } from '../../data/gallery'
import { usePrefersReducedMotion } from '../../hooks/useMotion'
import { FadeIn } from '../ui/Motion'
import { SectionHeading } from '../ui/SectionHeading'

const ITEMS = galleryImages.slice(0, 12)
const COUNT = ITEMS.length
const STEP = 360 / COUNT

type StageMetrics = {
  radius: number
  cardW: number
  cardH: number
  stageH: number
  perspective: number
  tiltX: number
  dragFactor: number
  compact: boolean
}

function metricsForWidth(width: number): StageMetrics {
  const w = Math.max(280, width)

  if (w < 480) {
    // Rază mai mare → cardurile nu se lipesc în „fâșii”; stage mai înalt ca să nu taie poza.
    const cardW = Math.round(Math.min(100, w * 0.255))
    const cardH = Math.round(cardW * 1.36)
    const radius = Math.round(Math.min(220, w * 0.54))
    return {
      radius,
      cardW,
      cardH,
      stageH: Math.round(cardH + 100),
      perspective: 780,
      tiltX: 3,
      dragFactor: 0.38,
      compact: true,
    }
  }

  if (w < 768) {
    const cardW = 132
    const cardH = 176
    const radius = Math.round(Math.min(260, w * 0.38))
    return {
      radius,
      cardW,
      cardH,
      stageH: cardH + 96,
      perspective: 860,
      tiltX: 5,
      dragFactor: 0.28,
      compact: false,
    }
  }

  return {
    radius: 420,
    cardW: 168,
    cardH: 224,
    stageH: 384,
    perspective: 1100,
    tiltX: 8,
    dragFactor: 0.22,
    compact: false,
  }
}

export function ArcWaveGallery() {
  const reduced = usePrefersReducedMotion()
  const [rotation, setRotation] = useState(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const [metrics, setMetrics] = useState<StageMetrics>(() =>
    metricsForWidth(typeof window !== 'undefined' ? window.innerWidth : 1024),
  )

  const rotationRef = useRef(0)
  const velocityRef = useRef(0)
  const dragRef = useRef<{ active: boolean; lastX: number }>({
    active: false,
    lastX: 0,
  })
  const rafRef = useRef<number | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const metricsRef = useRef(metrics)
  metricsRef.current = metrics

  const setRotationBoth = useCallback((value: number) => {
    rotationRef.current = value
    setRotation(value)
  }, [])

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return

    const update = () => {
      const next = metricsForWidth(el.clientWidth || window.innerWidth)
      setMetrics((prev) =>
        prev.radius === next.radius &&
        prev.cardW === next.cardW &&
        prev.stageH === next.stageH &&
        prev.compact === next.compact
          ? prev
          : next,
      )
    }

    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (reduced) return

    const tick = () => {
      if (!dragRef.current.active && hovered === null) {
        velocityRef.current *= 0.95
        const next = rotationRef.current + 0.08 + velocityRef.current
        setRotationBoth(next)
      }
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [hovered, reduced, setRotationBoth])

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (reduced) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { active: true, lastX: e.clientX }
    setDragging(true)
    velocityRef.current = 0
    setHovered(null)
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return
    const dx = e.clientX - dragRef.current.lastX
    dragRef.current.lastX = e.clientX
    const delta = dx * metricsRef.current.dragFactor
    velocityRef.current = delta
    setRotationBoth(rotationRef.current + delta)
  }

  function endDrag(e: ReactPointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    setDragging(false)
  }

  useEffect(() => {
    const el = stageRef.current
    if (!el || reduced) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = (e.deltaY + e.deltaX) * 0.08
      velocityRef.current = delta
      setRotationBoth(rotationRef.current + delta)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [reduced, setRotationBoth])

  const frontIndex =
    ((Math.round(-rotation / STEP) % COUNT) + COUNT) % COUNT

  const { radius, cardW, cardH, stageH, perspective, tiltX, compact } =
    metrics

  return (
    <section
      id="atmosfera-galerie"
      className="overflow-hidden border-t border-line bg-elevated py-20 sm:py-24 lg:py-32"
      aria-labelledby="arc-wave-title"
    >
      {/* Fundal opac + z-index: textul rămâne deasupra proiecției 3D */}
      <div className="relative z-20 bg-elevated px-5 pb-6 sm:px-8 sm:pb-10 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <FadeIn>
            <SectionHeading
              eyebrow="Atmosferă"
              title="Momente din studio."
              subtitle={
                compact
                  ? undefined
                  : 'Rotește tamburul — poze din galeria Viva Stil, pe un arc 3D.'
              }
              className="mb-0"
            />
          </FadeIn>
        </div>
      </div>

      {/* Clip separat de preserve-3d — altfel overflow e ignorat pe cilindru */}
      <div
        className="relative z-0 mx-auto w-full max-w-5xl overflow-hidden [transform:translateZ(0)]"
        style={{ height: stageH }}
      >
        <div
          ref={stageRef}
          className={[
            'absolute inset-0 touch-none select-none',
            dragging ? 'cursor-grabbing' : 'cursor-grab',
          ].join(' ')}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          role="region"
          aria-roledescription="carousel"
          aria-label="Galerie pe arc 3D"
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-8 bg-gradient-to-b from-elevated to-transparent sm:h-14"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-gradient-to-t from-elevated to-transparent sm:h-16"
            aria-hidden
          />

          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              perspective: `${perspective}px`,
              perspectiveOrigin: '50% 50%',
            }}
          >
            <div
              className="relative"
              style={{
                width: cardW,
                height: cardH,
                transformStyle: 'preserve-3d',
                transform: `rotateX(${tiltX}deg) rotateY(${rotation}deg)`,
              }}
            >
              {ITEMS.map((item, index) => {
                const angle = index * STEP
                const isHovered = !compact && hovered === index
                const rel =
                  ((((index - frontIndex) % COUNT) + COUNT) % COUNT)
                const dist = Math.min(rel, COUNT - rel)
                const opacity = Math.max(0.3, 1 - dist * 0.22)
                const brightness = Math.max(0.55, 1 - dist * 0.12)

                return (
                  <figure
                    key={item.id}
                    className="absolute left-0 top-0 overflow-hidden border border-line bg-surface shadow-[var(--shadow-lift)]"
                    style={{
                      width: cardW,
                      height: cardH,
                      transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                      transformStyle: 'preserve-3d',
                      opacity,
                      filter: `brightness(${brightness})`,
                      zIndex: isHovered ? 20 : 10 - dist,
                      boxShadow: isHovered
                        ? '0 0 0 1px rgba(201, 169, 110, 0.65)'
                        : undefined,
                      backfaceVisibility: 'hidden',
                    }}
                    onPointerEnter={() => {
                      if (!compact) setHovered(index)
                    }}
                    onPointerLeave={() => setHovered(null)}
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      className="h-full w-full object-cover"
                      draggable={false}
                      loading="lazy"
                      sizes={`${cardW}px`}
                    />
                  </figure>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <p className="relative z-10 mx-auto mt-4 max-w-sm px-5 text-center text-xs leading-relaxed text-muted sm:mt-6 sm:max-w-md">
        {compact
          ? 'Trage lateral ca să rotești galeria.'
          : 'Trage orizontal — treci peste o poză ca să o oprești.'}
      </p>
    </section>
  )
}
