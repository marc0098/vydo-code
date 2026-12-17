'use client'
import { blankKit, decorations, surface, cutPhoto, formatFrame, png, db, download, motions, composite, record, type Cut, type Ornament, type Kit } from './pro'
import { isAuthorizedHost } from '@/lib/domain-lock'
import { sendMetricEvent } from '@/components/MetricsTracker'
import { flushSync } from 'react-dom'
import { LabScene } from '@/components/LabScene'
import {detectHand,smooth,type Point} from './hand'
import { useMemo, useEffect, useRef, useState } from 'react'
import { stickers, colors, designs, photos, thumbnail, draw } from './art'
import { brand } from '@/data/catalog'
import { families, labels, fontName, fontSpec, withFace, empty, caption, type Caption, validFont, captionsFrom, effects, aligns, limit } from './typography'
import { brief,penLines } from './editions'

import { covers, firstCover } from './influencer'

const styles=['Todos','Influencer','Traços e ilustrações']
const counts=[stickers.length,covers.length,stickers.length-covers.length]
const extraColors=['#ffffff','#ff4f8b','#ffd166','#38d399','#38bdf8','#a855f7']
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()

function ColorPalette({value,palette,onChange}:{value:string,palette:string[],onChange:(color:string)=>void}){
  const swatches=[...new Set([...palette,...colors,...extraColors])]
  return (
    <div className="sl-colors">
      {swatches.map(color=>(
        <button key={color} type="button" aria-label={'Cor '+color} style={{background:color}}
          aria-pressed={value.toLowerCase()===color.toLowerCase()} onClick={()=>onChange(color)}/>
      ))}
      <label className="sl-color-pick" title="Escolher qualquer cor">
        <span>+ Cor</span>
        <input type="color" aria-label="Escolher qualquer cor" value={value} onChange={e=>onChange(e.target.value)}/>
      </label>
    </div>
  )
}
const key='vydo-story-favorites'
function Tile({name,design,color,ready}:typeof stickers[number]&{ready:boolean}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current!
    if(!ready)return
    function render(visible:boolean){
      // Keep only nearby previews at full resolution on mobile.
      canvas.width=visible?400:10
      canvas.height=visible?280:7
      if(!visible)return
      const ctx=canvas.getContext('2d')!
      ctx.scale(.4,.4)
      draw(ctx,name,design,color)
    }
    if(typeof IntersectionObserver==='undefined'){render(true);return}
    const observer=new IntersectionObserver(([entry])=>render(entry.isIntersecting),{rootMargin:'650px'})
    observer.observe(canvas)
    return ()=>observer.disconnect()
  },[name,design,color,ready])
  return <canvas ref={ref} width="10" height="7" aria-hidden="true"/>
}
const identity={dx:0,dy:0,zoom:100,angle:0,flip:false,hide:false,color:'',weight:0}
type Adjust=typeof identity
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
type Pose={x:number,y:number,scale:number,angle:number}
const initialCrop:Pose={x:540,y:960,scale:100,angle:0}

// Keep the rotated viewport inside the photograph, even at its minimum zoom.
function cropPhoto(image:HTMLImageElement,pose:Pose){
  const angle=pose.angle*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle)
  const w=1080*Math.abs(cos)+1920*Math.abs(sin)
  const h=1080*Math.abs(sin)+1920*Math.abs(cos)
  const ratio=Math.max(w/image.width,h/image.height)*pose.scale/100
  const width=image.width*ratio,height=image.height*ratio
  const dx=pose.x-540,dy=pose.y-960
  const u=clamp(dx*cos+dy*sin,(w-width)/2,(width-w)/2)
  const v=clamp(dy*cos-dx*sin,(h-height)/2,(height-h)/2)
  return {...pose,x:540+u*cos-v*sin,y:960+u*sin+v*cos,width,height}
}

function parts(id:number){
  return penLines(id).flatMap(line=>line.d.split(/(?=M)/).map(d=>({...line,d})))
}
function center(d:string){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d',d)
  const length=path.getTotalLength()
  const pts=Array.from({length:41},(_,i)=>path.getPointAtLength(length*i/40))
  const mid=(v:number[])=>(Math.min(...v)+Math.max(...v))/2
  return {x:mid(pts.map(p=>p.x)),y:mid(pts.map(p=>p.y))}
}
export function Studio(){
  const [ready,setReady]=useState(false)
  const [collection,setCollection]=useState(0)
  const [objectsOnly,setObjectsOnly]=useState(false)
  const [group,filter]=useState('Todas')
  const [query,search]=useState('')
  const [favorites,save]=useState<string[]>([])
  const [item,choose]=useState(stickers[0])
  const [name,edit]=useState(item.name)
  const [ink,tint]=useState(item.color)
  const [style,design]=useState(item.design)
  const [bg,background]=useState(photos[item.photo])
  const [custom,personalize]=useState(false)
  const [crop,setCrop]=useState(initialCrop)
  const changedPhoto=bg!==photos[item.photo]
  const [loaded,load]=useState<HTMLImageElement>()
  const photo=loaded?.getAttribute('src')===bg?loaded:undefined
  const [pos,move]=useState({x:50,y:item.y})
  const [size,resize]=useState(94)
  const [shade,dim]=useState(28)
  const [message,say]=useState('')
  const [fallback,show]=useState('')
  useEffect(()=>()=>{if(fallback)URL.revokeObjectURL(fallback)},[fallback])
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
    const fonts=families.slice(0,9).map(face=>new FontFace(face,'url(/fonts/'+face+'.woff2)'))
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
  const [tab,setTab]=useState('Texto')
  const [photoLimit,setPhotoLimit]=useState(30)
  const photoOptions=useMemo(()=>[...new Set([item.photo,...stickers.filter(s=>s.group===item.group).map(s=>s.photo),...photos.map((_,i)=>i)])],[item])
  const [removed,setRemoved]=useState<string[]>([])
  const tray=useRef<HTMLDivElement>(null)
  useEffect(()=>{if(tray.current)tray.current.scrollTop=0},[tab,opened])
  useEffect(()=>{
    if(!opened)return
    const view=window.visualViewport
    const fit=()=>{
      panel.current?.style.setProperty('--screen', (view?.height??innerHeight)+'px')
      panel.current?.toggleAttribute('data-keyboard',!!view&&innerHeight-view.height>120)
      panel.current?.style.setProperty('--offset', (view?.offsetTop??0)+'px')
    }
    fit()
    view?.addEventListener('resize',fit)
    view?.addEventListener('scroll',fit)
    return ()=>{view?.removeEventListener('resize',fit);view?.removeEventListener('scroll',fit)}
  },[opened])
  const [selected,select]=useState('title')
  const [changes,change]=useState<Record<string,Adjust>>({})
  const [trace,setTrace]=useState('')
  const [drawing,drawMode]=useState(false)
  const [busy,pending]=useState(false)
  const [info,status]=useState('')
  const request=useRef(0)
  const points=useRef<Point[]>([])
  const fingers=useRef(new Map<number,Point>())
  const gesture=useRef<{key:string,base:Pose,start:ReturnType<typeof contact>}|null>(null)
  const [kit,setKit]=useState(blankKit)
  const [face,setFace]=useState('')
  const [logo,setLogo]=useState<HTMLImageElement>()
  const [typeface,type]=useState(-1)
  const [captions,setCaptions]=useState<Caption[]>([])
  const input=useRef<HTMLTextAreaElement>(null)
  const index=selected.startsWith('text')?Number(selected.slice(4)):-1
  const target=captions[index]
  const patchText=(patch:Partial<Caption>)=>setCaptions(old=>old.map((v,i)=>i===index?{...v,...patch}:v))
  function addText(copy=false){
    if(captions.length>=12)return
    cancel()
    const key='text'+captions.length
    const v=copy&&target?target:{...empty,font:typeface<0?0:typeface}
    const ctx=frame.current?.getContext('2d')
    const gap=copy&&ctx ? caption(ctx,v,face,false).h*active.zoom/100+24 : 0
    const dy=active.dy+gap*1.5>930?active.dy-gap:active.dy+gap
    flushSync(()=>{
      setCaptions([...captions,v])
      change(old=>({...old,[key]:copy?{...active,dy:clamp(dy,-880,880)}:{...identity,dy:(y<50?300:-300)+(captions.length%3-1)*130}}))
      select(key);setTab('Texto')
    })
    input.current?.focus()
  }
  function resetText(){
    setCaptions([]);type(-1)
  }
  const [extras,setExtras]=useState<Ornament[]>([])
  const [cut,setCut]=useState<Cut>()
  const [pick,setPick]=useState(false)
  const [edge,setEdge]=useState(8)
  const [stroke,setStroke]=useState('#ffffff')
  const [format,setFormat]=useState(1920)
  const [motion,setMotion]=useState(motions[0])
  const [project,setProject]=useState('')
  const [library,setLibrary]=useState<string[]>([])
  const [batch,setBatch]=useState<string[]>([])
  const [notice,tell]=useState('')
  const [working,work]=useState(false)
  const savedTrace=useRef<{bg:string;id:string;trace:string}|null>(null)
  const still=useRef<{base:HTMLCanvasElement;letters:HTMLCanvasElement}|null>(null)
  const buffers=useRef<typeof still.current>(null)
  const animation=useRef(0)
  const [shared,setShared]=useState(false)
  const [signatureY,setSignatureY]=useState(92)
  const [logoWidth,setLogoWidth]=useState(140)
  async function refresh(){setLibrary(await db<string[]>('*'))}
  useEffect(()=>{
    refresh().catch(()=>tell('Armazenamento local indisponível neste navegador.'))
    return ()=>cancelAnimationFrame(animation.current)
  },[])
  useEffect(()=>{
    setFace('')
    if(!kit.font)return
    let alive=true
    const url=URL.createObjectURL(kit.font)
    const font=new FontFace('VydoCustom','url('+url+')')
    font.load().then(()=>{
      if(alive){document.fonts.add(font);setFace('VydoCustom')}
    }).catch(()=>{if(alive)tell('Fonte inválida. Escolha outro arquivo.')})
    return ()=>{alive=false;URL.revokeObjectURL(url);document.fonts.delete(font)}
  },[kit.font])
  useEffect(()=>{
    setLogo(undefined)
    if(!kit.logo)return
    const img=new Image()
    img.onload=()=>setLogo(img)
    img.onerror=()=>tell('Logo inválido.')
    img.src=URL.createObjectURL(kit.logo)
    return ()=>{img.onload=img.onerror=null;URL.revokeObjectURL(img.src)}
  },[kit.logo])
  function brandArt(c:CanvasRenderingContext2D){
    if(logo){
      const h=logoWidth*logo.height/logo.width
      c.drawImage(logo,540-logoWidth/2,signatureY*19.2-Math.min(260,h)-48,logoWidth,Math.min(260,h))
    }
    c.fillStyle=kit.palette[0];c.textAlign='center'
    c.font='600 38px Jakarta';c.fillText(kit.signature,540,signatureY*19.2,960)
  }
  function lettering(c:CanvasRenderingContext2D){
    if(typeface<0)return draw(c,name,style,ink)
    if(families[typeface]!=='VydoCustom'||!face)return draw(withFace(c,fontName(typeface,face)),name,style,ink)
    const lines=name.split('|')
    c.save();c.font='140px '+face;c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink
    const step=Math.min(158,650/lines.length)
    c.font=step*.9+'px '+face
    lines.forEach((line,i)=>c.fillText(line,500,350+(i-(lines.length-1)/2)*step,960))
    c.restore()
  }
  async function run(task:()=>Promise<void>){
    if(working)return
    work(true);tell('')
    try{await task()}catch{tell('Não foi possível concluir. Confira o espaço e a compatibilidade do navegador.')}
    finally{work(false)}
  }
  function snapshot(){
    return {typeface,captions,id:item.id,name,style,ink,pos,size,shade,changes,removed,extras,crop,trace,cut,edge,stroke,format,motion,kit,signatureY,logoWidth}
  }
  type Saved=ReturnType<typeof snapshot>&{source:string|Blob;png:Blob}
  async function saveProject(){
    if(!isAuthorizedHost()){tell('Disponível apenas em vydocode.com.br.');return}
    if(!photo||!frame.current)return
    const label=project.trim()||name.replaceAll('|',' ').slice(0,50)||'Meu Story'
    const key='p:'+label
    if(library.includes(key)&&!confirm('Substituir o projeto “'+label+'”?'))return
    const state=snapshot()
    const picture=png(completeFrame())
    const source=bg.startsWith('blob:')?await (await fetch(bg)).blob():bg
    await db(key,{...state,source,png:await picture})
    setProject(label);await refresh();tell('Projeto salvo neste navegador.')
  }
  async function loadProject(key:string){
    const s=await db<Saved>(key)
    const model=stickers.find(v=>v.id===s.id)
    if(!model)throw Error()
    const source=typeof s.source==='string'?s.source:URL.createObjectURL(s.source)
    useBackground(source)
    if(typeof s.source!=='string')upload.current=source
    savedTrace.current=source!==bg||s.id!==item.id?{bg:source,id:s.id,trace:s.trace}:null
    type(s.typeface===undefined&&s.kit.font?families.indexOf('VydoCustom'):validFont(s.typeface));setCaptions(captionsFrom(s.captions))
    choose(model);edit(s.name);design(s.style);tint(s.ink);move(s.pos);resize(s.size);dim(s.shade)
    change(s.changes);setRemoved(s.removed);setExtras(s.extras);setCrop(s.crop);setTrace(s.trace)
    setCut(s.cut);setEdge(s.edge);setStroke(s.stroke);setFormat(s.format);setMotion(s.motion)
    setKit(s.kit);setSignatureY(s.signatureY);setLogoWidth(s.logoWidth)
    setProject(key.slice(2));personalize(false);select('title');open(true);setTab('Texto')
  }
  async function zip(){
    if(!isAuthorizedHost()){tell('Disponível apenas em vydocode.com.br.');return}
    const {zipSync}=await import('fflate')
    const files:Record<string,Uint8Array>={}
    for(const [i,key] of batch.entries()){
      const s=await db<Saved>(key)
      files[(i+1)+'-'+key.slice(2).replace(/[^a-zA-Z0-9_-]/g,'_')+'.png']=new Uint8Array(await s.png.arrayBuffer())
    }
    download(new Blob([new Uint8Array(zipSync(files,{level:0}))],{type:'application/zip'}),'vydo-projetos.zip')
    tell('ZIP gerado com as versões salvas.')
  }
  async function animate(video:boolean){
    if(!isAuthorizedHost()){tell('Disponível apenas em vydocode.com.br.');return}
    const layers=still.current
    if(!frame.current||!layers)return
    const canvas=frame.current
    cancelAnimationFrame(animation.current)
    if(video){
      const out=surface(1080,format),stage=surface(),ctx=out.getContext('2d')!
      const backdrop=formatFrame(layers.base,format,!!cut)
      const w=format*9/16
      tell('Gravando 4 segundos. Mantenha esta aba aberta.')
      await record(out,t=>{
        composite(stage.getContext('2d')!,layers.base,layers.letters,motion,t,x*10.8,y*19.2)
        ctx.fillStyle='#10121b';ctx.fillRect(0,0,1080,format)
        if(format!==1920&&!cut)ctx.drawImage(backdrop,0,0)
        ctx.drawImage(stage,(1080-w)/2,0,w,format)
      })
      void sendMetricEvent({eventType:'download',path:'/story-lab/video'})
      tell('Vídeo gerado. Confira os downloads.')
    }else{
      const start=performance.now()
      function render(){
        const t=Math.min(1,(performance.now()-start)/4000)
        composite(canvas.getContext('2d')!,layers!.base,layers!.letters,motion,t,x*10.8,y*19.2)
        if(t<1)animation.current=requestAnimationFrame(render)
      }
      render()
    }
  }
  // Shared links carry only a validated layout, never local files or personal branding.
  function templateURL(){
    const data={typeface,captions:captions.map((v,i)=>removed.includes('text'+i)?empty:v),id:item.id,name,ink,style,x,y,size,shade,extras,changes,removed}
    return location.origin+'/story-lab#modelo='+encodeURIComponent(JSON.stringify(data))
  }
  useEffect(()=>{
    function receive(){
      if(!location.hash.startsWith('#modelo='))return
      try{
        const data=JSON.parse(decodeURIComponent(location.hash.slice(8)))
        const model=stickers.find(s=>s.id===data.id)
        const color=(v:unknown)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)
        if(!model||typeof data.name!=='string'||data.name.length>200||data.name.split('|').length>8||!color(data.ink)||
          !Number.isInteger(data.style)||!designs[data.style]||(data.style>=firstCover)!==(model.design>=firstCover)||
          ![data.x,data.y,data.size,data.shade].every(Number.isFinite)||!Array.isArray(data.extras)||data.extras.length>24||
          !data.extras.every((v:unknown)=>typeof v==='string'&&Object.prototype.hasOwnProperty.call(decorations,v)))throw Error()
        const safe:Record<string,Adjust>={}
        const valid=(k:string)=>/^(title|frame|detail\d{1,3}|text\d{1,2}|extra\d{1,2})$/.test(k)
        for(const [key,v] of Object.entries(data.changes as Record<string,Adjust>)){
          if(!valid(key)||![v.dx,v.dy,v.angle,v.zoom,v.weight].every(Number.isFinite))continue
          safe[key]={dx:clamp(v.dx,-1080,1080),dy:clamp(v.dy,-1920,1920),angle:clamp(v.angle,-180,180),
            zoom:clamp(v.zoom,15,250),flip:!!v.flip,hide:!!v.hide,color:color(v.color)?v.color:'',weight:clamp(v.weight,0,30)}
        }
        if(!Array.isArray(data.removed))throw Error()
        useBackground(photos[model.photo]);choose(model);edit(data.name);tint(data.ink);design(data.style)
        move({x:clamp(data.x,0,100),y:clamp(data.y,0,100)});resize(clamp(data.size,20,160));dim(clamp(data.shade,0,85))
        type(validFont(data.typeface));setCaptions(captionsFrom(data.captions))
        change(safe);setRemoved(data.removed.filter((k:unknown)=>typeof k==='string'&&valid(k)));setExtras(data.extras)
        setProject('');setKit(blankKit);setShared(true);open(true);setTab('Foto')
      }catch{tell('Link de modelo inválido.');setTab('Pro');open(true)}
    }
    receive();window.addEventListener('hashchange',receive)
    return ()=>window.removeEventListener('hashchange',receive)
  },[])

  const hasFrame=[19,31].includes(item.photo)
  const layers=useMemo(()=>{
    const paths=parts(item.photo)
    if(trace){
      const outline={d:trace,width:6,color:'#fffaf2',dash:[]}
      if(hasFrame)paths[0]=outline
      else paths.unshift(outline)
    }
    let count=0
    const pathsWithKeys=paths.map((p,i)=>{
      const frame=i===0&&(hasFrame||trace)
      return {...p,key:frame?'frame':'detail'+(++count),label:frame?'Contorno':'Detalhe '+count}
    })
    return [...pathsWithKeys,...extras.map((label,i)=>({key:'extra'+i,label:label+' '+(i+1),d:decorations[label],color:'#ffffff',width:12,dash:[]}))]
  },[item.photo,trace,hasFrame,extras])
  const choices=[{key:'title',label:'Lettering'},...layers,...captions.map((v,i)=>({key:'text'+i,label:v.text.slice(0,20)||'Texto '+(i+1)}))].filter(l=>!removed.includes(l.key))
  const noTitle=removed.includes('title')
  function removeLayer(){
    cancel()
    setRemoved(prev=>[...prev,selected])
    select(choices.find(l=>l.key!==selected)?.key??'')
  }
  function undoRemoval(){
    const last=removed[removed.length-1]
    if(last){select(last);setRemoved(prev=>prev.slice(0,-1))}
    else if(changedPhoto)restorePhoto()
  }
  function useBackground(src:string){
    cancel()
    fingers.current.clear();gesture.current=null
    if(upload.current&&upload.current!==src){
      URL.revokeObjectURL(upload.current)
      upload.current=''
    }
    savedTrace.current=null;setCut(undefined);setPick(false);background(src);setCrop(initialCrop);say('');show('')
  }
  function restorePhoto(){
    personalize(false)
    useBackground(photos[item.photo])
    setTrace('')
    setTab('Foto')
  }
  function applyUploadedPhoto(e:React.ChangeEvent<HTMLInputElement>){
    const file=e.target.files?.[0]
    e.target.value=''
    if(!file)return
    const src=URL.createObjectURL(file)
    useBackground(src)
    upload.current=src
  }
  const active=changes[selected]??identity
  const current=layers.find(l=>l.key===selected)
  function update(patch:Partial<Adjust>){
    change(prev=>({...prev,[selected]:{...(prev[selected]??identity),...patch}}))
  }
  function cancel(){
    setPick(false);request.current++
    pending(false);drawMode(false);status('')
  }
  async function auto(image:HTMLImageElement){
    cancel()
    const token=request.current
    pending(true);status('Procurando uma mão na foto…')
    try{
      const result=await detectHand(image)
      if(request.current!==token)return
      if(!result){setTab('Traço');status('Não encontrei uma mão. Use Desenhar contorno para traçar a borda.');return}
      setRemoved(prev=>prev.filter(k=>k!=='frame'));setTrace(result.d);select('frame');setTab('Camadas')
      change(prev=>({...prev,frame:identity}))
      move({x:50,y:result.textY})
      status('Contorno estimado. Arraste para ajustar ou redesenhe a borda.')
    }catch{
      if(request.current===token)status('Detecção indisponível. Desenhe o contorno na prévia.')
    }finally{
      if(request.current===token)pending(false)
    }
  }
  useEffect(()=>{
    if(savedTrace.current?.bg===bg&&savedTrace.current.id===item.id){
      if(photo){setTrace(savedTrace.current.trace);savedTrace.current=null}
      return
    }
    cancel();setTrace('');select(noTitle?choices.find(l=>l.key!=='frame')?.key??'':'title')
    if(photo&&bg.startsWith('blob:')&&item.group==='Manicure'&&!removed.includes('frame'))void auto(photo)
    return ()=>{request.current++}
  },[photo,bg,item.id])
  const title=changes.title??identity
  const width=size*10.8
  const x=clamp(pos.x,0,100),y=clamp(pos.y,0,100)
  useEffect(()=>{
    show('')
    cancelAnimationFrame(animation.current)
    still.current=null
    const canvas=frame.current!
    let c=canvas.getContext('2d')!
    c.clearRect(0,0,1080,1920)
    if(!photo)return
    const view=cropPhoto(photo,crop)
    c.save()
    c.translate(view.x,view.y)
    c.rotate(view.angle*Math.PI/180)
    c.drawImage(photo,-view.width/2,-view.height/2,view.width,view.height)
    c.restore()
    c.globalCompositeOperation='source-atop'
    c.fillStyle='rgba(0,0,0,'+shade/100+')'
    c.fillRect(0,0,1080,1920)
    c.globalCompositeOperation='source-over'
    if(cut)cutPhoto(c,cut,edge,stroke)
    c.save()
    c.lineCap='round'
    c.lineJoin='round'
    for(const line of layers){
      const adj=changes[line.key]??identity
      if(adj.hide||removed.includes(line.key))continue
      c.save()
      c.translate(adj.dx,adj.dy)
      if(adj.angle||adj.flip||adj.zoom!==100){
        const pivot=center(line.d)
        c.translate(pivot.x,pivot.y)
        c.rotate(adj.angle*Math.PI/180)
        c.scale((adj.flip?-1:1)*adj.zoom/100,adj.zoom/100)
        c.translate(-pivot.x,-pivot.y)
      }
      c.strokeStyle=adj.color||line.color
      c.lineWidth=adj.weight||line.width
      c.setLineDash(line.dash)
      c.stroke(new Path2D(line.d))
      c.restore()
    }
    c.restore()
    brandArt(c)
    if(noTitle&&!captions.length)return
    const base=buffers.current?.base??surface(),letters=buffers.current?.letters??surface()
    buffers.current={base,letters}
    base.getContext("2d")!.clearRect(0,0,1080,1920)
    letters.getContext("2d")!.clearRect(0,0,1080,1920)
    base.getContext('2d')!.drawImage(canvas,0,0)
    still.current={base,letters}
    c=letters.getContext('2d')!
    if(!noTitle){
    c.save()
    c.translate(x*10.8,y*19.2)
    c.rotate(title.angle*Math.PI/180)
    c.scale(title.flip?-1:1,1)
    c.translate(-width/2,-width*.35)
    c.scale(width/1000,width/1000)
    if(style>=8||[0,2,4,6].includes(style)){
      c.shadowColor='rgba(0,0,0,.58)'
      c.shadowBlur=14
      c.shadowOffsetY=4
    }
    lettering(c)
    c.restore()
    }
    captions.forEach((v,i)=>{
      const key='text'+i
      const a=changes[key]??identity
      if(removed.includes(key)||a.hide)return
      c.save()
      c.translate(540+a.dx,960+a.dy)
      c.rotate(a.angle*Math.PI/180)
      c.scale((a.flip?-1:1)*a.zoom/100,a.zoom/100)
      caption(c,v,face,true)
      c.restore()
    })
    canvas.getContext('2d')!.drawImage(letters,0,0)
  },[captions,typeface,kit,logo,signatureY,logoWidth,face,cut,edge,stroke,photo,bg,crop,layers,removed,noTitle,changes,title,x,y,width,shade,name,style,ink,ready])
  function completeFrame(){
    // Use the static layers even if the lettering animation is mid-frame.
    const layers=still.current
    if(!layers)return formatFrame(frame.current!,format,!!cut)
    const composed=surface()
    const ctx=composed.getContext('2d')!
    ctx.drawImage(layers.base,0,0)
    ctx.drawImage(layers.letters,0,0)
    return formatFrame(composed,format,!!cut)
  }
  async function exportArt(mode:'story'|'sticker'|'copy'|'share'){
    if(!isAuthorizedHost()){say('Disponível apenas em vydocode.com.br.');return}
    setTab('Salvar')
    const story=mode==='story'||mode==='share'
    const fileName=story?(format===1920?'vydo-story.png':'vydo-feed.png'):'vydo-figurinha.png'
    say('')
    show('')
    let blob:Blob|undefined
    try{
      const canvas=story?completeFrame():surface(1000,700)
      if(!story)lettering(canvas.getContext('2d')!)
      blob=await png(canvas)
      if(mode==='copy'){
        await navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
        say('Figurinha copiada. Cole onde aceitar imagens.')
      }else if(mode==='share'){
        await navigator.share({files:[new File([blob],fileName,{type:blob.type})]})
      }else{
        download(blob,fileName)
        show(URL.createObjectURL(blob))
      }
      void sendMetricEvent({eventType:'download',path:'/story-lab/'+mode})
    }catch(error){
      if(error instanceof Error&&error.name==='AbortError')return
      say(blob?'Esta ação está indisponível neste navegador.':'Não foi possível gerar a imagem. Tente novamente.')
      if(blob)show(URL.createObjectURL(blob))
    }
  }
  const pool=useMemo(()=>stickers.filter(s=>{
    if(collection===0)return true
    if(collection===2)return s.design<firstCover
    return s.design>=firstCover&&(!objectsOnly||s.design>=firstCover+100)
  }),[collection,objectsOnly])
  const groups=[...new Set(pool.flatMap(s=>'category' in s&&typeof s.category==='string'?[s.category]:[]))]
  const albums=[...new Set(pool.map(s=>s.group))]
  const visible=useMemo(()=>pool.filter(s=>(group==='Todas'||s.group===group||('category' in s&&s.category===group)||(group==='Favoritas'&&favorites.includes(s.id)))&&normalize([s.group,s.name.replaceAll('|',' '),designs[s.design]].join(' ')).includes(normalize(query.trim()))),[pool,group,favorites,query])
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
  const noLetters=noTitle||!name.replaceAll('|','').trim()
  const invalidVideo=!ready||noLetters&&!captions.some((v,i)=>v.text.trim()&&!removed.includes('text'+i))
  const invalid=!ready||noTitle||!name.replaceAll('|','').trim()
  function contact(){
    const [a,b]=fingers.current.values()
    if(!b)return {...a,distance:0,angle:0}
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(b.x-a.x,b.y-a.y),angle:Math.atan2(b.y-a.y,b.x-a.x)}
  }
  function locate(e:React.PointerEvent<HTMLCanvasElement>){
    const r=e.currentTarget.getBoundingClientRect()
    return {x:1080*(e.clientX-r.left)/r.width,y:1920*(e.clientY-r.top)/r.height}
  }
  function hitTest(p:Point){
    const canvas=frame.current!
    const c=canvas.getContext('2d')!
    const tolerance=1080/canvas.getBoundingClientRect().width
    for(let i=captions.length-1;i>=0;i--){
      const key='text'+i,a=changes[key]??identity
      if(removed.includes(key)||a.hide||!captions[i].text.trim())continue
      const {w,h}=caption(c,captions[i],face,false)
      const angle=a.angle*Math.PI/180,dx=p.x-540-a.dx,dy=p.y-960-a.dy
      if(Math.abs(dx*Math.cos(angle)+dy*Math.sin(angle))<=w*a.zoom/200+5*tolerance&&
        Math.abs(dy*Math.cos(angle)-dx*Math.sin(angle))<=h*a.zoom/200+5*tolerance)return key
    }
    // Prefer the closest visible stroke, including transformed thin outlines.
    for(const radius of [4,13]){
      for(const layer of [...layers].reverse()){
        const adj=changes[layer.key]??identity
        if(adj.hide||removed.includes(layer.key))continue
        const pivot=center(layer.d)
        c.save()
        c.translate(pivot.x+adj.dx,pivot.y+adj.dy)
        c.rotate(adj.angle*Math.PI/180)
        c.scale((adj.flip?-1:1)*adj.zoom/100,adj.zoom/100)
        c.translate(-pivot.x,-pivot.y)
        c.lineWidth=(adj.weight||layer.width)+2*radius*tolerance*100/adj.zoom
        const hit=c.isPointInStroke(new Path2D(layer.d),p.x,p.y)
        c.restore()
        if(hit)return layer.key
      }
    }
    const rad=title.angle*Math.PI/180
    const dx=p.x-x*10.8,dy=p.y-y*19.2
    if(!noTitle&&Math.abs(dx*Math.cos(rad)+dy*Math.sin(rad))<=width/2&&
      Math.abs(dy*Math.cos(rad)-dx*Math.sin(rad))<=width*.35)return 'title'
    return 'photo'
  }
  function begin(key:string){
    const adj=changes[key]??identity
    let base:Pose
    if(key==='photo'){
      if(!photo)return
      base=cropPhoto(photo,crop)
      setTab('Foto')
    }else{
      select(key)
      if(key.startsWith('text')){
        base={x:540+adj.dx,y:960+adj.dy,scale:adj.zoom,angle:adj.angle}
        setTab('Texto')
      }else if(key==='title'){
        base={x:x*10.8,y:y*19.2,scale:size,angle:title.angle}
        setTab('Texto')
      }else{
        const layer=layers.find(l=>l.key===key)
        if(!layer)return
        const pivot=center(layer.d)
        base={x:pivot.x+adj.dx,y:pivot.y+adj.dy,scale:adj.zoom,angle:adj.angle}
        setTab('Camadas')
      }
    }
    gesture.current={key,base,start:contact()}
  }
  function press(e:React.PointerEvent<HTMLCanvasElement>){
    if(!photo||e.button!==0||fingers.current.size>=(drawing?1:2))return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p=locate(e)
    if(pick){setCut({...p,tolerance:36});setPick(false);return}
    fingers.current.set(e.pointerId,p)
    if(drawing){points.current=[p];return}
    if(busy)cancel()
    // A second finger joins the existing target, even outside its bounds.
    begin(gesture.current?.key??hitTest(p))
  }
  function place(e:React.PointerEvent<HTMLCanvasElement>){
    if(!fingers.current.has(e.pointerId))return
    const p=locate(e)
    fingers.current.set(e.pointerId,p)
    if(drawing){
      points.current.push({x:Math.round(p.x),y:Math.round(p.y)})
      setTrace(smooth(points.current))
      return
    }
    if(!gesture.current||!photo)return
    const {key,base,start}=gesture.current,now=contact()
    const turn=start.distance?now.angle-start.angle:0
    const factor=start.distance?now.distance/start.distance:1
    const scale=clamp(base.scale*factor,key==='photo'?100:key==='title'?20:15,key==='photo'?500:key==='title'?160:250)
    const angle=((Math.round(base.angle+turn*180/Math.PI)+540)%360)-180
    // Transform around the fingers, preserving the initial grab offset.
    const dx=(base.x-start.x)*scale/base.scale,dy=(base.y-start.y)*scale/base.scale
    const cx=now.x+dx*Math.cos(turn)-dy*Math.sin(turn)
    const cy=now.y+dx*Math.sin(turn)+dy*Math.cos(turn)
    if(key==='photo'){
      setCut(undefined);setCrop(cropPhoto(photo,{x:cx,y:cy,scale,angle}))
    }else if(key.startsWith('text')){
      update({dx:clamp(cx,0,1080)-540,dy:clamp(cy,0,1920)-960,zoom:Math.round(scale),angle})
    }else if(key==='title'){
      move({x:clamp(cx/10.8,0,100),y:clamp(cy/19.2,0,100)})
      resize(Math.round(scale))
      if(angle!==title.angle)update({angle})
    }else{
      const layer=layers.find(l=>l.key===key)
      if(!layer)return
      const pivot=center(layer.d)
      update({dx:clamp(cx,0,1080)-pivot.x,dy:clamp(cy,0,1920)-pivot.y,zoom:Math.round(scale),angle})
    }
  }
  function release(e:React.PointerEvent<HTMLCanvasElement>){
    if(!fingers.current.delete(e.pointerId))return
    if(drawing&&points.current.length>1){drawMode(false);setTab('Camadas')}
    if(fingers.current.size&&gesture.current)begin(gesture.current.key)
    else gesture.current=null
  }

  // Avoid rebuilding hundreds of cards during every pointer move.
  const grid=useMemo(()=>(
        <div className="sl-grid">
          {visible.map(s=>{
            const label=s.name.replaceAll('|',' '),saved=favorites.includes(s.id)
            return <div key={s.id} className="sl-piece">
              <button aria-label={'Editar '+label} aria-pressed={item.id===s.id} onClick={()=>{
                cancel();resetText();setProject('');setShared(false);setExtras([]);setRemoved([]);setTab('Texto');select('title');change({});choose(s);edit(s.name);design(s.design);tint(s.color);say('');show('');open(true)
                setPhotoLimit(30)
                if(!custom)useBackground(photos[s.photo])
                move({x:50,y:s.y});resize(94);dim(28)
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
  ),[visible,ready,item.id,favorites,custom])
  return <main className="sl">
    <div className="sl-title lab-mast"><LabScene scene="stories"/><h1>Story Lab <sup>Pro</sup></h1><p>{stickers.length} figurinhas para seus Stories. Escolha uma foto e edite cada detalhe.</p></div>
    <button className="sl-projects" onClick={()=>{open(true);setTab("Pro")}}>Meus projetos e kits de marca</button>
    <div className="sl-layout">
      <div>
        <div className="sl-styles" role="group" aria-label="Estilo de figurinha">
          {styles.map((label,i)=><button key={label} aria-pressed={collection===i} onClick={()=>{setCollection(i);setObjectsOnly(false);filter('Todas')}}>{label}<small>{counts[i]}</small></button>)}
        </div>
        <input type="search" aria-label="Buscar figurinhas" placeholder="Buscar por café, oferta, agenda…" value={query} onChange={e=>search(e.target.value)}/>
        {collection===1&&<label className="sl-lock"><input type="checkbox" checked={objectsOnly} onChange={e=>{setObjectsOnly(e.target.checked);filter('Todas')}}/>Sem rostos</label>}
        <div className="sl-row">{['Todas',...groups,'Favoritas'].map(g=><button key={g} aria-pressed={group===g} onClick={()=>filter(g)}>{g}</button>)}</div>
        <select aria-label="Coleção" value={groups.includes(group)||group==='Favoritas'?'Todas':group} onChange={e=>filter(e.target.value)}>
          <option value="Todas">Todas as coleções</option>
          {albums.map(g=><option key={g}>{g}</option>)}
        </select>
        {grid}
        {!visible.length&&<p>{group==='Favoritas'?'Toque no coração para guardar uma figurinha.':'Nenhuma figurinha encontrada.'} <button onClick={()=>{filter('Todas');search('')}}>Ver todas</button></p>}
      </div>
      <aside ref={panel} className={opened?'editing':''} aria-label="Editar Story">
        <div className="sl-head">
          <button className="sl-back" onClick={()=>{open(false);cancel();if(!custom)useBackground(photos[item.photo])}}>Voltar à galeria</button>
          <button disabled={!removed.length&&!changedPhoto} onClick={undoRemoval}>Desfazer</button>
          <button className="sl-primary" disabled={!ready||!photo||busy||drawing} onClick={()=>exportArt('story')}>{format===1920?'Baixar Story':'Baixar Feed'}</button>
        </div>
        <div className="sl-work">
          <div className="sl-stage">
            <button className="sl-aa" aria-label="Adicionar texto" disabled={captions.length>=12} onClick={()=>addText()}>Aa</button>
            <canvas ref={frame} width="1080" height="1920" aria-label="Prévia do Story" onPointerDown={press} onPointerMove={place} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}/>
            <small>{pick?'Toque na área de fundo que deseja apagar.':drawing?'Trace a borda com o dedo ou mouse.':'Arraste para mover. Use dois dedos para ampliar ou girar.'}</small>
          </div>
          <div className="sl-panel">
            <div className="sl-tabs" role="group" aria-label="Ferramentas">
              {['Texto','Camadas','Foto','Traço','Pro','Salvar'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{
                if((drawing&&t!=='Traço')||pick)cancel()
                if(t==='Texto'&&!target&&!noTitle)select('title')
                setTab(t)
              }}>{t}</button>)}
            </div>
            <div className="sl-options" ref={tray} data-tab={tab}>
              <div className="sl-section sl-pro">
                <strong>Story Lab Pro</strong>
                <small role="status">{notice||'Seus arquivos ficam neste navegador.'}</small>
                <details open>
                  <summary>Meus projetos</summary>
                  <label>Nome do projeto<input maxLength={50} placeholder="Minha criação" value={project} onChange={e=>setProject(e.target.value)}/></label>
                  <button className="sl-primary" disabled={!photo||!ready||working||busy||drawing} onClick={()=>run(saveProject)}>Salvar projeto</button>
                  {library.filter(k=>k.startsWith('p:')).map(key=><div key={key} className="pro-file">
                    <input type="checkbox" aria-label={'Incluir '+key.slice(2)+' no ZIP'} checked={batch.includes(key)} disabled={!batch.includes(key)&&batch.length>=12} onChange={e=>setBatch(e.target.checked?[...batch,key]:batch.filter(k=>k!==key))}/>
                    <button disabled={working} onClick={()=>run(()=>loadProject(key))}>{key.slice(2)}</button>
                    <button aria-label={'Excluir '+key.slice(2)} disabled={working} onClick={()=>run(async()=>{
                      if(!confirm('Excluir “'+key.slice(2)+'” deste dispositivo?'))return
                      await db(key,null);setBatch(batch.filter(k=>k!==key));await refresh()
                    })}>×</button>
                  </div>)}
                  <button disabled={!batch.length||working} onClick={()=>run(zip)}>Baixar ZIP · {batch.length}/12</button>
                </details>
                <details>
                  <summary>Kit de marca e fontes</summary>
                  <label>Nome do kit<input maxLength={32} value={kit.label} onChange={e=>setKit({...kit,label:e.target.value})}/></label>
                  <label>Assinatura<input maxLength={48} placeholder="@sua.marca" value={kit.signature} onChange={e=>setKit({...kit,signature:e.target.value})}/></label>
                  <label>Posição da marca<input type="range" min={20} max={97} value={signatureY} onChange={e=>setSignatureY(+e.target.value)}/></label>
                  {(['font','logo'] as const).map(k=><div key={k}>
                    <label className="sl-upload">{k==='font'?'Fonte · TTF, OTF, WOFF':'Logotipo · PNG, JPG, WebP'}
                      <input type="file" accept={k==='font'?'.ttf,.otf,.woff,.woff2':'image/png,image/jpeg,image/webp'} onChange={e=>{
                        const file=e.target.files?.[0];e.target.value=''
                        if(!file)return
                        if(file.size>5000000){tell('O limite por arquivo é de 5 MB.');return}
                        setKit({...kit,[k]:file});tell('');if(k==='font')type(families.indexOf('VydoCustom'))
                      }}/>
                    </label>
                    {kit[k]&&<button onClick={()=>setKit({...kit,[k]:undefined})}>Remover {kit[k]?.name}</button>}
                  </div>)}
                  <small>A fonte substitui a composição original por texto simples. Remova para restaurar.</small>
                  {logo&&<label>Tamanho do logo<input type="range" min={50} max={430} value={logoWidth} onChange={e=>setLogoWidth(+e.target.value)}/></label>}
                  <label>Paleta · a primeira cor pinta a assinatura</label>
                  <div className="pro-palette">{kit.palette.map((value,i)=><input key={i} type="color" aria-label={'Cor da marca '+(i+1)} value={value} onChange={e=>setKit({...kit,palette:kit.palette.map((v,j)=>i===j?e.target.value:v)})}/>)}</div>
                  <button disabled={!kit.label.trim()||working} onClick={()=>run(async()=>{
                    const key='k:'+kit.label.trim()
                    if(library.includes(key)&&!confirm('Atualizar este kit?'))return
                    await db(key,kit);await refresh();tell('Kit e paleta salvos.')
                  })}>Salvar kit</button>
                  {library.filter(k=>k.startsWith('k:')).map(key=><div className="pro-file" key={key}>
                    <button style={{gridColumn:'1/3'}} onClick={()=>run(async()=>{const saved=await db<Kit>(key);setKit(saved);if(saved.font)type(families.indexOf('VydoCustom'));tell('Kit aplicado.')})}>{key.slice(2)}</button>
                    <button aria-label={'Excluir kit '+key.slice(2)} onClick={()=>run(async()=>{if(confirm('Excluir kit salvo?')){await db(key,null);await refresh()}})}>×</button>
                  </div>)}
                  <button onClick={()=>setKit(blankKit)}>Retirar marca da arte</button>
                </details>
                <details>
                  <summary>Modelo da comunidade</summary>
                  <small>Compartilhe o texto, estilo, ajustes e enfeites. O link usa a foto do modelo, sem sua foto, marca, fonte ou recorte. Confira o texto antes de enviar.</small>
                  <button onClick={()=>run(async()=>{await navigator.clipboard.writeText(templateURL());tell('Link do modelo copiado.')})}>Copiar link do modelo</button>
                  <button onClick={()=>window.open(brand.whatsapp+'?text='+encodeURIComponent('Quero sugerir este modelo para o Story Lab: '+templateURL()),'_blank','noopener,noreferrer')}>Sugerir via WhatsApp</button>
                </details>
              </div>
              <div className="sl-section sl-layers">
                <details>
                  <summary>Adicionar elemento</summary>
                  <div className="pro-grid">{(Object.keys(decorations) as Ornament[]).map(label=>
                    <button key={label} disabled={extras.length>=24} onClick={()=>{
                      cancel();setExtras([...extras,label]);select('extra'+extras.length)
                    }}>
                      <svg viewBox={label==='Moldura'?'0 0 1080 1920':'220 640 640 640'} width="36" height="36" aria-hidden="true"><path d={decorations[label]} stroke="currentColor" strokeWidth={label==='Moldura'?60:20} fill="none" strokeLinecap="round"/></svg>
                      {label}
                    </button>)}</div>
                </details>
                <div className="sl-select">
                  <select aria-label="Camada" disabled={!choices.length} value={selected} onChange={e=>{cancel();select(e.target.value)}}>
                    {choices.map(l=><option key={l.key} value={l.key}>{l.label}</option>)}
                    {drawing&&!current&&<option value="frame">Novo contorno</option>}
                    {!choices.length&&<option value="">Sem camadas</option>}
                  </select>
                  <button className="sl-delete" disabled={!selected||drawing||busy} onClick={removeLayer}>Excluir</button>
                </div>
                {selected&&<>
                  {target&&<button onClick={()=>setTab('Texto')}>Editar texto</button>}
                  {current&&<>
                <label>Escala<input type="range" min="15" max="250" value={active.zoom} onChange={e=>update({zoom:+e.target.value})}/></label>
                <label>Espessura<input type="range" min="1" max="30" value={active.weight||current.width} onChange={e=>update({weight:+e.target.value})}/></label>
                <label>Cor do traço<input type="color" value={active.color||current.color.slice(0,7)} onChange={e=>update({color:e.target.value})}/></label>
                <button onClick={()=>update({hide:!active.hide})}>{active.hide?'Mostrar camada':'Ocultar camada'}</button>
              </>}
              <label>Rotação · {active.angle}°<input type="range" min="-180" max="180" value={active.angle} onChange={e=>update({angle:+e.target.value})}/></label>
              <button aria-pressed={active.flip} onClick={()=>update({flip:!active.flip})}>Espelhar</button>
              <button onClick={()=>{update(identity);if(selected==='title'){move({x:50,y:item.y});resize(94);tint(item.color)}}}>Redefinir camada</button>
                </>}
              </div>
              <div className="sl-section sl-text">
                <div className="sl-typebar">
                  <select aria-label="Texto ativo" value={target?selected:'title'} onChange={e=>select(e.target.value)}>
                    <option value="title">Texto original</option>
                    {captions.map((v,i)=>!removed.includes('text'+i)&&<option key={i} value={'text'+i}>{v.text.slice(0,18)||'Texto '+(i+1)}</option>)}
                  </select>
                  <button disabled={captions.length>=12} onClick={()=>addText()}>+ Texto</button>
                </div>
                {target&&<textarea ref={input} aria-label="Seu texto" placeholder="Escreva aqui…" rows={2} value={target.text} onChange={e=>patchText({text:limit(e.target.value)})}/>}
                {!ready&&<small role="status">Carregando fontes…</small>}
                <div className="sl-fonts" role="group" aria-label="Fontes">
                  {!target&&<button aria-pressed={typeface===-1} onClick={()=>type(-1)}>Original</button>}
                  {families.map((f,i)=>f==='VydoCustom'&&!face?null:<button key={f} title={labels[i]} aria-label={labels[i]}
                    aria-pressed={(target?.font??typeface)===i} onClick={()=>target?patchText({font:i}):type(i)}>
                    <span style={{fontFamily:f,fontStyle:f==='Editorial'?'italic':'normal',fontWeight:fontSpec(f)==='800 '?800:400}}>Aa</span>{labels[i]}
                  </button>)}
                </div>
                {target?<><div className="sl-typebar">
                  <select aria-label="Alinhamento" value={target.align} onChange={e=>patchText({align:+e.target.value})}>{aligns.map((a,i)=><option key={a} value={i}>{a}</option>)}</select>
                  <select aria-label="Efeito de texto" value={target.effect} onChange={e=>patchText({effect:+e.target.value})}>{effects.map((a,i)=><option key={a} value={i}>{a}</option>)}</select>
                </div>
                <ColorPalette value={target.color} palette={kit.palette} onChange={color=>patchText({color})}/>
                <label>Tamanho<input type="range" min="15" max="250" value={active.zoom} onChange={e=>update({zoom:+e.target.value})}/></label>
                <label>Rotação<input type="range" min="-180" max="180" value={active.angle} onChange={e=>update({angle:+e.target.value})}/></label>
                <div className="sl-typebar">
                  <button disabled={captions.length>=12} onClick={()=>addText(true)}>Duplicar</button>
                  <button className="sl-delete" onClick={removeLayer}>Excluir texto</button>
                </div></>:noTitle?<button onClick={()=>{setRemoved(prev=>prev.filter(k=>k!=='title'));select('title')}}>Restaurar lettering</button>:<>
                  {name.split('|').map((v,i)=><label key={i}>Linha {i+1}<input maxLength={24} value={v} onChange={e=>edit(name.split('|').map((t,j)=>j===i?e.target.value.replaceAll('|',''):t).join('|'))}/></label>)}
            <label>Estilo<select value={style} onChange={e=>design(Number(e.target.value))}>{designs.map((d,i)=>(i>=firstCover)===(item.design>=firstCover)&&<option key={i} value={i}>{d}</option>)}</select></label>
            <ColorPalette value={ink} palette={kit.palette} onChange={c=>tint(c)}/>
            <label>Tamanho<input type="range" min="20" max="160" value={size} onChange={e=>resize(+e.target.value)}/></label>
                  <details><summary>Posição</summary>
              <label>Horizontal<input type="range" value={x} onChange={e=>move({...pos,x:+e.target.value})}/></label>
              <label>Vertical<input type="range" value={y} onChange={e=>move({...pos,y:+e.target.value})}/></label>
            </details>
                </>}
              </div>
              <div className="sl-section sl-photo">
                <div className="sl-photo-actions">
                  <label className="sl-upload">Tirar foto na hora<input type="file" accept="image/*" capture="environment" onChange={applyUploadedPhoto}/></label>
                  <label className="sl-upload sl-upload-alt">Usar minha foto<input type="file" accept="image/jpeg,image/png,image/webp" onChange={applyUploadedPhoto}/></label>
                </div>
                {changedPhoto&&<button onClick={restorePhoto}>Restaurar foto original</button>}
                {shared&&<small>Modelo compartilhado. Escolha uma foto para personalizar.</small>}
                <button aria-pressed={pick} onClick={()=>{cancel();setPick(!pick)}}>{pick?'Agora toque no fundo da foto':'Remover fundo por toque'}</button>
                {cut&&'x' in cut&&<label>Tolerância<input type="range" min="3" max="150" value={cut.tolerance} onChange={e=>setCut({...cut,tolerance:+e.target.value})}/></label>}
                {trace&&<button onClick={()=>setCut({path:trace})}>Recortar pelo contorno desenhado</button>}
                {cut&&<>
                  <label>Borda automática<input type="range" min="0" max="32" value={edge} onChange={e=>setEdge(+e.target.value)}/></label>
                  <label>Cor da borda<input type="color" value={stroke} onChange={e=>setStroke(e.target.value)}/></label>
                  <button onClick={()=>setCut(undefined)}>Restaurar fundo</button>
                </>}
                <small>Ajuste o enquadramento primeiro. Para fundos complexos, desenhe a volta do objeto em Traço.</small>
                <label>Zoom da foto<input type="range" min="100" max="500" value={crop.scale} onChange={e=>{setCut(undefined);setCrop({...crop,scale:+e.target.value})}}/></label>
                <button onClick={()=>{setCut(undefined);setCrop(initialCrop)}}>Redefinir enquadramento</button>
                <label>Escurecer foto<input type="range" value={shade} max="85" onChange={e=>dim(+e.target.value)}/></label>
                <label className="sl-lock"><input type="checkbox" checked={custom} onChange={e=>personalize(e.target.checked)}/>Manter foto ao trocar</label>
                <div className="sl-photos" key={item.group}>
              {photoOptions.slice(0,photoLimit).map(i=>
                <button key={i} aria-pressed={photos[i]===bg} aria-label={'Foto '+(i+1)} onClick={()=>useBackground(photos[i])}>
                  <img loading="lazy" alt="" src={thumbnail(photos[i])}/>
                </button>)}
            </div>
            {photoLimit<photoOptions.length&&<button onClick={()=>setPhotoLimit(limit=>limit+30)}>Mais fotos</button>}
              </div>
              <div className="sl-section sl-trace">
                <div className="sl-tools">
              <button disabled={!photo||busy} onClick={()=>photo&&auto(photo)}>Auto · Contornar mão</button>
              <button aria-pressed={drawing} onClick={()=>{
                cancel()
                if(!drawing){setRemoved(prev=>prev.filter(k=>k!=='frame'));select('frame');change(p=>({...p,frame:identity}));drawMode(true)}
              }}>{drawing?'Cancelar desenho':'Desenhar contorno'}</button>
              {trace&&<button onClick={()=>{cancel();setTrace('');select('title');change(p=>({...p,frame:identity}))}}>Restaurar contorno original</button>}
              <small role="status">{info}</small>
            </div>
              </div>
              <div className="sl-section sl-export">
                <label>Formato<select value={format} onChange={e=>{show('');setFormat(+e.target.value)}}>
                  <option value={1920}>Story · 1080 × 1920</option><option value={1350}>Feed · 1080 × 1350</option><option value={1080}>Quadrado · 1080 × 1080</option>
                </select></label>
                {format!==1920&&<small>A arte inteira fica centralizada com laterais {cut?'transparentes':'desfocadas'}.</small>}
                <button className="sl-primary" disabled={!ready||!photo||busy||drawing} onClick={()=>exportArt('story')}>Baixar imagem completa</button>
                <small>PNG com sua foto, textos e elementos visíveis · 1080 × {format} px</small>
                <button disabled={!ready||!photo||busy||drawing} onClick={()=>exportArt('share')}>Compartilhar imagem completa</button>
                {message&&<p role="status">{message}</p>}
                {fallback&&<div className="sl-save">Se o download não iniciar, segure a imagem para salvar.<img src={fallback} alt="Arte pronta para salvar"/></div>}
                <details>
                  <summary>Somente figurinha · sem foto</summary>
                  <small>Apenas o texto principal em fundo transparente.</small>
                  <button disabled={invalid} onClick={()=>exportArt('sticker')}>Baixar figurinha PNG</button>
                  <button disabled={invalid} onClick={()=>exportArt('copy')}>Copiar figurinha</button>
                </details>
                <label>Animação do lettering<select value={motion} onChange={e=>setMotion(e.target.value)}>{motions.map(m=><option key={m}>{m}</option>)}</select></label>
                <button disabled={!photo||invalidVideo||working} onClick={()=>animate(false)}>Prévia de 4 segundos</button>
                <button disabled={!photo||invalidVideo||working} onClick={()=>run(()=>animate(true))}>Exportar vídeo · 4 s</button>
                <small role="status">{notice||'MP4 ou WebM conforme o navegador. Recortes usam fundo escuro no vídeo.'}</small>
                <div className="sl-prompt">
          <button className="sl-primary" disabled={invalid} onClick={copyPrompt}>Copiar prompt</button>
          <small role="status">{feedback||'Cole com a sua foto em uma IA de imagem. O texto acompanha suas edições.'}</small>
          <details>
            <summary>Ver prompt completo</summary>
            <textarea aria-label="Prompt completo" ref={field} readOnly value={prompt} onFocus={e=>e.target.select()}/>
          </details>
        </div>
        <small>Foto processada neste dispositivo.</small>
        <p>Publicou? Marque <a href={brand.instagram}>@marcelo.vydo</a> ou <a href="/ugc-studio">planeje seu vídeo UGC</a>.</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </main>
}
