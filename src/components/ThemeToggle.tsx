'use client'

import { useEffect, useState } from 'react'
import { MoonIcon, SunIcon } from '@/components/icons/src'

const STORAGE_KEY = 'vydo-theme'

export function ThemeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    try {
      const saved = document.documentElement.dataset.theme || localStorage.getItem(STORAGE_KEY)
      const isDark = saved === 'dark'
      setDark(isDark)
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
    } catch {
      document.documentElement.dataset.theme ||= 'light'
      setDark(document.documentElement.dataset.theme === 'dark')
    }
  }, [])

  const toggle = (nextDark: boolean) => {
    setDark(nextDark)
    document.documentElement.setAttribute('data-theme', nextDark ? 'dark' : 'light')
    try {
      localStorage.setItem(STORAGE_KEY, nextDark ? 'dark' : 'light')
    } catch {
      // ignore storage errors
    }
  }

  return (
    <div className="vydo-theme-pill" role="group" aria-label="Alternar tema">
      <button
        type="button"
        suppressHydrationWarning
        data-mode="light"
        className={`vydo-theme-btn ${!dark ? 'is-active' : ''}`}
        onClick={() => toggle(false)}
        aria-pressed={!dark} aria-label="Tema claro"
        title="Tema claro (VydoFlow)"
      >
        <SunIcon size={16} />
      </button>
      <button
        type="button"
        suppressHydrationWarning
        data-mode="dark"
        className={`vydo-theme-btn ${dark ? 'is-active' : ''}`}
        onClick={() => toggle(true)}
        aria-pressed={dark} aria-label="Tema escuro"
        title="Tema escuro"
      >
        <MoonIcon size={16} />
      </button>
    </div>
  )
}
