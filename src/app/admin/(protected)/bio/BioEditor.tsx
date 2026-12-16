'use client'

import { startTransition, useActionState, useState } from 'react'
import { badges, initialBio, type BioLink } from '@/data/bio'
import { BioShowcase } from '@/app/bio/BioShowcase'
import { saveBio } from './action'
import '@/app/bio/bio.css'

export function BioEditor({links}:{links:BioLink[]}) {
  const [draft,setDraft]=useState(links)
  const [result,submit,pending]=useActionState(saveBio,'')
  const [dirty,mark]=useState(false)
  const visible=draft.filter(link=>link.enabled)
  function update(index:number,patch:Partial<BioLink>){
    mark(true)
    setDraft(prev=>prev.map((link,i)=>i===index?{...link,...patch}:link))
  }
  return <div className="bio-editor">
    <form action={submit} onSubmit={event=>{
      // Preserve the controlled draft when React completes the form action.
      event.preventDefault()
      const data=new FormData(event.currentTarget)
      mark(false)
      startTransition(()=>submit(data))
    }}>
      <div className="admin-page-header"><h1 className="admin-page-title">Link da bio</h1></div>
      <p>Use <strong>vydocode.com.br/bio</strong> no Instagram. Fora do aplicativo, o visitante vai para a página inicial.</p>
      <fieldset disabled={pending}>
        {draft.map(({id,title,href,enabled,badge},index)=>
          <details key={id} open={id==='reels'}>
            <summary>{id==='reels'?'Último Reels':initialBio[index].title}<span data-active={enabled}>{enabled?'Visível':'Oculto'}</span></summary>
            <div>
              <label className="be-toggle"><input type="checkbox" checked={enabled} name={id+'-enabled'} onChange={e=>update(index,{enabled:e.target.checked})}/> Mostrar na bio</label>
              {id==='reels'&&<p>Escolha a ferramenta do vídeo mais recente. O destaque aparece no topo quando ativado.</p>}
              <label>Texto do botão<input name={id+'-title'} value={title} maxLength={65} onChange={e=>update(index,{title:e.target.value})}/></label>
              <label>Destino<input name={id+'-href'} value={href} placeholder="/story-lab ou https://…" maxLength={1500} onChange={e=>update(index,{href:e.target.value})}/></label>
              <label>Selo<select name={id+'-badge'} value={badge} onChange={e=>update(index,{badge:e.target.value})}>{badges.map(b=><option key={b} value={b}>{b||'Sem selo'}</option>)}</select></label>
            </div>
          </details>)}
      </fieldset>
      <div className="be-save">
        <span role="status">{pending?'Salvando…':dirty?'Alterações sem salvar':result}</span>
        <button disabled={pending}>Salvar bio</button>
      </div>
    </form>
    <section aria-label="Prévia da bio">
      <h2>Prévia · {visible.length} {visible.length===1?'botão':'botões'}</h2>
      <BioShowcase links={visible} preview/>
    </section>
  </div>
}
