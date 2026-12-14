'use client'
import { useEffect, useRef, useState } from 'react'
import { stickers, colors, collections, designs, photos, thumbnail, draw } from './art'
import { brand } from '@/data/catalog'
import { faces } from './lettering'
import { albums,brief,groups,penLines } from './editions'

const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const key='vydo-story-favorites'
function Tile({name,design,color,ready}:typeof stickers[number]&{ready:boolean}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const ctx=ref.current!.getContext('2d')!
    ctx.clearRect(0,0,400,280)
    ctx.save();ctx.scale(.4,.4);draw(ctx,name,design,color);ctx.restore()
  },[name,design,color,ready])
  return <canvas ref={ref} width="400" height="280" aria-hidden="true"/>
}
export function Studio(){
  const [ready,setReady]=useState(false)
  const [group,filter]=useState('Todas')
  const [query,search]=useState('')
  const [favorites,save]=useState<string[]>([])
  const [item,choose]=useState(stickers[0])
  const [name,edit]=useState(item.name)
  const [ink,tint]=useState(item.color)
  const [style,design]=useState(item.design)
  const [bg,background]=useState(photos[item.photo])
  const [custom,personalize]=useState(false)
  const [loaded,load]=useState<HTMLImageElement>()
  const photo=loaded?.getAttribute('src')===bg?loaded:undefined
  const [pos,move]=useState({x:50,y:item.y})
  const [size,resize]=useState(94)
  const [shade,dim]=useState(28)
  const [message,say]=useState('')
  const [fallback,show]=useState('')
  const [opened,open]=useState(false)
  const frame=useRef<HTMLCanvasElement>(null)
  const panel=useRef<HTMLElement>(null)
  const upload=useRef('')
  useEffect(()=>{
    try{
      const ids=JSON.parse(localStorage.getItem(key)||'[]')
      if(Array.isArray(ids))save(stickers.filter(s=>ids.includes(s.id)).map(s=>s.id))
    }catch{}
    // Register the lettering faces independently of CSS swaps during navigation.
    const fonts=faces.map(face=>new FontFace(face,'url(/fonts/'+face+'.woff2)'))
    let active=true
    Promise.allSettled([...fonts.map(font=>font.load()),document.fonts.load('italic 100px Editorial'),document.fonts.load('900 100px Tight')]).then(results=>{
      if(!active)return
      fonts.filter(font=>font.status==='loaded').forEach(font=>document.fonts.add(font))
      if(results.some(result=>result.status==='rejected')) say('Algumas fontes não carregaram. Recarregue a página antes de exportar.')
      setReady(true)
    })
    return ()=>{
      active=false
      fonts.forEach(font=>document.fonts.delete(font))
      URL.revokeObjectURL(upload.current)
    }
  },[])
  useEffect(()=>{
    const image=new Image()
    load(undefined)
    image.onload=()=>load(image)
    image.onerror=()=>say('Não consegui abrir a foto. Escolha outra imagem.')
    image.src=bg
    return ()=>{image.onload=image.onerror=null}
  },[bg])
  const width=size*10.8
  const bound=(v:number,min:number)=>Math.max(min,Math.min(100-min,v))
  const x=bound(pos.x,size/2),y=bound(pos.y,size*.197)
  useEffect(()=>{
    show('')
    const c=frame.current!.getContext('2d')!
    c.clearRect(0,0,1080,1920)
    if(!photo)return
    const scale=Math.max(1080/photo.width,1920/photo.height)
    const w=photo.width*scale,h=photo.height*scale
    c.drawImage(photo,(1080-w)/2,(1920-h)/2,w,h)
    c.fillStyle='rgba(0,0,0,'+shade/100+')'
    c.fillRect(0,0,1080,1920)
    c.save()
    c.lineCap='round'
    c.lineJoin='round'
    // The selected sticker owns its lettering and ornament. A custom upload
    // replaces only the photo layer, so keep the selected artwork intact.
    for(const line of penLines(item.photo)){
      c.strokeStyle=line.color
      c.lineWidth=line.width
      c.setLineDash(line.dash)
      c.stroke(new Path2D(line.d))
    }
    c.restore()
    c.save()
    c.translate(x*10.8-width/2,y*19.2-width*.35)
    c.scale(width/1000,width/1000)
    if(style>=8||[0,2,4,6].includes(style)){
      c.shadowColor='rgba(0,0,0,.58)'
      c.shadowBlur=14
      c.shadowOffsetY=4
    }
    draw(c,name,style,ink)
    c.restore()
  },[photo,bg,item.photo,x,y,width,shade,name,style,ink,ready])
  function exportArt(mode:'story'|'sticker'|'copy'|'share'){
    const story=mode==='story'||mode==='share'
    const canvas=story?frame.current!:document.createElement('canvas')
    if(!story){
      canvas.width=1000;canvas.height=700
      draw(canvas.getContext('2d')!,name,style,ink)
    }
    const fileName=story?'vydo-story.png':'vydo-figurinha.png'
    const data=canvas.toDataURL()
    say('')
    show('')
    async function deliver(){
      try{
        if(mode==='copy'||mode==='share'){
          const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject()))
          if(mode==='copy'){
            await navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
            say('Figurinha copiada. Cole onde aceitar imagens.')
          }else await navigator.share({files:[new File([blob],fileName,{type:blob.type})]})
        }else{
          const a=document.createElement('a')
          a.href=data;a.download=fileName
          document.body.append(a);a.click();a.remove()
          show(data)
        }
      }catch(error){
        if(error instanceof Error&&error.name==='AbortError')return
        say('Esta ação está indisponível neste navegador.')
        show(data)
      }
    }
    void deliver()
  }
  const visible=stickers.filter(s=>(group==='Todas'||s.group===group||('category' in s&&s.category===group)||(group==='Favoritas'&&favorites.includes(s.id)))&&normalize([s.group,s.name.replace('|',' '),designs[s.design]].join(' ')).includes(normalize(query.trim())))
  const prompt=brief(item.group,name,style,designs[style],ink,x,y,size,shade)
  const field=useRef<HTMLTextAreaElement>(null)
  const [feedback,notify]=useState('')
  useEffect(()=>notify(''),[prompt])
  async function copyPrompt(){
    try{
      await navigator.clipboard.writeText(prompt)
      notify('Prompt copiado! Cole junto com sua foto na IA de imagem.')
    }catch{
      if(field.current)field.current.closest('details')!.open=true
      field.current?.focus()
      field.current?.select()
      notify('Texto selecionado. Use Copiar no menu do dispositivo.')
    }
  }
  const invalid=!ready||!name.replace('|','').trim()
  function place(e:React.PointerEvent<HTMLCanvasElement>){
    const r=e.currentTarget.getBoundingClientRect()
    move({x:100*(e.clientX-r.left)/r.width,y:100*(e.clientY-r.top)/r.height})
  }
  return <main className="sl">
    <div className="sl-title"><h1>Story Lab</h1><p>{stickers.length} figurinhas para seus Stories. Escolha uma foto e edite cada detalhe.</p></div>
    <div className="sl-layout">
      <div>
        <input type="search" aria-label="Buscar figurinhas" placeholder="Buscar por café, oferta, agenda…" value={query} onChange={e=>search(e.target.value)}/>
        <div className="sl-row">{['Todas',...groups,'Favoritas'].map(g=><button key={g} aria-pressed={group===g} onClick={()=>filter(g)}>{g}</button>)}</div>
        <select aria-label="Coleção" value={groups.includes(group)||group==='Favoritas'?'Todas':group} onChange={e=>filter(e.target.value)}>
          <option value="Todas">Todas as coleções</option>
          {[...albums.map(a=>a[0]),...Object.keys(collections)].map(g=><option key={g}>{g}</option>)}
        </select>
        <div className="sl-grid">
          {visible.map(s=>{
            const label=s.name.replace('|',' '),saved=favorites.includes(s.id)
            return <div key={s.id} className="sl-piece">
              <button aria-label={'Editar '+label} aria-pressed={item.id===s.id} onClick={()=>{
                choose(s);edit(s.name);design(s.design);tint(s.color);say('');show('');open(true)
                if(!custom){background(photos[s.photo]);move({x:50,y:s.y});resize(94);dim(28)}
                if(matchMedia('(max-width: 850px)').matches)requestAnimationFrame(()=>panel.current?.scrollIntoView())
              }}>
                <img loading="lazy" alt="" src={thumbnail(photos[s.photo])}/>
                {s.photo>=18 && <svg aria-hidden="true" className="sl-pen" viewBox="0 0 1080 1920" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  {penLines(s.photo).map(line=><path key={line.d} d={line.d} stroke={line.color} strokeWidth={line.width} strokeDasharray={line.dash.join(' ')||undefined}/>)}
                </svg>}
                <span style={{top:s.y+'%'}}><Tile {...s} ready={ready}/></span>
              </button>
              <button aria-label={'Favoritar '+label} aria-pressed={saved} onClick={()=>{
                const next=saved?favorites.filter(id=>id!==s.id):[...favorites,s.id]
                save(next)
                try{localStorage.setItem(key,JSON.stringify(next))}catch{say('Favoritos disponíveis só nesta visita.')}
              }}><svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill={saved?'currentColor':'none'}><path d="M12 21 3 12C-2 5 6 0 12 6 18 0 26 5 21 12Z"/></svg></button>
            </div>
          })}
        </div>
        {!visible.length&&<p>{group==='Favoritas'?'Toque no coração para guardar uma figurinha.':'Nenhuma figurinha encontrada.'} <button onClick={()=>{filter('Todas');search('')}}>Ver todas</button></p>}
      </div>
      <aside ref={panel} className={opened?'editing':''} aria-label="Editar Story">
        <button className="sl-back" onClick={()=>{open(false);document.querySelector('.sl-title')?.scrollIntoView()}}>Voltar à galeria</button>
        <div className="sl-prompt">
          <button className="sl-primary" disabled={invalid} onClick={copyPrompt}>Copiar prompt</button>
          <small role="status">{feedback||'Cole com a sua foto em uma IA de imagem. O texto acompanha suas edições.'}</small>
          <details>
            <summary>Ver prompt completo</summary>
            <textarea aria-label="Prompt completo" ref={field} readOnly value={prompt} onFocus={e=>e.target.select()}/>
          </details>
        </div>
        <div className="sl-work">
          <div>
            <canvas ref={frame} width="1080" height="1920" aria-label="Prévia do Story" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);place(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))place(e)}}/>
            <small>Arraste a figurinha na foto</small>
            <div className="sl-photos" key={item.group}>
              {[...new Set([item.photo,...stickers.filter(s=>s.group===item.group).map(s=>s.photo),...photos.map((_,i)=>i)])].map(i=>
                <button key={i} aria-pressed={photos[i]===bg} aria-label={'Foto '+(i+1)} onClick={()=>{background(photos[i]);say('')}}>
                  <img loading="lazy" alt="" src={thumbnail(photos[i])}/>
                </button>)}
            </div>
            <label className="sl-upload">Usar minha foto<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
              const file=e.target.files?.[0]
              if(!file)return
              URL.revokeObjectURL(upload.current)
              upload.current=URL.createObjectURL(file)
              personalize(true);background(upload.current);say('');e.target.value=''
            }}/></label>
          </div>
          <div className="sl-options">
            <label className="sl-lock"><input type="checkbox" checked={custom} onChange={e=>personalize(e.target.checked)}/>Manter foto ao trocar</label>
            {name.split('|').map((v,i)=><label key={i}>Linha {i+1}<input maxLength={24} value={v} onChange={e=>edit(name.split('|').map((t,j)=>j===i?e.target.value.replaceAll('|',''):t).join('|'))}/></label>)}
            <label>Estilo<select value={style} onChange={e=>design(Number(e.target.value))}>{designs.map((d,i)=><option key={d} value={i}>{d}</option>)}</select></label>
            <div className="sl-colors">{colors.map(c=><button key={c} aria-label={'Cor '+c} style={{background:c}} aria-pressed={c===ink} onClick={()=>tint(c)}/>)}<input aria-label="Outra cor" type="color" value={ink} onChange={e=>tint(e.target.value)}/></div>
            <label>Tamanho<input type="range" min="20" max="100" value={size} onChange={e=>resize(+e.target.value)}/></label>
            <label>Escurecer foto<input type="range" value={shade} max="85" onChange={e=>dim(+e.target.value)}/></label>
            <details><summary>Posição</summary>
              <label>Horizontal<input type="range" value={x} onChange={e=>move({...pos,x:+e.target.value})}/></label>
              <label>Vertical<input type="range" value={y} onChange={e=>move({...pos,y:+e.target.value})}/></label>
            </details>
            <button disabled={invalid} onClick={()=>exportArt('copy')}>Copiar figurinha</button>
            <button disabled={invalid} onClick={()=>exportArt('sticker')}>Baixar figurinha PNG</button>
            <button className="sl-primary" disabled={invalid||!photo} onClick={()=>exportArt('story')}>Baixar Story</button>
            <button disabled={invalid||!photo} onClick={()=>exportArt('share')}>Compartilhar Story</button>
          </div>
        </div>
        <p role="status">{message}</p>
        {fallback&&<div className="sl-save">Se precisar, segure a imagem para salvar.<img src={fallback} alt="Arte pronta para salvar"/></div>}
        <small>Foto processada neste dispositivo. Story de 1080 × 1920 px.</small>
        <p>Publicou? Marque <a href={brand.instagram}>@marcelo.vydo</a> ou <a href="/ugc-studio">planeje seu vídeo UGC</a>.</p>
      </aside>
    </div>
  </main>
}
