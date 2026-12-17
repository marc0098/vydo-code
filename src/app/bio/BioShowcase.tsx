'use client'

import { useCallback, useState } from 'react'
import { brand } from '@/data/catalog'
import { bioURL, launchURL, type BioId, type BioLink } from '@/data/bio'
import Image from 'next/image'
import { BioMascot, recordBioToolVisit } from './BioMascot'
import { CopyAddress } from './CopyAddress'

const art:Partial<Record<BioId,[string,string]>>={
  ugc:['/cards/muse-ugc.png','Vídeos para criadores'],
  devs:['/cards/skill-gsap.jpg','Skills e repositórios'],
  flow:['/cards/vydoflow-real.jpg','CRM e automações no WhatsApp'],
}
const paths:Partial<Record<BioId,string>>={
  all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM17.5 14v7M14 17.5h7',
  community:'M14 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M16 4a3 3 0 0 1 0 6m1 4q5 0 5 6',
  contact:'M21 11a9 9 0 0 1-13 8l-6 2 2-6a9 9 0 1 1 17-4ZM8 8q1 6 7 7',
  coffee:'M3 8h14v5a7 7 0 0 1-14 0ZM17 9h2a3 3 0 0 1 0 6h-2M8 5V2m5 3V2M2 22h17',
  instagram:'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 7h.1',
  tiktok:'M13 3h3q1 4 5 4v3q-3 0-5-2v7a6 6 0 1 1-7-6v3a3 3 0 1 0 4 3Z',
  reels:'M3 7h18M6 2l3 5m4-5 3 5M6 2h12q3 0 3 3v14q0 3-3 3H6q-3 0-3-3V5q0-3 3-3ZM10 11l5 3-5 3Z',
}
function Cover({id}:{id:'sites'|'stories'}){
  return <span className="bio-cover" aria-hidden="true">
    {id==='sites'?<span className="bio-window">
      <span>•••</span>
      <Image alt="" src="/criador-de-sites/fotos/modelos/photo-1495474472287-4d71bcdd2085.webp" width={160} height={140} unoptimized/>
      <em>Café<br/>de casa.</em><small>Ver cardápio ↗</small>
    </span>:['31','influencer/100','influencer/1'].map((file,i)=>
      <span className="bio-print" key={file}>
        <Image alt="" src={'/story-lab/'+file+'-sm.webp'} width={100} height={178} unoptimized/>
        <em>{['Unhas do mês','bom dia!','meu café'][i]}</em>
      </span>)}
  </span>
}
function Icon({id}:{id?:BioId}){
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={id?paths[id]:'M5 19 19 5M6 5h13v13'}/>
  </svg>
}

export function BioShowcase({links,platform='android',fallback,preview=false}:{
  links:BioLink[],platform?:'android'|'ios'|'other',fallback?:string,preview?:boolean
}) {
  const [help,setHelp]=useState(fallback)
  const [showPix,setShowPix]=useState(false)
  const [highlightedId,setHighlightedId]=useState<BioId|null>(null)
  const [hoveredCard,setHoveredCard]=useState<BioId|null>(null)
  const handleHighlight=useCallback((target:BioId|null)=>{
    setHighlightedId(target)
  },[])
  const selected=links.find(link=>link.id===help)
  const address=selected && bioURL(selected.href)?.href
  function card(link:BioLink){
    const {id,title,badge}=link
    const isCoffee = id==='coffee'
    const href=launchURL(link,platform)
    const external=/^(intent|x-safari-https):/.test(href)
    const image=art[id]
    const isHighlighted = highlightedId===id
    return <a key={id} className={'bio-item bio-'+id+(isHighlighted?' bio-item-glow':'')} href={preview?undefined:isCoffee?'#pix':href}
      target={!isCoffee && href.startsWith('x-safari-https:')?'_blank':undefined} rel="noopener noreferrer"
      onMouseEnter={()=>!preview && setHoveredCard(id)}
      onMouseLeave={()=>!preview && setHoveredCard(curr=>curr===id?null:curr)}
      onFocus={()=>!preview && setHoveredCard(id)}
      onBlur={()=>!preview && setHoveredCard(curr=>curr===id?null:curr)}
      onClick={event=>{
        if(preview)return
        if(isCoffee){event.preventDefault();setHelp(undefined);setShowPix(true);return}
        recordBioToolVisit(id)
        if(external)setHelp(id)
      }}>
      {id==='sites'||id==='stories'?<Cover id={id}/>:image?
        <span className="bio-shot" style={{backgroundImage:'url('+image[0]+')'}}/>:
        paths[id]&&<span className="bio-symbol"><Icon id={id}/></span>}
      <span className="bio-label">
        {id==='reels'&&<small>Último Reels</small>}
        <strong>{title||'Sem título'}</strong>
        {image&&<small>{image[1]}</small>}
      </span>
      {badge&&<span className="bio-badge">{badge}</span>}
      <Icon/>
    </a>
  }
  const social=(link:BioLink)=>link.id==='instagram'||link.id==='tiktok'
  return <div className="bio-wrap" data-theme="light">
    <header className="bio-banner">
      <div className="bio-by"><b>&lt;/&gt;</b> vydo code lab</div>
      <h1>Eu crio!<br/><span>Você aproveita.<svg viewBox="0 0 220 12" aria-hidden="true"><path fill="currentColor" d="M1 8Q105 -6 218 8Q131 4 2 12Z"/></svg></span></h1>
      <p>Por Marcelo · @marcelo.vydo</p>
      <BioMascot links={links} preview={preview} activeCard={hoveredCard} onHighlight={handleHighlight} />
    </header>
    <div className="bio-links">
      {links.filter(link=>!social(link)).map(card)}
    </div>
    {!preview&&<details className="bio-guide">
      <summary>Como abrir no navegador?</summary>
      <p>Toque na ferramenta. Se o Instagram bloquear a saída, copie o link escolhido e cole no navegador do celular.</p>
      <CopyAddress address={brand.site}/>
    </details>}
    <footer>{links.filter(social).map(card)}</footer>
    {!links.length&&<p>{preview?'Todos os botões estão ocultos.':'Nenhum link disponível no momento.'}</p>}
    {!preview&&showPix&&<aside className="bio-help" aria-label="Chave Pix para cafezinho">
      <button aria-label="Fechar Pix" onClick={()=>setShowPix(false)}>×</button>
      <strong>Pagar um cafezinho</strong>
      <p>Chave Pix (CNPJ <strong>{brand.cnpj}</strong>). Copie abaixo e cole no app do seu banco:</p>
      <CopyAddress key="pix" address={brand.pixKey} pix/>
    </aside>}
    {!preview&&selected&&address&&<aside className="bio-help" aria-label="Alternativas para abrir o link">
      <button aria-label="Fechar ajuda" onClick={()=>setHelp(undefined)}>×</button>
      <strong>{selected.title}</strong>
      <p>Não abriu? Copie este link e cole no {platform==='ios'?'Safari':'navegador do celular'}.</p>
      <CopyAddress key={address} address={address}/>
      <a href={address}>Continuar aqui mesmo</a>
    </aside>}
  </div>
}
