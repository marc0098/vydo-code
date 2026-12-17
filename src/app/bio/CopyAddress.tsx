'use client'

import { useRef, useState } from 'react'

export function CopyAddress({ address, pix=false }: { address: string; pix?: boolean }) {
  const field = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
      setMessage(pix?'Chave Pix copiada!':'Link copiado! Cole no navegador do celular.')
    } catch {
      field.current?.focus()
      field.current?.select()
      setMessage('Pressione o campo e escolha Copiar.')
    }
  }
  return (
    <>
      <div className="bio-address">
        <input ref={field} readOnly aria-label={pix?'Chave Pix':'Endereço do Lab'} value={address} onFocus={e => e.target.select()} />
        <button type="button" onClick={copy}>Copiar</button>
      </div>
      <div role="status">{message}</div>
    </>
  )
}
