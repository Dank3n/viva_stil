import { Eye, EyeOff } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import {
  evaluatePassword,
  PASSWORD_RULES,
  type PasswordStrength,
} from '../../account/passwordRules'
import { usePrefersReducedMotion } from '../../hooks/useMotion'

type TurtlePasswordProps = {
  value: string
  onChange: (value: string) => void
  label?: string
  autoComplete?: string
  required?: boolean
  id?: string
  /** Blochează submit până când toate regulile sunt îndeplinite (afișare). */
  showStrength?: boolean
}

function ClayTurtle({ score }: { score: number }) {
  const reduced = usePrefersReducedMotion()
  const t = `${reduced ? '0ms' : '420ms'} cubic-bezier(0.22, 1, 0.36, 1)`
  const dome = Math.min(1, score / 1)
  const knobs = score >= 2
  const spikes = score >= 3
  const studs = score >= 4

  return (
    <svg
      viewBox="0 0 220 140"
      className="mx-auto h-28 w-full max-w-[220px] sm:h-32"
      role="img"
      aria-hidden
    >
      <defs>
        <linearGradient id="clay-shell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a9a78" />
          <stop offset="100%" stopColor="#307858" />
        </linearGradient>
        <linearGradient id="clay-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5aad88" />
          <stop offset="100%" stopColor="#3d8a66" />
        </linearGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* iarbă / bază */}
      <ellipse cx="110" cy="118" rx="78" ry="10" fill="#1a1714" opacity="0.55" />
      <path
        d="M40 116c18-8 40-12 70-12s52 4 70 12c-14 6-40 10-70 10s-56-4-70-10z"
        fill="#307858"
        opacity="0.35"
      />

      {/* picioare */}
      <ellipse cx="72" cy="108" rx="12" ry="7" fill="url(#clay-body)" />
      <ellipse cx="148" cy="108" rx="12" ry="7" fill="url(#clay-body)" />
      <ellipse cx="88" cy="112" rx="10" ry="6" fill="url(#clay-body)" opacity="0.9" />
      <ellipse cx="132" cy="112" rx="10" ry="6" fill="url(#clay-body)" opacity="0.9" />

      {/* corp */}
      <ellipse
        cx="110"
        cy="96"
        rx="48"
        ry="22"
        fill="url(#clay-body)"
        filter="url(#soft)"
      />

      {/* cap */}
      <ellipse cx="168" cy="86" rx="16" ry="13" fill="url(#clay-body)" />
      <circle cx="176" cy="82" r="2.2" fill="#100e0c" />
      <ellipse cx="182" cy="88" rx="3" ry="2" fill="#2a6b4d" opacity="0.7" />

      {/* coadă */}
      <ellipse cx="58" cy="98" rx="8" ry="5" fill="url(#clay-body)" opacity="0.85" />

      {/* carapace — dome (regula 1) */}
      <path
        d="M62 96
           C62 96, 70 94, 110 94
           C150 94, 158 96, 158 96
           C158 96, 152 70, 110 66
           C68 70, 62 96, 62 96Z"
        fill="url(#clay-shell)"
        style={{
          transformOrigin: '110px 96px',
          transform: `scaleY(${0.18 + dome * 0.82})`,
          transition: `transform ${t}`,
          opacity: score === 0 ? 0.35 : 1,
        }}
      />

      {/* segmente / knobs (regula 2) */}
      <g
        style={{
          opacity: knobs ? 1 : 0,
          transition: `opacity ${t}`,
        }}
      >
        <ellipse cx="110" cy="78" rx="10" ry="7" fill="#2a6b4d" opacity="0.55" />
        <ellipse cx="88" cy="84" rx="8" ry="6" fill="#2a6b4d" opacity="0.45" />
        <ellipse cx="132" cy="84" rx="8" ry="6" fill="#2a6b4d" opacity="0.45" />
        <path
          d="M78 92 Q110 74 142 92"
          fill="none"
          stroke="#245c42"
          strokeWidth="1.4"
          opacity="0.5"
        />
        <path
          d="M84 86 Q110 70 136 86"
          fill="none"
          stroke="#245c42"
          strokeWidth="1.2"
          opacity="0.4"
        />
      </g>

      {/* spikes pe bordură (regula 3) */}
      <g
        style={{
          opacity: spikes ? 1 : 0,
          transform: spikes ? 'scale(1)' : 'scale(0.6)',
          transformOrigin: '110px 90px',
          transition: `opacity ${t}, transform ${t}`,
        }}
      >
        {[70, 86, 102, 118, 134, 150].map((x, i) => (
          <polygon
            key={x}
            points={`${x},88 ${x + 5},76 ${x + 10},88`}
            fill="#245c42"
            opacity={0.75 + (i % 2) * 0.1}
          />
        ))}
      </g>

      {/* studs aurii (regula 4) */}
      <g
        style={{
          opacity: studs ? 1 : 0,
          transition: `opacity ${t}`,
        }}
      >
        {[
          [110, 72],
          [92, 80],
          [128, 80],
          [100, 88],
          [120, 88],
          [84, 90],
          [136, 90],
        ].map(([cx, cy]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="2.4"
            fill="#c9a96e"
            stroke="#a8884a"
            strokeWidth="0.6"
          />
        ))}
      </g>
    </svg>
  )
}

export function TurtlePassword({
  value,
  onChange,
  label = 'Parolă',
  autoComplete = 'new-password',
  required = true,
  id,
  showStrength = true,
}: TurtlePasswordProps) {
  const autoId = useId()
  const inputId = id ?? `turtle-password-${autoId}`
  const [visible, setVisible] = useState(false)
  const strength: PasswordStrength = useMemo(
    () => evaluatePassword(value),
    [value],
  )

  return (
    <div className="space-y-4">
      <div className="rounded-sm border border-line bg-elevated/50 px-4 pb-4 pt-5 sm:px-5">
        <p className="text-center font-display text-xl text-text sm:text-2xl">
          Creează o parolă
        </p>
        <p className="mt-1 text-center text-xs text-muted">
          Carapacea crește pe măsură ce parola e mai puternică.
        </p>

        <div className="mt-4" aria-hidden>
          <ClayTurtle score={strength.score} />
        </div>

        <label className="mt-2 block" htmlFor={inputId}>
          <span className="text-[0.7rem] uppercase tracking-[0.16em] text-taupe">
            {label} {required ? '*' : null}
          </span>
          <span className="relative mt-1.5 block">
            <input
              id={inputId}
              type={visible ? 'text' : 'password'}
              autoComplete={autoComplete}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full border border-line bg-bg py-3 pl-4 pr-12 text-text outline-none transition-colors focus:border-champagne"
              required={required}
              aria-describedby={`${inputId}-hint ${inputId}-rules`}
              aria-invalid={value.length > 0 && !strength.isValid}
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-muted transition-colors hover:text-text"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? 'Ascunde parola' : 'Arată parola'}
              aria-pressed={visible}
              aria-controls={inputId}
            >
              {visible ? (
                <EyeOff size={18} strokeWidth={1.6} aria-hidden />
              ) : (
                <Eye size={18} strokeWidth={1.6} aria-hidden />
              )}
            </button>
          </span>
        </label>

        {showStrength ? (
          <p
            id={`${inputId}-hint`}
            className="mt-2 text-center text-xs text-muted"
            aria-live="polite"
          >
            {value
              ? `Putere: ${strength.label}`
              : 'Carapacea se întărește cu fiecare regulă îndeplinită.'}
          </p>
        ) : null}
      </div>

      <ul
        id={`${inputId}-rules`}
        className="space-y-2.5"
        aria-label="Cerințe parolă"
      >
        {PASSWORD_RULES.map((rule) => {
          const ok = strength.met[rule.id]
          return (
            <li key={rule.id} className="flex items-center gap-3 text-sm">
              <span
                className={[
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300',
                  ok
                    ? 'border-champagne bg-champagne text-bg'
                    : 'border-line bg-transparent text-transparent',
                ].join(' ')}
                aria-hidden
              >
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none">
                  <path
                    d="M2.5 6.2 4.8 8.5 9.5 3.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className={ok ? 'text-text' : 'text-muted'}>
                {rule.label}
                <span className="sr-only">
                  {ok ? ' — îndeplinit' : ' — neîndeplinit'}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function isTurtlePasswordValid(value: string) {
  return evaluatePassword(value).isValid
}
