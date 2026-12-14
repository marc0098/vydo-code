import type { HandLandmarker } from '@mediapipe/tasks-vision'

let detector:Promise<HandLandmarker>|undefined
async function init(){
  const {HandLandmarker}=await import('@mediapipe/tasks-vision')
  return HandLandmarker.createFromOptions({
    wasmLoaderPath:'/vision_wasm_internal.js',
    wasmBinaryPath:'/vision_wasm_internal.wasm',
  },{baseOptions:{modelAssetPath:'/hand_landmarker.task'},runningMode:'IMAGE',numHands:1,minHandDetectionConfidence:.35})
}

export type Point={x:number,y:number}
export function smooth(points:Point[]){
  if(points.length<2)return ''
  let d='M'+points[0].x+' '+points[0].y
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    d+='Q'+a.x+' '+a.y+' '+(a.x+b.x)/2+' '+(a.y+b.y)/2
  }
  const last=points[points.length-1]
  return d+'L'+last.x+' '+last.y
}

export async function detectHand(photo:HTMLImageElement){
  const task=await (detector??=init().catch(err=>{detector=undefined;throw err}))
  const canvas=document.createElement('canvas')
  canvas.width=540;canvas.height=960
  const c=canvas.getContext('2d')!
  const scale=Math.max(540/photo.width,960/photo.height)
  const w=photo.width*scale,h=photo.height*scale
  c.drawImage(photo,(540-w)/2,(960-h)/2,w,h)
  const result=task.detect(canvas).landmarks[0]
  if(!result)return
  // Build a single mask from palm and tapered fingers. Its exterior also
  // follows the gaps between extended fingers, unlike a convex hull.
  const p=result.map(({x,y})=>({x:x*270,y:y*480}))
  const span=Math.hypot(p[5].x-p[17].x,p[5].y-p[17].y)
  const radius=Math.max(4,span*.16)
  canvas.width=270;canvas.height=480
  c.lineJoin=c.lineCap='round'
  c.lineWidth=radius*2
  c.beginPath()
  for(const i of [0,1,2,5,9,13,17])c.lineTo(p[i].x,p[i].y)
  c.closePath();c.fill();c.stroke()
  for(const first of [1,5,9,13,17]){
    for(let i=first;i<first+3;i++){
      c.lineWidth=radius*(2.2-(i-first)*.21)
      c.beginPath();c.moveTo(p[i].x,p[i].y);c.lineTo(p[i+1].x,p[i+1].y);c.stroke()
    }
  }
  const pixels=c.getImageData(0,0,270,480).data
  const inside=(x:number,y:number)=>x>=0&&x<270&&y>=0&&y<480&&pixels[(y*270+x)*4+3]>127
  const edges=new Map<number,number>()
  for(let y=0;y<480;y++)for(let x=0;x<270;x++){
    if(!inside(x,y))continue
    const a=y*271+x
    if(!inside(x,y-1))edges.set(a,a+1)
    if(!inside(x+1,y))edges.set(a+1,a+272)
    if(!inside(x,y+1))edges.set(a+272,a+271)
    if(!inside(x-1,y))edges.set(a+271,a)
  }
  let outline:Point[]=[]
  for(const start of edges.keys()){
    const path:Point[]=[]
    let k=start
    while(edges.has(k)){
      path.push({x:k%271*4,y:Math.floor(k/271)*4})
      const next=edges.get(k)!
      edges.delete(k);k=next
    }
    if(path.length>outline.length)outline=path
  }
  if(outline.length<40)return
  // Open the line at the wrist.
  let nearest=Infinity,cut=0
  outline.forEach(({x,y},i)=>{
    const dist=Math.hypot(x-p[0].x*4,y-p[0].y*4)
    if(dist<nearest){nearest=dist;cut=i}
  })
  const gap=Math.floor(outline.length*.045)
  const points=outline.slice(cut).concat(outline.slice(0,cut)).slice(gap,-gap).filter((_,i)=>i%6===0)
  const top=Math.min(...points.map(v=>v.y)),bottom=Math.max(...points.map(v=>v.y))
  return {d:smooth(points),textY:top>=1920-bottom?20:80}
}
