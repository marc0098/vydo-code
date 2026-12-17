'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import type { BioId, BioLink } from '@/data/bio'
import {
  getTimeOfDay,
  pickAutonomousMessage,
  pickByCategories,
  type MascotAnimation,
  type MascotExpression,
  type MascotMessage,
} from './mascot-messages'

type MascotPhase =
  | 'sleeping'
  | 'waking'
  | 'welcoming'
  | 'guidingLab'
  | 'recommendingTool'
  | 'spontaneous'
  | 'autonomous'
  | 'dozing'

type BubbleState = 'hidden' | 'typing' | 'visible' | 'leaving'

interface RoamState {
  x: number
  y: number
  scale: number
  walking: boolean
  onButton: boolean
  durationMs: number
}

const HOME_ROAM: RoamState = {
  x: 0,
  y: 0,
  scale: 1,
  walking: false,
  onButton: false,
  durationMs: 750,
}

const STORAGE_KEY = 'vydo_bio_mascot_ctx_v1'

interface StoredContext {
  visits: number
  lastTool?: BioId
  lastToolAt?: number
}

function readStoredContext(): StoredContext {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { visits: 0 }
    const parsed = JSON.parse(raw) as Partial<StoredContext>
    return {
      visits: typeof parsed.visits === 'number' && parsed.visits >= 0 ? parsed.visits : 0,
      lastTool: parsed.lastTool,
      lastToolAt: typeof parsed.lastToolAt === 'number' ? parsed.lastToolAt : undefined,
    }
  } catch {
    return { visits: 0 }
  }
}

export function recordBioToolVisit(id: BioId) {
  try {
    const prev = readStoredContext()
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...prev, lastTool: id, lastToolAt: Date.now() }),
    )
  } catch {}
}

function randomBetween(min: number, max: number) {
  return Math.round(min + Math.random() * (max - min))
}

interface BioMascotProps {
  links: BioLink[]
  preview?: boolean
  activeCard?: BioId | null
  onHighlight?: (target: BioId | null) => void
}

export function BioMascot({ links, preview = false, activeCard = null, onHighlight }: BioMascotProps) {
  const enabledIds = useMemo(() => new Set<BioId>(links.map((l) => l.id)), [links])

  const [phase, setPhase] = useState<MascotPhase>(preview ? 'autonomous' : 'waking')
  const [expression, setExpression] = useState<MascotExpression>('happy')
  const [animation, setAnimation] = useState<MascotAnimation>(preview ? 'idle' : 'wake')
  const [animKey, setAnimKey] = useState(0)
  const [antennaLit, setAntennaLit] = useState<boolean>(true)
  const [isBlinking, setIsBlinking] = useState(false)
  const [gaze, setGaze] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [roam, setRoam] = useState<RoamState>(HOME_ROAM)
  const [bubbleState, setBubbleState] = useState<BubbleState>('hidden')
  const [activeMessage, setActiveMessage] = useState<MascotMessage | null>(null)
  const [tabVisible, setTabVisible] = useState(true)
  const [inView, setInView] = useState(true)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const recentIdsRef = useRef<string[]>([])
  const lastWasCommercialRef = useRef(false)
  const shownCountRef = useRef(0)
  const lastInteractionRef = useRef(Date.now())
  const isReturningRef = useRef(false)
  const returnedFromToolRef = useRef(false)
  const bubbleStateRef = useRef<BubbleState>('hidden')
  const isRoamingRef = useRef(false)
  const timersRef = useRef<number[]>([])
  const walkTimersRef = useRef<number[]>([])
  const cycleTimerRef = useRef<number | null>(null)
  const blinkTimerRef = useRef<number | null>(null)
  const fidgetTimerRef = useRef<number | null>(null)
  const bubbleTimersRef = useRef<number[]>([])

  bubbleStateRef.current = bubbleState

  // Roda 100% automaticamente — só pausa em segundo plano ou quando fora da tela
  const isSuspended = preview || !tabVisible || !inView

  const clearTimerList = (list: React.MutableRefObject<number[]>) => {
    list.current.forEach((id) => window.clearTimeout(id))
    list.current = []
  }

  const triggerAnim = useCallback((nextAnim: MascotAnimation) => {
    setAnimation(nextAnim)
    setAnimKey((k) => k + 1)
  }, [])

  // Pausa quando a aba/app fica em segundo plano
  useEffect(() => {
    if (typeof document === 'undefined') return
    const onVis = () => setTabVisible(document.visibilityState === 'visible')
    onVis()
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  // Pausa quando o mascote sai da viewport
  useEffect(() => {
    if (preview || typeof IntersectionObserver === 'undefined' || !containerRef.current) return
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setInView(entry.isIntersecting)
      },
      { threshold: 0.1 },
    )
    io.observe(containerRef.current)
    return () => io.disconnect()
  }, [preview])

  // Contexto local (visitas e retorno de ferramenta) sem dados pessoais
  useEffect(() => {
    if (preview) return
    const stored = readStoredContext()
    isReturningRef.current = stored.visits > 0
    returnedFromToolRef.current = Boolean(
      stored.lastTool && stored.lastToolAt && Date.now() - stored.lastToolAt < 30 * 60 * 1000,
    )
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          visits: stored.visits + 1,
          lastTool: undefined,
          lastToolAt: undefined,
        }),
      )
    } catch {}
  }, [preview])

  // Acompanha interação e direção do ponteiro/scroll de forma sutil
  useEffect(() => {
    if (preview) return
    const touch = () => {
      lastInteractionRef.current = Date.now()
    }
    const onMove = (e: PointerEvent) => {
      if (bubbleStateRef.current !== 'hidden' || isRoamingRef.current) return
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260))
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 260))
      setGaze({ x: Math.round(dx * 8), y: Math.round(dy * 7) })
    }
    window.addEventListener('pointerdown', touch, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', touch, { passive: true })
    window.addEventListener('keydown', touch, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', touch)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', touch)
      window.removeEventListener('keydown', touch)
    }
  }, [preview])

  // Olhar direcional quando o visitante passa por cima ou foca em um card
  useEffect(() => {
    if (isSuspended || isRoamingRef.current) return
    if (activeCard) {
      const lookX = activeCard === 'sites' ? -8 : activeCard === 'stories' ? 2 : -5
      setGaze({ x: lookX, y: 8 })
      setExpression((curr) => (curr === 'sleepy' ? 'curious' : curr))
    }
  }, [activeCard, isSuspended])

  // Exibe mensagem com 3 pontinhos -> texto -> saída suave + destaque do botão
  const presentMessage = useCallback(
    (msg: MascotMessage | null, options?: { skipTyping?: boolean }) => {
      if (!msg) return
      clearTimerList(bubbleTimersRef)

      recentIdsRef.current = [...recentIdsRef.current.slice(-19), msg.id]
      lastWasCommercialRef.current = Boolean(msg.commercial)
      shownCountRef.current += 1

      setActiveMessage(msg)
      setExpression(msg.expression)
      triggerAnim(msg.animation)
      setAntennaLit(msg.expression !== 'sleepy')

      if (msg.target && enabledIds.has(msg.target)) {
        const targetX = msg.target === 'sites' ? -8 : msg.target === 'stories' ? 2 : -5
        setGaze({ x: targetX, y: 8 })
      } else if (msg.animation === 'tiltCurious') {
        setGaze({ x: -6, y: -2 })
      } else {
        setGaze({ x: 0, y: 0 })
      }

      const typingMs = options?.skipTyping ? 0 : 560
      setBubbleState(typingMs > 0 ? 'typing' : 'visible')

      const tShow = window.setTimeout(() => {
        setBubbleState('visible')
        if (msg.target && enabledIds.has(msg.target) && onHighlight) {
          onHighlight(msg.target)
          const tGlowOff = window.setTimeout(() => onHighlight(null), 1650)
          bubbleTimersRef.current.push(tGlowOff)
        }
      }, typingMs)

      const tLeave = window.setTimeout(() => {
        setBubbleState('leaving')
        setGaze({ x: 0, y: 0 })
      }, typingMs + msg.duration)

      const tHide = window.setTimeout(() => {
        setBubbleState('hidden')
        setAnimation('idle')
        if (msg.expression !== 'sleepy') setExpression('happy')
      }, typingMs + msg.duration + 340)

      bubbleTimersRef.current.push(tShow, tLeave, tHide)
    },
    [enabledIds, onHighlight, triggerAnim],
  )

  // Mede a posição exata da borda superior do botão "Explorar todas as ferramentas" (.bio-all)
  const measureButtonTrack = useCallback(() => {
    const stage = containerRef.current
    const wrap = stage?.closest('.bio-wrap')
    const targetBtn = wrap?.querySelector('.bio-all') || wrap?.querySelector('.bio-item')
    if (!stage || !targetBtn) return null

    // Precisamos das medidas sem o transform atual para calcular o deslocamento exato
    const stageRect = stage.getBoundingClientRect()
    const btnRect = targetBtn.getBoundingClientRect()
    const scale = 0.56
    // Como transform-origin é 50% 100% (base das patinhas), deslocamos a base até o topo do botão (+5px de encaixe visual)
    const dropY = Math.round(btnRect.top - stageRect.bottom + 6)
    const maxWalkLeft = -Math.max(40, Math.round(btnRect.width - stageRect.width * scale - 24))
    return { dropY, maxWalkLeft, scale }
  }, [])

  // Coreografia completa: desce para a borda do botão, caminha pela esquerda, para, recomenda, volta e sobe!
  const startButtonWalk = useCallback(
    (msg?: MascotMessage | null) => {
      if (isRoamingRef.current || isSuspended || !enabledIds.has('all')) {
        if (msg) presentMessage(msg)
        return
      }
      const track = measureButtonTrack()
      if (!track) {
        if (msg) presentMessage(msg)
        return
      }

      clearTimerList(walkTimersRef)
      isRoamingRef.current = true
      setAntennaLit(true)
      setExpression('excited')
      triggerAnim('smallJump')

      // 1) Desce pulando para a borda direita do botão verde-limão
      setRoam({
        x: -14,
        y: track.dropY,
        scale: track.scale,
        walking: false,
        onButton: true,
        durationMs: 700,
      })

      // 2) Caminha pela borda do botão até o lado esquerdo (deixando a direita livre para o balão!)
      const stopX = Math.round(track.maxWalkLeft * 0.9)
      const tWalkLeft = window.setTimeout(() => {
        setExpression('happy')
        setGaze({ x: -8, y: 3 })
        setRoam({
          x: stopX,
          y: track.dropY,
          scale: track.scale,
          walking: true,
          onButton: true,
          durationMs: 2200,
        })
      }, 760)

      // 3) Para em cima do botão, olha pra baixo, acende o brilho do botão e fala!
      const tPauseTalk = window.setTimeout(() => {
        setRoam((prev) => ({ ...prev, walking: false, durationMs: 320 }))
        setGaze({ x: 0, y: 9 })
        if (msg) {
          presentMessage(msg)
        } else {
          setExpression('proud')
          triggerAnim('smallJump')
          onHighlight?.('all')
          const tGlow = window.setTimeout(() => onHighlight?.(null), 1600)
          walkTimersRef.current.push(tGlow)
        }
      }, 2900)

      // 4) Caminha de volta para o lado direito do botão
      const tWalkBack = window.setTimeout(() => {
        setExpression('playful')
        setGaze({ x: 8, y: 2 })
        setRoam({
          x: -12,
          y: track.dropY,
          scale: track.scale,
          walking: true,
          onButton: true,
          durationMs: 1900,
        })
      }, 6600)

      // 5) Pula de volta para a casa dele no topo direito
      const tReturnHome = window.setTimeout(() => {
        setExpression('happy')
        setGaze({ x: 0, y: 0 })
        triggerAnim('smallJump')
        setRoam(HOME_ROAM)
      }, 8600)

      const tDone = window.setTimeout(() => {
        isRoamingRef.current = false
        setAnimation('idle')
      }, 9400)

      walkTimersRef.current = [tWalkLeft, tPauseTalk, tWalkBack, tReturnHome, tDone]
    },
    [isSuspended, enabledIds, measureButtonTrack, presentMessage, triggerAnim, onHighlight],
  )

  // Piscadas naturais contínuas (2.4s - 5.4s, com piscada dupla ocasional)
  useEffect(() => {
    if (isSuspended) {
      if (blinkTimerRef.current) window.clearTimeout(blinkTimerRef.current)
      setIsBlinking(false)
      return
    }
    let cancelled = false
    const scheduleBlink = () => {
      blinkTimerRef.current = window.setTimeout(() => {
        if (cancelled) return
        setIsBlinking(true)
        window.setTimeout(() => {
          if (cancelled) return
          setIsBlinking(false)
          if (Math.random() < 0.28) {
            window.setTimeout(() => {
              if (cancelled) return
              setIsBlinking(true)
              window.setTimeout(() => {
                if (!cancelled) setIsBlinking(false)
              }, 120)
            }, 125)
          }
          scheduleBlink()
        }, 140)
      }, randomBetween(2400, 5400))
    }
    scheduleBlink()
    return () => {
      cancelled = true
      if (blinkTimerRef.current) window.clearTimeout(blinkTimerRef.current)
    }
  }, [isSuspended])

  // Coreografia autônoma de micro-movimentos entre as falas (a cada 2.6s - 4.6s)
  useEffect(() => {
    if (isSuspended) {
      if (fidgetTimerRef.current) window.clearTimeout(fidgetTimerRef.current)
      return
    }
    let cancelled = false
    const scheduleFidget = () => {
      fidgetTimerRef.current = window.setTimeout(() => {
        if (cancelled) return
        if (bubbleStateRef.current === 'hidden' && !activeCard && !isRoamingRef.current) {
          const idleMs = Date.now() - lastInteractionRef.current
          if (idleMs > 48000 && Math.random() < 0.45) {
            setExpression('sleepy')
            setAntennaLit(false)
            triggerAnim('doze')
            setGaze({ x: 0, y: 4 })
          } else {
            const behaviors: Array<{
              exp: MascotExpression
              anim: MascotAnimation
              gaze: { x: number; y: number }
            }> = [
              { exp: 'curious', anim: 'tiltCurious', gaze: { x: -7, y: 3 } },
              { exp: 'happy', anim: 'smallJump', gaze: { x: 0, y: -2 } },
              { exp: 'playful', anim: 'wink', gaze: { x: -4, y: 1 } },
              { exp: 'curious', anim: 'lookDown', gaze: { x: -5, y: 8 } },
              { exp: 'excited', anim: 'dance', gaze: { x: 2, y: -1 } },
              { exp: 'thoughtful', anim: 'tiltCurious', gaze: { x: 5, y: -3 } },
              { exp: 'proud', anim: 'nod', gaze: { x: 0, y: 0 } },
              { exp: 'happy', anim: 'idle', gaze: { x: -3, y: 6 } },
            ]
            const pick = behaviors[Math.floor(Math.random() * behaviors.length)]
            setAntennaLit(true)
            setExpression(pick.exp)
            setGaze(pick.gaze)
            triggerAnim(pick.anim)
          }
        }
        scheduleFidget()
      }, randomBetween(2600, 4600))
    }
    scheduleFidget()
    return () => {
      cancelled = true
      if (fidgetTimerRef.current) window.clearTimeout(fidgetTimerRef.current)
    }
  }, [isSuspended, activeCard, triggerAnim])

  // Ciclo autônomo contínuo de mensagens e passeios após a sequência inicial
  const scheduleAutonomousCycle = useCallback(() => {
    if (cycleTimerRef.current) window.clearTimeout(cycleTimerRef.current)
    const fatigueBoost = Math.min(shownCountRef.current * 700, 7000)
    const delay = randomBetween(8500, 14500) + fatigueBoost

    cycleTimerRef.current = window.setTimeout(() => {
      const idleMs = Date.now() - lastInteractionRef.current
      const isIdle = idleMs > 42000
      setPhase(isIdle && Math.random() < 0.35 ? 'dozing' : 'autonomous')

      const next = pickAutonomousMessage({
        enabledIds,
        recentIds: recentIdsRef.current,
        lastWasCommercial: lastWasCommercialRef.current,
        shownCount: shownCountRef.current,
        isReturning: isReturningRef.current,
        returnedFromTool: returnedFromToolRef.current,
        isIdle,
        timeOfDay: getTimeOfDay(),
      })

      // Quando recomendar o laboratório (ou 25% das vezes), faz o passeio andando sobre o botão!
      if (next && next.target === 'all' && enabledIds.has('all') && !isRoamingRef.current) {
        startButtonWalk(next)
      } else {
        presentMessage(next)
      }
      scheduleAutonomousCycle()
    }, delay)
  }, [enabledIds, presentMessage, startButtonWalk])

  // Sequência automática de boas-vindas (0s -> despertar -> 2s boas-vindas -> 8s CAMINHA NO BOTÃO -> 22s ferramenta -> 35s espontâneo -> ciclo)
  useEffect(() => {
    if (isSuspended) {
      clearTimerList(timersRef)
      clearTimerList(walkTimersRef)
      isRoamingRef.current = false
      setRoam(HOME_ROAM)
      if (cycleTimerRef.current) window.clearTimeout(cycleTimerRef.current)
      return
    }

    if (shownCountRef.current >= 3) {
      setAntennaLit(true)
      scheduleAutonomousCycle()
      return () => {
        if (cycleTimerRef.current) window.clearTimeout(cycleTimerRef.current)
      }
    }

    clearTimerList(timersRef)

    // 0–1.5s: Desperta, acende antena, abre olhos e sorri
    setPhase('waking')
    setExpression('sleepy')
    setAntennaLit(false)
    const tWake = window.setTimeout(() => {
      setAntennaLit(true)
      setExpression('excited')
      triggerAnim('wake')
    }, 380)

    // 1.8–2.3s: Boas-vindas contextuais
    const tWelcome = window.setTimeout(() => {
      setPhase('welcoming')
      const tod = getTimeOfDay()
      let welcomeMsg: MascotMessage | null = null
      if (returnedFromToolRef.current) {
        welcomeMsg = pickByCategories(['fromTool'], enabledIds, recentIdsRef.current)
      } else if (isReturningRef.current && Math.random() < 0.65) {
        welcomeMsg = pickByCategories(['returning'], enabledIds, recentIdsRef.current)
      } else if (Math.random() < 0.35) {
        welcomeMsg = pickByCategories([tod], enabledIds, recentIdsRef.current)
      }
      if (!welcomeMsg) {
        welcomeMsg = pickByCategories(['welcome'], enabledIds, recentIdsRef.current)
      }
      presentMessage(welcomeMsg)
    }, randomBetween(1800, 2300))

    // 7.5–9s: Desce e CAMINHA por cima do botão "Explorar todas as ferramentas"!
    const tLabWalk = window.setTimeout(() => {
      setPhase('guidingLab')
      const labMsg =
        pickByCategories(['exploreLab'], enabledIds, recentIdsRef.current) ||
        pickByCategories(['welcome', 'humor'], enabledIds, recentIdsRef.current)
      startButtonWalk(labMsg)
    }, randomBetween(7500, 9000))

    // 21–26s: Recomenda uma ferramenta habilitada
    const tTool = window.setTimeout(() => {
      setPhase('recommendingTool')
      const toolMsg =
        pickByCategories(['stories', 'sites', 'ugc', 'devs'], enabledIds, recentIdsRef.current) ||
        pickByCategories(['follow', 'humor'], enabledIds, recentIdsRef.current)
      presentMessage(toolMsg)
    }, randomBetween(21000, 26000))

    // 34–42s: Animação espontânea com humor brasileiro e inicia ciclo infinito
    const tSpontaneous = window.setTimeout(() => {
      setPhase('spontaneous')
      const funMsg = pickByCategories(['humor'], enabledIds, recentIdsRef.current)
      presentMessage(funMsg)
      scheduleAutonomousCycle()
    }, randomBetween(34000, 42000))

    timersRef.current = [tWake, tWelcome, tLabWalk, tTool, tSpontaneous]

    return () => {
      clearTimerList(timersRef)
      clearTimerList(walkTimersRef)
      clearTimerList(bubbleTimersRef)
      isRoamingRef.current = false
      if (cycleTimerRef.current) window.clearTimeout(cycleTimerRef.current)
    }
  }, [isSuspended, enabledIds, presentMessage, scheduleAutonomousCycle, startButtonWalk, triggerAnim])

  // Interação opcional ao tocar no mascote
  const handleTap = () => {
    if (preview) return
    lastInteractionRef.current = Date.now()
    const tapMsg = pickByCategories(['tap'], enabledIds, recentIdsRef.current)
    presentMessage(tapMsg, { skipTyping: true })
  }

  const eyeShift = {
    transform: `translate(${gaze.x}px, ${gaze.y}px)`,
    transition: 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
  }

  const stageStyle = {
    transform: `translate3d(${roam.x}px, ${roam.y}px, 0) scale(${roam.scale})`,
    transition: `transform ${roam.durationMs}ms cubic-bezier(0.35, 0.08, 0.25, 1)`,
  }

  return (
    <>
      <div
        ref={containerRef}
        className={`bio-mascot-stage${isSuspended ? ' is-paused' : ''}${roam.walking ? ' is-walking' : ''}${roam.onButton ? ' is-on-button' : ''}`}
        style={stageStyle}
        data-phase={phase}
        data-expression={expression}
        data-anim={animation}
      >
        <button
          type="button"
          className={`bio-mascot-btn${antennaLit ? ' antenna-lit' : ''}`}
          aria-label="Interagir com o mascote Vydo"
          onClick={handleTap}
        >
          <span key={animKey} className="bio-mascot-body">
            <span className="bio-antenna-glow" aria-hidden="true" />
            <Image
              src="/lab-robot-384.webp"
              alt=""
              width={384}
              height={480}
              unoptimized
              priority={!preview}
            />
            <svg
              className="bio-mascot-face"
              viewBox="0 0 384 480"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <filter id="vydo-eye-glow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <g transform="rotate(13 158 256)">
                <rect x="86" y="200" width="146" height="114" rx="22" fill="#0d0e12" />

                {(expression === 'shy' || expression === 'happy' || expression === 'excited') && (
                  <g opacity={expression === 'shy' ? 0.65 : 0.3}>
                    <ellipse cx="105" cy="276" rx="13" ry="7" fill="#ff7ab6" />
                    <ellipse cx="211" cy="276" rx="13" ry="7" fill="#ff7ab6" />
                  </g>
                )}

                <g style={eyeShift} filter="url(#vydo-eye-glow)">
                  {isBlinking || expression === 'sleepy' ? (
                    <>
                      <path d="M110 245 Q124 253 138 245" fill="none" stroke="#c9ff24" strokeWidth="8" strokeLinecap="round" />
                      <path d="M178 245 Q192 253 206 245" fill="none" stroke="#c9ff24" strokeWidth="8" strokeLinecap="round" />
                    </>
                  ) : expression === 'excited' || expression === 'proud' ? (
                    <>
                      <path d="M110 250 Q124 228 138 250" fill="none" stroke="#c9ff24" strokeWidth="9" strokeLinecap="round" />
                      <path d="M178 250 Q192 228 206 250" fill="none" stroke="#c9ff24" strokeWidth="9" strokeLinecap="round" />
                    </>
                  ) : expression === 'playful' ? (
                    <>
                      <rect x="112" y="216" width="24" height="52" rx="12" fill="#c9ff24" />
                      <path d="M178 244 Q192 232 206 244" fill="none" stroke="#c9ff24" strokeWidth="8.5" strokeLinecap="round" />
                    </>
                  ) : expression === 'surprised' ? (
                    <>
                      <circle cx="124" cy="242" r="18" fill="#c9ff24" />
                      <circle cx="192" cy="242" r="18" fill="#c9ff24" />
                    </>
                  ) : expression === 'curious' ? (
                    <>
                      <rect x="112" y="218" width="24" height="50" rx="12" fill="#c9ff24" />
                      <rect x="180" y="210" width="26" height="58" rx="13" fill="#c9ff24" />
                    </>
                  ) : expression === 'thoughtful' ? (
                    <>
                      <rect x="112" y="226" width="24" height="36" rx="12" fill="#c9ff24" />
                      <rect x="180" y="220" width="24" height="44" rx="12" fill="#c9ff24" />
                    </>
                  ) : (
                    <>
                      <rect x="112" y="216" width="24" height="52" rx="12" fill="#c9ff24" />
                      <rect x="180" y="216" width="24" height="52" rx="12" fill="#c9ff24" />
                    </>
                  )}
                </g>

                <g style={eyeShift}>
                  {expression === 'surprised' ? (
                    <circle cx="158" cy="288" r="8" fill="#ffffff" />
                  ) : expression === 'sleepy' ? (
                    <line x1="148" y1="288" x2="168" y2="288" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
                  ) : expression === 'thoughtful' ? (
                    <path d="M146 289 Q158 284 170 289" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
                  ) : expression === 'excited' ? (
                    <path d="M141 280 Q158 302 175 280 Z" fill="#ffffff" />
                  ) : (
                    <path d="M143 283 Q158 297 173 283" fill="none" stroke="#ffffff" strokeWidth="6.5" strokeLinecap="round" />
                  )}
                </g>
              </g>
            </svg>
            {expression === 'sleepy' && !isSuspended && (
              <span className="bio-zzz" aria-hidden="true">
                z<span>z</span>
              </span>
            )}
          </span>
        </button>
      </div>

      {!preview && (
        <div className={`bio-speech-slot${roam.onButton ? ' is-roaming' : ''}`} aria-live="polite" aria-atomic="true">
          {bubbleState !== 'hidden' && activeMessage && (
            <div className={`bio-speech-bubble state-${bubbleState}`}>
              <span className="bio-speech-dot" aria-hidden="true" />
              {bubbleState === 'typing' ? (
                <span className="bio-speech-typing" aria-label="Mascote digitando">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <span className="bio-speech-text">{activeMessage.text}</span>
              )}
            </div>
          )}
        </div>
      )}
    </>
  )
}
