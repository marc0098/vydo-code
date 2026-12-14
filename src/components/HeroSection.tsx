'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useState, useRef } from 'react'
import { brand } from '@/data/catalog'
import { ThemeToggle } from './ThemeToggle'
import { VydoLogo } from './VydoLogo'

export function Instagram({ children = 'Instagram' }: { children?: React.ReactNode }) {
  return (
    <a
      aria-label={typeof children === 'string' ? children : 'Instagram'}
      className="lab-btn lab-social"
      href={brand.instagram}
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".6" />
      </svg>
      {children}
    </a>
  )
}

export function LabHeader() {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  useEffect(() => {
    const button = document.querySelector<HTMLElement>('.lab-menu')
    if (!button) return
    button.dataset.active = 'true'
    setOpen(button.getAttribute('aria-expanded') === 'true')
  }, [])
  const menu = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        menu.current?.focus()
      }
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open])
  return (
    <header className="lab-head">
      <VydoLogo />
      <button
        type="button"
        ref={menu}
        suppressHydrationWarning
        aria-controls={menuId}
        aria-expanded={open}
        className="lab-menu"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Fechar' : 'Menu'}
      </button>
      <nav suppressHydrationWarning id={menuId} aria-label="Principal" className={open ? 'expanded' : ''}>
        <Link onNavigate={() => setOpen(false)} href="/#gratuitos">
          Projetos
        </Link>
        <Link onNavigate={() => setOpen(false)} href="/ugc-studio">
          UGC Studio
        </Link>
        <Link onNavigate={() => setOpen(false)} href="/devs">
          Devs
        </Link>
        <a onClick={() => setOpen(false)} href={brand.prompts}>
          Prompts
        </a>
        <Link onNavigate={() => setOpen(false)} href="/#sobre">
          Sobre mim
        </Link>
        <a onClick={() => setOpen(false)} href={brand.community}>
          Comunidade
        </a>
        <Link onNavigate={() => setOpen(false)} href="/#pro">
          Área Pro
        </Link>
      </nav>
      <ThemeToggle />
      <Instagram />
    </header>
  )
}

export function HeroSection() {
  const gradient = useId()
  const [joke, setJoke] = useState(false)
  useEffect(() => {
    const orbit = document.querySelector<HTMLElement>('.lab-orbit')
    if (!orbit) return
    orbit.dataset.active = 'true'
    setJoke(orbit.getAttribute('aria-pressed') === 'true')
  }, [])
  return (
    <section className="lab-intro" id={brand.anchors.start}>
      <div className="lab-copy">
        <h1>
          Eu programo.
          <br />
          Você{' '}
          <span>
            aproveita
            <svg viewBox="0 0 340 24" preserveAspectRatio="none" aria-hidden="true">
              <path d="M4 18Q85 -1 220 5Q325 9 337 15Q199 9 83 20L6 24Z" fill="currentColor" />
            </svg>
          </span>
          .
        </h1>
        <p>
          Sou o Marcelo. Crio ferramentas gratuitas, prompts de IA e automações para facilitar seu
          dia a dia.
        </p>
        <div className="lab-row">
          <a className="lab-btn primary" href="#gratuitos">
            Explorar ferramentas
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3v17m-7-7 7 7 7-7" />
            </svg>
          </a>
          <Instagram>Seguir no Instagram</Instagram>
        </div>
      </div>
      <div className="lab-studio">
        <Image
          src="/hero-bg.jpg"
          alt=""
          fill
          preload
          sizes="(max-width: 700px) 165vw, (max-width: 1360px) 100vw, 1360px"
        />
        <button
          type="button"
          suppressHydrationWarning
          className="lab-orbit"
          aria-label={joke ? 'Aqui eu dou de graça — Lá ele!' : 'Brincar com o robô do laboratório'}
          aria-pressed={joke}
          onClick={() => setJoke(!joke)}
        >
          <svg viewBox="100 15 300 300" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id={gradient} x2=".8" y2="1">
                <stop stopColor="#86baff" />
                <stop offset=".4" stopColor="#545aff" />
                <stop offset="1" stopColor="#6124db" />
              </linearGradient>
            </defs>
            <g className="lab-bot" transform="rotate(-9 250 180)">
              <path d="M250 53v46" stroke="#24223c" strokeWidth="13" />
              <circle cx="250" cy="53" r="16" fill="#d4fc45" stroke="#24223c" strokeWidth="5" />
              <rect x="135" y="85" width="230" height="204" rx="76" fill="#33209b" />
              <rect
                x="135"
                y="76"
                width="230"
                height="202"
                rx="76"
                fill={'url(#' + gradient + ')'}
                stroke="#3731bb"
                strokeWidth="4"
              />
              <path
                d="M156 135q12-42 61-46"
                stroke="white"
                opacity=".45"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <rect
                x="155"
                y="115"
                width="179"
                height="119"
                rx="51"
                fill="#14142b"
                stroke="#9185ff"
                strokeWidth="5"
              />
              <g fill="#d4fc45">
                <rect x="189" y="148" width="30" height="51" rx="15" />
                <rect x="264" y={joke ? 172 : 148} width="30" height={joke ? 9 : 51} rx="15" />
              </g>
              <circle cx="199" cy="159" r="6" fill="white" />
              {!joke && <circle cx="274" cy="159" r="6" fill="white" />}
              <path
                d="M231 190q10 12 21 0"
                stroke="#d4fc45"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>
          </svg>
          <span suppressHydrationWarning aria-live="polite">{joke ? 'Aqui eu dou de graça — Lá ele!' : 'Me cutuca!'}</span>
        </button>
      </div>
    </section>
  )
}
