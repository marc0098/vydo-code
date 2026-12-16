'use client'

import { LabScene } from '@/components/LabScene'
import { useMemo, useState } from 'react'
import { brand } from '@/data/catalog'

const presets = {
  produto: { label: 'Produto físico', hook: 'Eu não esperava que isso resolvesse uma parte tão chata do meu dia.' },
  servico: { label: 'Serviço', hook: 'Eu estava fazendo isso do jeito mais difícil até conhecer este serviço.' },
  negocio: { label: 'Negócio local', hook: 'Se você mora por aqui, precisa conhecer este lugar.' },
} as const

export function UGCStudio() {
  const [kind, setKind] = useState<keyof typeof presets>('produto')
  const [product, setProduct] = useState('')
  const [audience, setAudience] = useState('')
  const [proof, setProof] = useState('')
  const [generated, setGenerated] = useState(false)
  const result = useMemo(() => {
    const name = product || 'seu produto'
    const person = audience || 'uma pessoa que ainda está procurando uma solução'
    const reason = proof || 'mostre uma característica concreta e verificável'
    return {
      hook: presets[kind].hook,
      brief: `Mostre ${name} sendo usado por ${person}. A cena precisa provar ${reason}. Grave em luz natural, com o celular na altura dos olhos e sem ler um texto decorado.`,
      scenes: [`0–3s · Gancho: ${presets[kind].hook}`, `3–12s · Contexto: mostre o problema de ${person} sem exagerar.`, `12–28s · Demonstração: ${name} em uso, com um detalhe visual que prove o benefício.`, `28–35s · Reação: diga o que mudou e para quem isso faz sentido.`, `35–40s · CTA: convide a pessoa a testar, visitar ou enviar uma mensagem.`],
    }
  }, [audience, kind, product, proof])

  return <section className="ugc-studio">
    <div className="ugc-hero lab-mast">
      <LabScene scene="ugc" />
      <p className="devs-kicker">UGC Studio</p>
      <h1>Da ideia ao roteiro.</h1>
      <p>Conte o que você quer divulgar e receba um plano de gravação com gancho, cenas e chamada final.</p>
    </div>
    <div className="ugc-layout">
      <form className="ugc-form" onSubmit={(event) => { event.preventDefault(); setGenerated(true) }}>
        <label>O que você vai divulgar?<select value={kind} onChange={(e) => setKind(e.target.value as keyof typeof presets)}>{Object.entries(presets).map(([value, item]) => <option value={value} key={value}>{item.label}</option>)}</select></label>
        <label>Produto, serviço ou lugar<input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="Ex.: cafeteria com brunch aos domingos" /></label>
        <label>Para quem é?<input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Ex.: pessoas que trabalham no centro" /></label>
        <label>Qual prova você consegue mostrar?<textarea value={proof} onChange={(e) => setProof(e.target.value)} placeholder="Ex.: preparo na hora, antes/depois, prazo, textura, resultado..." /></label>
        <button className="lab-btn primary" type="submit">Montar meu plano UGC</button>
      </form>
      <div className={`ugc-result ${generated ? 'is-ready' : ''}`} aria-live="polite">
        {!generated ? <><span className="ugc-result-mark">◎</span><h2>Seu plano aparece aqui</h2><p>Preencha os quatro campos. O resultado vai organizar a gravação em cenas, prova e CTA.</p></> : <><p className="devs-kicker">Plano de gravação</p><h2>{result.hook}</h2><div className="ugc-block"><b>Briefing visual</b><p>{result.brief}</p></div><div className="ugc-block"><b>Roteiro em cenas</b><ol>{result.scenes.map((scene) => <li key={scene}>{scene}</li>)}</ol></div><div className="ugc-actions"><button type="button" className="lab-btn" onClick={() => navigator.clipboard?.writeText(`${result.hook}\n\n${result.brief}\n\n${result.scenes.join('\n')}`)}>Copiar plano</button><a className="lab-btn" href={brand.instagram} target="_blank" rel="noreferrer">Ver bastidores</a></div></>}
      </div>
    </div>
  </section>
}
