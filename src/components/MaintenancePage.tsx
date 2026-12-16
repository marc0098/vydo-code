'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { ThemeToggle } from './ThemeToggle'
import { VydoLogo } from './VydoLogo'

gsap.registerPlugin(useGSAP)

const WAVE_WORD = 'laboratório.'

export function MaintenancePage() {
  const pageRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.from('[data-maint-reveal]', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: 'power3.out',
        force3D: true,
      })

      gsap.from('.vydo-maint-logo-stage', {
        scale: 0.78,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        force3D: true,
      })

      gsap.to('.vydo-maint-ring--outer', {
        rotation: 360,
        duration: 18,
        repeat: -1,
        ease: 'none',
      })

      gsap.to('.vydo-maint-ring--inner', {
        rotation: -360,
        duration: 12,
        repeat: -1,
        ease: 'none',
      })

      gsap.to('.vydo-maint-core', {
        scale: 1.05,
        boxShadow: '0 0 42px rgba(79, 107, 255, 0.28)',
        duration: 1.9,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      const glyphLoop = gsap.timeline({ repeat: -1, yoyo: true })
      glyphLoop
        .to(
          '.vydo-maint-glyph--left',
          { x: -5, duration: 1.4, ease: 'sine.inOut' },
          0,
        )
        .to(
          '.vydo-maint-glyph--right',
          { x: 5, duration: 1.4, ease: 'sine.inOut' },
          0,
        )
        .to(
          '.vydo-maint-glyph--slash',
          { rotate: 8, scale: 1.08, duration: 1.4, ease: 'sine.inOut' },
          0,
        )

      const waveLetters = gsap.utils.toArray<HTMLElement>('.vydo-maint-wave-char')
      const waveTimeline = gsap.timeline({
        repeat: -1,
        repeatDelay: 1.6,
        delay: 0.8,
      })
      waveLetters.forEach((letter, index) => {
        const start = index * 0.055
        waveTimeline
          .to(letter, { y: -6, duration: 0.2, ease: 'sine.out' }, start)
          .to(letter, { y: 0, duration: 0.35, ease: 'sine.inOut' }, start + 0.2)
      })
    },
    { scope: pageRef },
  )

  return (
    <main className="vydo-maint-shell" ref={pageRef}>
      <div className="vydo-maint-bg" aria-hidden="true" />

      <div className="vydo-maint-container">
        <header className="vydo-maint-topbar" data-maint-reveal>
          <VydoLogo />
          <ThemeToggle />
          <div className="vydo-maint-status">
            <span className="vydo-maint-status-dot" />
            <span>Em manutenção</span>
          </div>
        </header>

        <section
          className="vydo-maint-center"
          aria-labelledby="vydo-maintenance-title"
        >
          <div className="vydo-maint-logo-stage" aria-hidden="true">
            <span className="vydo-maint-ring vydo-maint-ring--outer" />
            <span className="vydo-maint-ring vydo-maint-ring--inner" />
            <div className="vydo-maint-core">
              <span className="vydo-maint-glyph vydo-maint-glyph--left">
                &lt;
              </span>
              <span className="vydo-maint-glyph vydo-maint-glyph--slash">
                /
              </span>
              <span className="vydo-maint-glyph vydo-maint-glyph--right">
                &gt;
              </span>
            </div>
          </div>

          <span className="vydo-maint-kicker" data-maint-reveal>
            Manutenção programada
          </span>

          <h1
            id="vydo-maintenance-title"
            className="vydo-maint-title"
            data-maint-reveal
          >
            Ajustando o{' '}
            <span className="vydo-maint-wave" aria-label={WAVE_WORD}>
              {WAVE_WORD.split('').map((char, idx) => (
                <span
                  key={`${char}-${idx}`}
                  className="vydo-maint-wave-char"
                  aria-hidden="true"
                >
                  {char}
                </span>
              ))}
            </span>
          </h1>

          <p className="vydo-maint-subtitle" data-maint-reveal>
            O Lab está em manutenção. Estou preparando as próximas ferramentas. Volte daqui a pouco.
          </p>
        </section>

        <footer className="vydo-maint-footer" data-maint-reveal>
          <span>Obrigado pela paciência.</span>
          <span>© 2026 Vydo Code Lab</span>
        </footer>
      </div>
    </main>
  )
}
