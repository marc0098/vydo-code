'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const SCROLL_LINE = 'Pise leve. Tem código fresquinho secando aqui.'

const OPEN_LINES = [
  'Ei! Ainda tá em obra aqui!',
  'Para de me cutucar!',
  'Sai pra lá, chefe',
  'Olha o dedo!',
  'Quase derrubei o andaime',
  'Vou chamar o Marcelo',
]

const HOLD_LINES = [
  'Tira o mouse…',
  'Tira… tira…',
  'Para de tocar em mim!',
  'Tô avisando, vai dar ruim!',
  'CHEGAAAA!!',
]

const RAGE_LINES = [
  'TÁ ME TESTANDO?!',
  'VOU EXPLODIR ESSA OBRA TODA!',
  'Desligando os servidores…',
  '3… 2… 1…',
  'BOOM!',
]

const JOKE_LINE = 'Foi só brincadeira 😄 Logo essa área fica pronta!'
const LEAVE_LINES = ['Volta com café!', 'Deixa comigo!', 'Vou apertar mais um parafuso.']

const MOBILE_TAP_LINES = [
  'Ei, essa é minha antena!',
  'Toque mais uma vez se tiver coragem',
]

type Mood = 'idle' | 'hover' | 'rage' | 'nuke' | 'boom' | 'joke'
type BubbleKind = 'scroll' | 'hover' | 'leave' | 'rage' | 'joke' | null

export function VydoBotLock({ size = 86 }: { size?: number }) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const botRef = useRef<HTMLDivElement | null>(null)
  const [look, setLook] = useState({ x: 0, y: 0 })
  const [blink, setBlink] = useState(false)
  const [bubble, setBubble] = useState<string | null>(SCROLL_LINE)
  const [bubbleKind, setBubbleKind] = useState<BubbleKind>('scroll')
  const [mood, setMood] = useState<Mood>('idle')
  const moodRef = useRef<Mood>('idle')
  const leaveTimer = useRef<number | null>(null)
  const tapResetTimer = useRef<number | null>(null)
  const holdTimers = useRef<number[]>([])
  const rageTimers = useRef<number[]>([])
  const tapCountRef = useRef(0)
  const lastPointerTypeRef = useRef<'mouse' | 'touch' | 'pen'>('mouse')
  const locked = useRef(false)
  const hasGreeted = useRef(false)

  const setMoodSafe = (next: Mood) => {
    moodRef.current = next
    setMood(next)
  }

  const clearHold = () => {
    holdTimers.current.forEach((id) => window.clearTimeout(id))
    holdTimers.current = []
  }

  const clearRage = () => {
    rageTimers.current.forEach((id) => window.clearTimeout(id))
    rageTimers.current = []
  }

  const clearLeave = () => {
    if (leaveTimer.current) {
      window.clearTimeout(leaveTimer.current)
      leaveTimer.current = null
    }
  }

  const clearTapReset = () => {
    if (tapResetTimer.current) {
      window.clearTimeout(tapResetTimer.current)
      tapResetTimer.current = null
    }
  }

  const isTouchInteraction = () => {
    if (lastPointerTypeRef.current === 'touch' || lastPointerTypeRef.current === 'pen') {
      return true
    }
    if (typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches) {
      return true
    }
    return false
  }

  const setRedScreen = (on: boolean) => {
    document.documentElement.classList.toggle('zf-crm-rage', on)
  }

  const resetSoft = () => {
    locked.current = false
    tapCountRef.current = 0
    clearTapReset()
    clearRage()
    setMoodSafe('idle')
    setBubbleKind('scroll')
    setBubble(SCROLL_LINE)
    setRedScreen(false)
  }

  const startMeltdown = () => {
    locked.current = true
    clearHold()
    clearLeave()
    clearRage()
    setMoodSafe('rage')
    setBubbleKind('rage')
    setBubble(RAGE_LINES[0])
    setRedScreen(true)

    const steps: Array<{ at: number; run: () => void }> = [
      { at: 900, run: () => setBubble(RAGE_LINES[1]) },
      {
        at: 2100,
        run: () => {
          setMoodSafe('nuke')
          setBubble(RAGE_LINES[2])
        },
      },
      { at: 3200, run: () => setBubble(RAGE_LINES[3]) },
      { at: 4200, run: () => setBubble(RAGE_LINES[4]) },
      {
        at: 5100,
        run: () => {
          setMoodSafe('boom')
          setBubble(null)
          setBubbleKind(null)
        },
      },
      {
        at: 6700,
        run: () => {
          setMoodSafe('joke')
          setBubbleKind('joke')
          setBubble(JOKE_LINE)
          setRedScreen(false)
        },
      },
      { at: 9400, run: () => resetSoft() },
    ]

    steps.forEach(({ at, run }) => {
      rageTimers.current.push(window.setTimeout(run, at))
    })
  }

  // Fala automaticamente quando o usuário rola até a 2ª sessão
  useEffect(() => {
    const el = stageRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !locked.current && moodRef.current === 'idle') {
            setBubbleKind('scroll')
            setBubble(SCROLL_LINE)
            hasGreeted.current = true
          }
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Olhos seguem o mouse + piscar periódico
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const el = botRef.current
      if (!el) return
      const m = moodRef.current
      if (locked.current && (m === 'boom' || m === 'joke')) return
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const dist = Math.hypot(dx, dy) || 1
      const max = m === 'rage' || m === 'nuke' ? 4.2 : 2.6
      const factor = Math.min(1, dist / 240)
      setLook({ x: (dx / dist) * max * factor, y: (dy / dist) * max * factor })
    }
    window.addEventListener('mousemove', onMove, { passive: true })

    const iv = window.setInterval(() => {
      if (locked.current) return
      setBlink(true)
      window.setTimeout(() => setBlink(false), 140)
    }, 4200)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.clearInterval(iv)
      clearLeave()
      clearTapReset()
      clearHold()
      clearRage()
      setRedScreen(false)
    }
  }, [])

  const triggerTease = () => {
    if (locked.current || isTouchInteraction()) return
    clearLeave()
    clearHold()
    setMoodSafe('hover')
    const opener = OPEN_LINES[Math.floor(Math.random() * OPEN_LINES.length)]
    setBubbleKind('hover')
    setBubble(opener)

    HOLD_LINES.forEach((line, i) => {
      holdTimers.current.push(
        window.setTimeout(() => {
          if (locked.current) return
          setBubbleKind('hover')
          setBubble(line)
        }, 1400 + i * 1150),
      )
    })

    const meltdownAt = 1400 + (HOLD_LINES.length - 1) * 1150 + 1300
    holdTimers.current.push(
      window.setTimeout(() => {
        if (locked.current) return
        startMeltdown()
      }, meltdownAt),
    )
  }

  const onLeave = () => {
    if (locked.current || isTouchInteraction()) return
    clearHold()
    const bye = LEAVE_LINES[Math.floor(Math.random() * LEAVE_LINES.length)]
    setMoodSafe('idle')
    setBubbleKind('leave')
    setBubble(bye)
    clearLeave()
    leaveTimer.current = window.setTimeout(() => {
      setBubbleKind('scroll')
      setBubble(SCROLL_LINE)
      leaveTimer.current = null
    }, 1100)
  }

  const handleBotTap = () => {
    if (locked.current || moodRef.current === 'rage') return

    if (!isTouchInteraction()) {
      startMeltdown()
      return
    }

    clearLeave()
    clearHold()
    clearTapReset()

    const idx = tapCountRef.current
    if (idx < MOBILE_TAP_LINES.length) {
      tapCountRef.current = idx + 1
      setMoodSafe('hover')
      setBubbleKind('hover')
      setBubble(MOBILE_TAP_LINES[idx])

      // Olhar sutil e piscada rápida a cada toque no celular
      setLook({
        x: idx % 2 === 0 ? -1.8 : 1.8,
        y: idx >= 4 ? -1.2 : 0.8,
      })
      setBlink(true)
      window.setTimeout(() => setBlink(false), 110)

      tapResetTimer.current = window.setTimeout(() => {
        if (locked.current) return
        tapCountRef.current = 0
        setLook({ x: 0, y: 0 })
        setMoodSafe('idle')
        setBubbleKind('scroll')
        setBubble(SCROLL_LINE)
      }, 5000)
      return
    }

    tapCountRef.current = 0
    startMeltdown()
  }

  const angry = mood === 'rage' || mood === 'nuke'
  const boom = mood === 'boom'
  const joke = mood === 'joke'
  const staged = angry || boom || joke
  const eyeFill = angry || boom ? '#ffe566' : '#d8f852'

  const botMarkup = (
    <div
      ref={botRef}
      className={[
        'zf-logo',
        'zf-logo-hero',
        angry ? 'zf-logo-rage' : '',
        boom ? 'zf-logo-boom' : '',
        joke ? 'zf-logo-joke' : '',
        staged ? 'zf-logo-staged' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      role="button"
      tabIndex={0}
      aria-label="Assistente Vydo Code: área em construção"
      onPointerDown={(e) => {
        if (
          e.pointerType === 'touch' ||
          e.pointerType === 'pen' ||
          e.pointerType === 'mouse'
        ) {
          lastPointerTypeRef.current = e.pointerType
        }
      }}
      onMouseEnter={triggerTease}
      onMouseLeave={onLeave}
      onClick={handleBotTap}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          startMeltdown()
        }
      }}
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        cursor: 'pointer',
        display: 'grid',
        placeItems: 'center',
        position: 'relative',
        touchAction: 'manipulation',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {bubble && (
        <div
          className={`zf-bot-bubble ${bubbleKind ?? 'scroll'}`}
          aria-live="polite"
          key={`${bubbleKind}-${bubble}`}
        >
          {bubble}
        </div>
      )}

      {boom && (
        <div className="zf-bot-blast" aria-hidden="true">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className={`zf-bot-shard s${i}`} />
          ))}
        </div>
      )}

      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className={boom ? 'zf-logo-svg-boom' : joke ? 'zf-logo-svg-back' : undefined}
      >
        <defs>
          <linearGradient id="vf-lock-body" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={angry ? '#ef4444' : '#3b82f6'} />
            <stop offset="55%" stopColor={angry ? '#dc2626' : '#4f46e5'} />
            <stop offset="100%" stopColor={angry ? '#7f1d1d' : '#7c3aed'} />
          </linearGradient>
          <linearGradient id="vf-lock-visor" x1="10" y1="14" x2="38" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={angry ? '#2a0606' : '#12141c'} />
            <stop offset="100%" stopColor={angry ? '#450a0a' : '#1e2230'} />
          </linearGradient>
        </defs>
        <g className="zf-logo-antenna">
          <path d="M24 3v5" stroke={angry ? '#fecaca' : '#d8f852'} strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="3.5" r="2.5" fill={angry ? '#fecaca' : '#d8f852'} />
        </g>
        <rect className="zf-logo-body" x="4" y="8" width="40" height="36" rx="14" fill="url(#vf-lock-body)" />
        <rect x="9" y="15" width="30" height="20" rx="9" fill="url(#vf-lock-visor)" />
        <g className="zf-logo-eyes" transform={`translate(${look.x.toFixed(2)}, ${look.y.toFixed(2)})`}>
          {angry ? (
            <>
              <path d="M14 18.5 L20.5 20.5" stroke="#fecaca" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M34 18.5 L27.5 20.5" stroke="#fecaca" strokeWidth="2.2" strokeLinecap="round" />
              <rect x="15" y="21.5" width="5.5" height="7.5" rx="2.75" fill={eyeFill} />
              <rect x="27.5" y="21.5" width="5.5" height="7.5" rx="2.75" fill={eyeFill} />
            </>
          ) : blink ? (
            <>
              <rect x="14.5" y="24" width="6.5" height="2" rx="1" fill={eyeFill} />
              <rect x="27" y="24" width="6.5" height="2" rx="1" fill={eyeFill} />
            </>
          ) : (
            <>
              <rect x="15" y="20.5" width="5.5" height="8.5" rx="2.75" fill={eyeFill} />
              <rect x="27.5" y="20.5" width="5.5" height="8.5" rx="2.75" fill={eyeFill} />
              <circle cx="16.8" cy="22.8" r="1.1" fill="#ffffff" />
              <circle cx="29.3" cy="22.8" r="1.1" fill="#ffffff" />
            </>
          )}
        </g>
      </svg>
    </div>
  )

  return (
    <div className="vydo-lock-overlay" ref={stageRef}>
      <div className="vydo-lock-center">
        {staged ? <div style={{ width: size, height: size, marginBottom: 4 }} aria-hidden /> : botMarkup}
        <p className="vydo-lock-caption">
          Passe o mouse ou toque no mascote (se tiver coragem)
        </p>
      </div>

      {staged &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div className={`zf-rage-veil ${boom ? 'boom' : mood === 'nuke' ? 'nuke' : ''}`} aria-hidden="true">
              <div className="zf-rage-scan" />
              {mood === 'nuke' && <div className="zf-rage-banner">OBRA INTERDITADA…</div>}
              {boom && <div className="zf-rage-banner boom">💥</div>}
            </div>
            <div className="zf-meltdown-stage">{botMarkup}</div>
          </>,
          document.body,
        )}
    </div>
  )
}
