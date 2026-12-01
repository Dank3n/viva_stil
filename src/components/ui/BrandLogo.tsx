import { useEffect, useRef, useState } from 'react'
import { businessInfo } from '../../config/business'
import { usePrefersReducedMotion } from '../../hooks/useMotion'

type BrandLogoProps = {
  className?: string
  heightClassName?: string
  /** Particle text (Scrolltide-style). Default true; footer can disable. */
  animated?: boolean
}

const COLOR_TEXT = '#f3eee7'
const COLOR_ACCENT = '#307858'
const COLOR_GLOW = '#4a9a78'

/** Lățime naturală față de înălțime — VIVA cu tracking are nevoie de spațiu orizontal. */
const LOGO_ASPECT = 2.45

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  homeX: number
  homeY: number
  size: number
  r: number
  g: number
  b: number
  phase: number
  freq: number
  delay: number
}

function parseHex(hex: string) {
  const h = hex.replace('#', '')
  return {
    r: Number.parseInt(h.slice(0, 2), 16),
    g: Number.parseInt(h.slice(2, 4), 16),
    b: Number.parseInt(h.slice(4, 6), 16),
  }
}

function drawLogoGlyph(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  ctx.clearRect(0, 0, width, height)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'

  // Padding intern generos — ascender-ele Cormorant + particulele nu se taie
  const padX = width * 0.05
  const padY = height * 0.14
  const innerW = width - padX * 2
  const innerH = height - padY * 2

  const vivaSize = innerH * 0.38
  const stilSize = innerH * 0.185
  const vivaY = padY + innerH * 0.24
  const midY = padY + innerH * 0.52
  const stilY = padY + innerH * 0.8

  ctx.fillStyle = COLOR_TEXT
  ctx.font = `600 ${vivaSize}px "Cormorant Garamond", Georgia, serif`

  // Măsoară VIVA + tracking, scalează dacă depășește lățimea
  const gapFactor = 0.14
  let vivaWidth = 0
  {
    const gap = vivaSize * gapFactor
    for (let i = 0; i < 4; i++) {
      vivaWidth += ctx.measureText('VIVA'[i]!).width
      if (i < 3) vivaWidth += gap
    }
  }
  const vivaScale = vivaWidth > innerW ? innerW / vivaWidth : 1
  const vivaDraw = vivaSize * vivaScale
  ctx.font = `600 ${vivaDraw}px "Cormorant Garamond", Georgia, serif`
  {
    let x = padX
    const gap = vivaDraw * gapFactor
    for (const ch of 'VIVA') {
      ctx.fillText(ch, x, vivaY)
      x += ctx.measureText(ch).width + gap
    }
  }

  ctx.strokeStyle = COLOR_ACCENT
  ctx.fillStyle = COLOR_ACCENT
  ctx.lineWidth = Math.max(1.15, height * 0.022)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const lineLeft = padX
  const lineRight = padX + Math.min(innerW, vivaDraw * 5.05 * vivaScale + (1 - vivaScale) * innerW)
  const usableRight = Math.max(lineRight, padX + innerW * 0.92)
  const gapL = lineLeft + (usableRight - lineLeft) * 0.38
  const gapR = lineLeft + (usableRight - lineLeft) * 0.58
  ctx.beginPath()
  ctx.moveTo(lineLeft, midY)
  ctx.lineTo(gapL, midY)
  ctx.moveTo(gapR, midY)
  ctx.lineTo(usableRight, midY)
  ctx.stroke()

  const cx = (gapL + gapR) / 2
  const r = innerH * 0.048
  ctx.beginPath()
  ctx.arc(cx - r * 0.15, midY - r * 1.05, r, 0, Math.PI * 2)
  ctx.arc(cx - r * 0.15, midY + r * 1.05, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(cx + r * 0.4, midY - r * 0.65)
  ctx.lineTo(cx + r * 2.8, midY)
  ctx.lineTo(cx + r * 0.4, midY + r * 0.65)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(cx + r * 2.8, midY)
  ctx.lineTo(cx + r * 4.6, midY - r * 1.45)
  ctx.lineTo(cx + r * 4.6, midY + r * 1.45)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = COLOR_ACCENT
  ctx.font = `600 ${stilSize}px "DM Sans", ui-sans-serif, system-ui, sans-serif`
  {
    let x = padX + stilSize * 0.04
    const gap = stilSize * 0.36
    for (const ch of 'STIL') {
      ctx.fillText(ch, x, stilY)
      x += ctx.measureText(ch).width + gap
    }
  }
}

function sampleParticles(
  width: number,
  height: number,
  dpr: number,
): Particle[] {
  const sample = document.createElement('canvas')
  sample.width = Math.max(1, Math.floor(width * dpr))
  sample.height = Math.max(1, Math.floor(height * dpr))
  const ctx = sample.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []

  ctx.scale(dpr, dpr)
  drawLogoGlyph(ctx, width, height)

  const { data } = ctx.getImageData(0, 0, sample.width, sample.height)
  const step = dpr >= 2 ? 4 : 3
  const particles: Particle[] = []
  const text = parseHex(COLOR_TEXT)
  const accent = parseHex(COLOR_ACCENT)

  for (let y = 0; y < sample.height; y += step) {
    for (let x = 0; x < sample.width; x += step) {
      const i = (y * sample.width + x) * 4
      const a = data[i + 3]
      if (a < 110) continue

      const pr = data[i]
      const pg = data[i + 1]
      const isAccent = pg > pr + 10
      const c = isAccent ? accent : text
      const homeX = x / dpr + (Math.random() - 0.5) * 0.6
      const homeY = y / dpr + (Math.random() - 0.5) * 0.6
      const angle = Math.random() * Math.PI * 2
      const scatter = 28 + Math.random() * 48

      particles.push({
        x: homeX + Math.cos(angle) * scatter,
        y: homeY + Math.sin(angle) * scatter,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        homeX,
        homeY,
        size: 1.05 + Math.random() * 0.9,
        r: c.r,
        g: c.g,
        b: c.b,
        phase: Math.random() * Math.PI * 2,
        freq: 0.8 + Math.random() * 1.6,
        delay: (homeX / width) * 0.55 + Math.random() * 0.35,
      })
    }
  }

  return particles
}

function StaticBrandMark({
  className,
  heightClassName,
}: {
  className?: string
  heightClassName?: string
}) {
  return (
    <span
      className={[
        'inline-flex flex-col items-start justify-center gap-1.5 py-0.5 text-text',
        heightClassName,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-hidden
    >
      <span className="font-display text-[1.65rem] font-semibold leading-none tracking-[0.2em] sm:text-[1.85rem]">
        VIVA
      </span>
      <svg
        viewBox="0 0 140 20"
        className="h-2.5 w-[7.25rem] shrink-0 text-champagne sm:h-3 sm:w-[8rem]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <line x1="4" y1="10" x2="52" y2="10" />
        <line x1="88" y1="10" x2="136" y2="10" />
        <g fill="currentColor" stroke="none">
          <circle cx="62" cy="6" r="3.2" />
          <circle cx="62" cy="14" r="3.2" />
          <path d="M65.2 7.2 78 10l-12.8 2.8c1.2-1.6 1.2-4 0-5.6z" />
          <path d="M78 10h8l8-5.5v11L86 10H78z" />
        </g>
      </svg>
      <span className="pl-0.5 text-[0.7rem] font-semibold uppercase leading-none tracking-[0.46em] text-champagne sm:text-[0.75rem]">
        Stil
      </span>
    </span>
  )
}

function ParticleBrandMark({
  className,
  heightClassName,
}: {
  className?: string
  heightClassName: string
}) {
  const wrapRef = useRef<HTMLSpanElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const mouseRef = useRef({
    x: -9999,
    y: -9999,
    tx: -9999,
    ty: -9999,
    vx: 0,
    vy: 0,
    active: false,
    strength: 0,
  })
  const rafRef = useRef<number | null>(null)
  const visibleRef = useRef(true)
  const startRef = useRef(0)
  const pulseRef = useRef(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let disposed = false
    const glow = parseHex(COLOR_GLOW)
    startRef.current = performance.now()

    const rebuild = async () => {
      try {
        await Promise.all([
          document.fonts.load('600 48px "Cormorant Garamond"'),
          document.fonts.load('600 20px "DM Sans"'),
          document.fonts.ready,
        ])
      } catch {
        await document.fonts.ready
      }
      if (disposed) return

      const cssH = wrap.clientHeight || 64
      const cssW = wrap.clientWidth || Math.round(cssH * LOGO_ASPECT)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.max(1, Math.floor(cssW * dpr))
      canvas.height = Math.max(1, Math.floor(cssH * dpr))
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const next = sampleParticles(cssW, cssH, dpr)
      // dacă sampling-ul eșuează (fonturi), nu ascunde logo-ul static
      if (next.length < 40) {
        particlesRef.current = []
        setReady(false)
        return
      }
      particlesRef.current = next
      startRef.current = performance.now()
      setReady(true)
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const m = mouseRef.current
      m.vx = x - m.tx
      m.vy = y - m.ty
      m.tx = x
      m.ty = y
      m.active = true
    }
    const onPointerLeave = () => {
      mouseRef.current.active = false
    }
    const onPointerEnter = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const m = mouseRef.current
      m.tx = e.clientX - rect.left
      m.ty = e.clientY - rect.top
      m.x = m.tx
      m.y = m.ty
      m.active = true
      pulseRef.current = 1
    }

    const tick = () => {
      if (disposed) return
      rafRef.current = requestAnimationFrame(tick)
      if (!visibleRef.current) return

      const w = canvas.clientWidth
      const h = canvas.clientHeight
      ctx.clearRect(0, 0, w, h)

      const now = performance.now()
      const elapsed = (now - startRef.current) / 1000
      const mouse = mouseRef.current

      const follow = mouse.active ? 0.28 : 0.12
      mouse.x += (mouse.tx - mouse.x) * follow
      mouse.y += (mouse.ty - mouse.y) * follow
      const targetStrength = mouse.active ? 1 : 0
      mouse.strength += (targetStrength - mouse.strength) * 0.14
      pulseRef.current *= 0.92

      const breathPulse = Math.max(0, Math.sin(elapsed * 1.35) - 0.72) * 3.2

      const particles = particlesRef.current
      const repelRadius = Math.max(48, h * 0.85)
      const springBase = 0.055
      const friction = 0.82

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]!

        const gather = Math.min(1, Math.max(0, (elapsed - p.delay * 0.45) / 0.7))
        const ease = gather < 1 ? 1 - Math.pow(1 - gather, 3) : 1

        if (mouse.strength > 0.02) {
          const dx = p.x - mouse.x
          const dy = p.y - mouse.y
          const dist = Math.hypot(dx, dy)
          if (dist < repelRadius && dist > 0.01) {
            const falloff = 1 - dist / repelRadius
            const force =
              falloff * falloff * (5.2 * mouse.strength + pulseRef.current * 4)
            const nx = dx / dist
            const ny = dy / dist
            p.vx += nx * force
            p.vy += ny * force
            p.vx += mouse.vx * 0.08 * falloff * mouse.strength
            p.vy += mouse.vy * 0.08 * falloff * mouse.strength
          }
        }

        const spring = springBase * (0.65 + ease * 0.55)
        p.vx += (p.homeX - p.x) * spring
        p.vy += (p.homeY - p.y) * spring

        const wave =
          Math.sin(now * 0.0032 * p.freq + p.phase + p.homeX * 0.045) *
          (0.045 + breathPulse * 0.08)
        const waveY =
          Math.cos(now * 0.0026 * p.freq + p.phase * 1.3) *
          (0.038 + breathPulse * 0.06)
        p.vx += wave
        p.vy += waveY

        if (breathPulse > 0.05 || pulseRef.current > 0.05) {
          const fromCenterX = p.homeX - w * 0.45
          const fromCenterY = p.homeY - h * 0.5
          const len = Math.hypot(fromCenterX, fromCenterY) || 1
          const push = (breathPulse * 0.35 + pulseRef.current * 1.8) / len
          p.vx += fromCenterX * push
          p.vy += fromCenterY * push
        }

        if (ease < 1) {
          p.vx *= 0.92
          p.vy *= 0.92
        }

        p.vx *= friction
        p.vy *= friction
        p.x += p.vx
        p.y += p.vy

        const speed = Math.hypot(p.vx, p.vy)
        const glowT = Math.min(1, speed * 0.42 + pulseRef.current * 0.35)
        const r = Math.round(p.r + (glow.r - p.r) * glowT)
        const g = Math.round(p.g + (glow.g - p.g) * glowT)
        const b = Math.round(p.b + (glow.b - p.b) * glowT)
        const alpha = (0.42 + glowT * 0.58) * Math.max(0.25, ease)

        if (glowT > 0.18) {
          ctx.beginPath()
          ctx.fillStyle = `rgba(${r},${g},${b},${0.12 + glowT * 0.22})`
          ctx.arc(p.x, p.y, p.size * (1.8 + glowT * 2.2), 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.beginPath()
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`
        ctx.arc(p.x, p.y, p.size * (1 + glowT * 0.55), 0, Math.PI * 2)
        ctx.fill()
      }

      mouse.vx *= 0.85
      mouse.vy *= 0.85
    }

    const ro = new ResizeObserver(() => {
      void rebuild()
    })
    ro.observe(wrap)

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry?.isIntersecting ?? true
      },
      { threshold: 0.05 },
    )
    io.observe(wrap)

    wrap.addEventListener('pointermove', onPointerMove)
    wrap.addEventListener('pointerleave', onPointerLeave)
    wrap.addEventListener('pointerenter', onPointerEnter)
    wrap.addEventListener('pointerdown', onPointerMove)

    void rebuild()
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      disposed = true
      ro.disconnect()
      io.disconnect()
      wrap.removeEventListener('pointermove', onPointerMove)
      wrap.removeEventListener('pointerleave', onPointerLeave)
      wrap.removeEventListener('pointerenter', onPointerEnter)
      wrap.removeEventListener('pointerdown', onPointerMove)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <span
      ref={wrapRef}
      className={[
        'relative inline-block shrink-0 overflow-visible',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-hidden
    >
      {/* Marca statică = sursa de adevăr vizuală (mereu completă / lizibilă) */}
      <StaticBrandMark />
      {/* Particule doar la hover — nu maschează logo-ul în stare de repaus */}
      <canvas
        ref={canvasRef}
        className={[
          'pointer-events-none absolute inset-0 h-full w-full touch-none mix-blend-screen transition-opacity duration-500 ease-out',
          ready
            ? 'opacity-0 group-hover:opacity-80'
            : 'opacity-0',
        ].join(' ')}
      />
    </span>
  )
}

/**
 * Logo Viva Stil — Particle Text (Scrolltide): puncte care se împrăștie la pointer
 * și revin în litere. Fallback static la reduced-motion.
 */
export function BrandLogo({
  className,
  heightClassName = 'h-12 sm:h-14',
  animated = true,
}: BrandLogoProps) {
  const reduced = usePrefersReducedMotion()
  const useParticles = animated && !reduced

  return (
    <span className="inline-flex" role="img" aria-label={businessInfo.name}>
      {useParticles ? (
        <ParticleBrandMark
          className={className}
          heightClassName={heightClassName}
        />
      ) : (
        <StaticBrandMark
          className={className}
          heightClassName={heightClassName}
        />
      )}
    </span>
  )
}
