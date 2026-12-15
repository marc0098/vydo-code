'use client'

import { useRef, useState } from 'react'

export function CopyAddress({ address }: { address: string }) {
  const field = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
      setMessage('Link copiado! Cole no navegador do celular.')
    } catch {
      field.current?.focus()
      field.current?.select()
      setMessage('Segure o endereço e escolha Copiar.')
    }
  }
  return (
    <>
      <div className="bio-address">
        <input ref={field} readOnly aria-label="Endereço do Lab" value={address} onFocus={e => e.target.select()} />
        <button type="button" onClick={copy}>Copiar</button>
      </div>
      <div role="status">{message}</div>
    </>
  )
}
