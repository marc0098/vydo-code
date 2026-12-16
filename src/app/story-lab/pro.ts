export const decorations = {
  Brilho:'M540 784 Q551 948 694 960 Q551 973 540 1136 Q529 973 386 960 Q529 948 540 784Z',
  Coração:'M540 1080 C265 902 480 772 540 899 C614 774 822 905 540 1080Z',
  Flor:'M540 885 C473 733 351 901 464 930 C286 949 427 1113 488 1015 C429 1183 654 1142 592 1015 C706 1131 761 889 616 930 C732 788 505 791 540 885Z M567 960 a27 27 0 1 1 -54 0 a27 27 0 1 1 54 0',
  Seta:'M360 844 C638 700 673 1006 481 942 C309 883 563 804 720 1080 L716 983 M720 1080 L614 1042',
  Órbita:'M814 909 C930 1030 157 1137 236 968 C278 878 819 804 846 933 C853 964 805 993 738 1012',
  Sol:'M629 960 a89 89 0 1 1 -178 0 a89 89 0 1 1 178 0 M540 783v48 M540 1089v48 M363 960h48 M669 960h48 M415 835l34 34 M631 1051l34 34 M415 1085l34 -34 M631 869l34 -34',
  Onda:'M264 951 q46 -86 92 0 t92 0 t92 0 t92 0 t92 0 t92 0 M264 996 q46 -86 92 0 t92 0 t92 0 t92 0 t92 0 t92 0',
  Moldura:'M90 310v-150h150 M840 160h150v150 M90 1610v150h150 M840 1760h150v-150',
  Raio:'M580 780 L424 991 H525 L490 1140 L656 920 H546Z',
  Laço:'M540 960 C320 651 275 1050 540 960 C705 700 830 1040 540 960 Q561 1098 681 1120 M540 960 Q480 1120 393 1136',
}
export type Ornament=keyof typeof decorations
export type Cut={x:number;y:number; tolerance:number}|{path:string}
export type Kit={label:string;signature:string;palette:string[];font?:File;logo?:File}
export const blankKit:Kit={label:'',signature:'',palette:['#ffffff','#d4fc45','#625bff','#111318']}
export function surface(w=1080,h=1920){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  return canvas
}
// Work on a bounded mask. Connected fill preserves similar colours inside the subject.
export function mask(source:HTMLCanvasElement,cut:Cut){
  const w=540,h=960,out=surface(w,h),ctx=out.getContext('2d')!
  if('path' in cut){
    ctx.scale(.5,.5);ctx.fill(new Path2D(cut.path))
    return out
  }
  ctx.drawImage(source,0,0,w,h)
  const image=ctx.getImageData(0,0,w,h),pixels=image.data
  const threshold=cut.tolerance**2*3
  const queue=new Int32Array(w*h),seen=new Uint8Array(w*h)
  const seed=Math.min(h-1,Math.max(0,cut.y>>1))*w+Math.min(w-1,Math.max(0,cut.x>>1))
  let cursor=0,end=0
  function visit(i:number){
    if(seen[i])return
    seen[i]=1
    const offset=i*4
    const delta=(pixels[offset]-pixels[seed*4])**2+(pixels[offset+1]-pixels[seed*4+1])**2+(pixels[offset+2]-pixels[seed*4+2])**2
    if(delta<=threshold){
      pixels[offset+3]=0;queue[end++]=i
    }
  }
  visit(seed)
  while(cursor<end){
    const i=queue[cursor++]
    if(i>=w)visit(i-w)
    if(i<w*(h-1))visit(i+w)
    if(i%w)visit(i-1)
    if(i%w<w-1)visit(i+1)
  }
  ctx.putImageData(image,0,0)
  return out
}

export function cutPhoto(c:CanvasRenderingContext2D,cut:Cut,stroke:number,color:string){
  const alpha=mask(c.canvas,cut)
  c.globalCompositeOperation='destination-in'
  c.drawImage(alpha,0,0,1080,1920)
  if(stroke){
    const a=alpha.getContext('2d')!
    a.globalCompositeOperation='source-in';a.fillStyle=color;a.fillRect(0,0,540,960)
    c.globalCompositeOperation='destination-over'
    for(let i=0;i<24;i++)c.drawImage(alpha,stroke*Math.cos(i*Math.PI/12),stroke*Math.sin(i*Math.PI/12),1080,1920)
  }
  c.globalCompositeOperation='source-over'
}
export function formatFrame(src:HTMLCanvasElement,height:number,transparent:boolean){
  if(height===1920)return src
  const out=surface(1080,height),c=out.getContext('2d')!
  if(!transparent){
    c.filter='blur(35px) brightness(.62)'
    c.drawImage(src,-70,(height-2160)/2,1220,2160);c.filter='none'
  }
  const width=height*9/16
  c.drawImage(src,(1080-width)/2,0,width,height)
  return out
}
export function download(blob:Blob,file:string){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=file
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
export function png(canvas:HTMLCanvasElement){
  return new Promise<Blob>((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail()))
}
export async function db<T>(key:string,value?:unknown):Promise<T>{
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('vydo-story-lab',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('assets')
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{
      const connection=req.result
      const tx=connection.transaction('assets',value===undefined?'readonly':'readwrite')
      const store=tx.objectStore('assets')
      const action=key==='*'?store.getAllKeys():value===undefined?store.get(key):value===null?store.delete(key):store.put(value,key)
      tx.oncomplete=()=>resolve(action.result as T)
      tx.onabort=()=>reject(tx.error)
      connection.close()
    }
  })
}
export const motions=['Suave','Salto','Deslizar','Pulso']
export function composite(c:CanvasRenderingContext2D,base:HTMLCanvasElement,title:HTMLCanvasElement,mode:string,t:number,x:number,y:number){
  c.clearRect(0,0,1080,1920);c.drawImage(base,0,0)
  const k=Math.min(1,t*4),ease=1-(1-k)**3
  const scale=mode==='Pulso'?1+.045*Math.sin(t*Math.PI*6):mode==='Salto'?1-(1-k)**2*Math.cos(k*9):1
  c.save()
  c.globalAlpha=ease
  c.translate(x+(mode==='Deslizar'?(ease-1)*640:0),y+(mode==='Suave'?80*(1-ease):0))
  c.scale(scale,scale);c.drawImage(title,-x,-y);c.restore()
}
export async function record(canvas:HTMLCanvasElement,paint:(t:number)=>void){
  if(!canvas.captureStream||typeof MediaRecorder==='undefined')throw Error()
  const codecs=['video/mp4;codecs=avc1.42E028','video/webm;codecs=vp8','video/webm','video/mp4']
  for(const mime of codecs.filter(type=>MediaRecorder.isTypeSupported(type))){
    const stream=canvas.captureStream(24)
    let timer=0
    try{
      const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5500000})
      const parts:Blob[]=[]
      await new Promise<void>((ok,fail)=>{
        rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
        rec.onstop=()=>parts.length?ok():fail()
        rec.onerror=()=>fail()
        rec.start()
        paint(0)
        const start=performance.now()
        timer=window.setInterval(()=>{
          if(rec.state==='inactive'){clearInterval(timer);return}
          const t=Math.min(1,(performance.now()-start)/4000)
          paint(t)
          if(t>=1){clearInterval(timer);rec.stop()}
        },1000/24)
      })
      download(new Blob(parts,{type:mime}),'vydo-story.'+(mime.includes('mp4')?'mp4':'webm'))
      return
    }catch{
      // Some WebViews advertise AVC even when no encoder is available.
    }finally{
      clearInterval(timer)
      stream.getTracks().forEach(track=>track.stop())
    }
  }
  throw Error('Nenhum codificador compatível')
}
