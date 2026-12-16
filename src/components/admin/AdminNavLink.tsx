'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function AdminNavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname()
  const current = path === href
  const section = href === '/admin/conteudos' && path.startsWith(href + '/') && path !== href + '/novo'
  return (
    <Link href={href}
      className={href === '/admin/conteudos/novo' ? 'admin-nav-link admin-nav-link--cta' : 'admin-nav-link'}
      aria-current={current ? 'page' : section ? 'location' : undefined}>
      {children}
    </Link>
  )
}
