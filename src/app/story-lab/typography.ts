import { faces } from './lettering'

export const families=['vydo-pingo','vydo-brisa','vydo-pulso',...faces,'Tight','Editorial','Jakarta','VydoCustom']
export const labels=['Vydo Pingo','Vydo Brisa','Vydo Pulso','Satisfy','Caveat','Sacramento','Pacifico','Bebas Neue','Playfair','Tight','Editorial','Jakarta','Minha fonte']
export const effects=['Livre','Tarja','Papel','Contorno','Luz']
export const aligns=['Esquerda','Centro','Direita']
export type Caption={text:string;font:number;align:number;effect:number;color:string}
export const empty:Caption={text:'',font:0,align:1,effect:0,color:'#ffffff'}
export function validFont(value:number){
  return Number.isInteger(value)&&value>=0&&value<families.length?value:-1
}
export function captionsFrom(data:unknown):Caption[]{
  if(!Array.isArray(data))return []
  return data.slice(0,12).map(v=>({
    text:typeof v?.text==='string'?limit(v.text):'',
    font:validFont(v?.font)>=0?v.font:0,
    align:Number.isInteger(v?.align)&&aligns[v.align]?v.align:1,
    effect:Number.isInteger(v?.effect)&&effects[v.effect]?v.effect:0,
    color:typeof v?.color==='string'&&/^#[0-9a-f]{6}$/i.test(v.color)?v.color:empty.color
  }))
}
export function limit(text:string){
  return Array.from(text.split('\n').slice(0,6).join('\n')).slice(0,140).join('')
}
export function fontName(index:number,custom:string){
  const family=families[index]
  return family==='VydoCustom'?custom||families[0]:family||families[0]
}
export function fontSpec(face:string){
  return face==='Editorial'?'italic ':['Tight','Jakarta'].includes(face)?'800 ':''
}
// Keep the model's layout and illustrations. Both fitting and painting use the new face.
export function withFace(c:CanvasRenderingContext2D,face:string){
  return new Proxy(c,{
    get(target,key){
      const value=Reflect.get(target,key)
      return typeof value==='function'?value.bind(target):value
    },
    set(target,key,value){
      if(key==='font'){
        const size=String(value).match(/[\d.]+px/)?.[0]
        if(size)value=fontSpec(face)+size+' "'+face+'", sans-serif'
      }
      return Reflect.set(target,key,value)
    }
  })
}
export function caption(c:CanvasRenderingContext2D,v:Caption,custom:string,paint:boolean){
  c.save()
  const face=fontName(v.font,custom)
  const lines=v.text.split('\n')
  const font=(size:number)=>fontSpec(face)+size+'px "'+face+'", sans-serif'
  c.font=font(100)
  const widest=Math.max(1,...lines.map(l=>c.measureText(l).width))
  const size=Math.min(110,89000/widest)
  c.font=font(size)
  const height=size*1.39
  const width=widest*size/100
  if(paint){
    c.fillStyle=v.color
    c.textBaseline='alphabetic'
    c.lineJoin='round'
    lines.forEach((line,i)=>{
      if(!line.trim())return
      const m=c.measureText(line)
      const x=[-width/2,-m.width/2,width/2-m.width][v.align]
      const y=(i-(lines.length-1)/2)*height
      c.save()
      if(v.effect===1||v.effect===2){
        c.fillStyle=v.effect===1?'#161321':'#fff8e7'
        c.beginPath()
        c.roundRect(x-size*.18,y-height*.5,m.width+size*.36,height,size*.2)
        c.fill()
        c.fillStyle=v.color
        const [r,g,b]=v.color.slice(1).match(/../g)!.map(n=>parseInt(n,16))
        const light=r*.3+g*.59+b*.11>145
        if(light===(v.effect===2))c.fillStyle=light?'#171527':'#ffffff'
      }else if(v.effect===3){
        c.strokeStyle='#171425'
        c.lineWidth=size*.1;c.strokeText(line,x,y+size*.31)
      }else{
        c.shadowColor=v.effect===4?v.color:'#000a'
        c.shadowBlur=size*(v.effect===4?.25:.08);c.shadowOffsetY=v.effect===4?0:size*.04
      }
      c.fillText(line,x,y+size*.31)
      c.restore()
    })
  }
  c.restore()
  return {w:width+size*.4,h:height*lines.length}
}
