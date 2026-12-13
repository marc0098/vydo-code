import Link from 'next/link'

export function VydoLogo({ showLabel = true }: { showLabel?: boolean }) {
  return (
    <Link href="/" className="brand-logo" aria-label="Vydo Code Lab — Início">
      <span className="brand-mark-code" aria-hidden="true">
        &lt;/&gt;
      </span>
      {showLabel && <span className="brand-name">vydo code lab</span>}
    </Link>
  )
}
