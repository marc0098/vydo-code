const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
async function check(){
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 if(process.env.STUDIO_FIXTURE)await p.route('**/*',route=>{
   const path=new URL(route.request().url()).pathname
   if(path==='/story-lab')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/globals.css"><link rel="stylesheet" href="/story.css"><div class="lab" id="root"></div><script src="/mobile-check.js"></script>'})
   const files={'/globals.css':'src/app/globals.css','/story.css':'src/app/story-lab/story.css','/mobile-check.js':'.next/mobile-check.js'}
   const file=files[path]||'public'+path
   return require('fs').existsSync(file)?route.fulfill({path:file}):route.abort()
 })
 await p.goto('http://127.0.0.1:3000/story-lab',{waitUntil:'domcontentloaded',timeout:180000})
 p.setDefaultTimeout(30000)
 const button=name=>p.getByRole('button',{name,exact:true})
 await p.waitForFunction(()=>!document.querySelector('.sl-prompt button').disabled)
 const canvas=p.locator('.sl-work canvas')
 const pixels=()=>canvas.evaluate(c=>c.toDataURL())
 const card=p.getByLabel('Editar Ideias de posts pra esta semana')
 await card.tap()
 const ready=async()=>{
   await p.waitForFunction(()=>!document.querySelector('.sl-head .sl-primary').disabled)
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
 }
 const snapshot=()=>canvas.evaluate(c=>{
   const small=document.createElement('canvas')
   small.width=54;small.height=96
   const ctx=small.getContext('2d')
   ctx.drawImage(c,0,0,54,96)
   return Array.from(ctx.getImageData(0,0,54,96).data)
 })
 await ready()
 const original=await snapshot()
 const difference=async()=>{
   const now=await snapshot()
   const delta=now.reduce((sum,v,i)=>sum+Math.abs(v-original[i]),0)/now.length
   console.log('Diferença média da prévia',delta)
   return delta
 }
 const sendPhoto=async()=>{
   await button('Foto').tap()
   await p.locator('input[type=file]').setInputFiles('public/story-lab/30.webp')
   await ready()
   assert.ok(await difference()>5)
 }
 await sendPhoto()
 assert.equal(await p.getByLabel('Manter foto ao trocar').isChecked(),false)
 await button('Restaurar foto original').tap()
 await ready()
 assert.ok(await difference()<1)
 await sendPhoto()
 await button('Desfazer').tap()
 await ready()
 assert.ok(await difference()<1)
 await sendPhoto()
 await button('Voltar à galeria').tap()
 await card.tap()
 await ready()
 assert.ok(await difference()<1)

 const client=await p.context().newCDPSession(p)
 async function touch(type,coords){
   const box=await canvas.boundingBox()
   const touchPoints=coords.map(([x,y],id)=>({id,x:box.x+x*box.width,y:box.y+y*box.height}))
   await client.send('Input.dispatchTouchEvent',{type,touchPoints})
   await p.waitForTimeout(100)
 }
 const end=()=>touch('touchEnd',[])
 await touch('touchStart',[[.5,.63]])
 await touch('touchMove',[[.56,.56]])
 await end()
 assert.ok(+(await p.getByLabel('Horizontal').inputValue())>52)
 await touch('touchStart',[[.44,.56],[.68,.56]])
 await touch('touchMove',[[.37,.52],[.75,.60]])
 await end()
 assert.ok(+(await p.getByLabel('Tamanho').inputValue())>94)
 assert.ok(+(await p.getByLabel(/Rotação/).inputValue())>0)
 await touch('touchStart',[[.5,.12],[.86,.12]])
 await touch('touchMove',[[.43,.10],[.95,.14]])
 await end()
 assert.equal(await button('Foto').getAttribute('aria-pressed'),'true')
 assert.ok(+(await p.getByLabel('Zoom da foto').inputValue())>100)
 await button('Voltar à galeria').tap()
 await p.getByLabel('Editar Unhas do mês tô apaixonada!').tap()
 await ready()
 await button('Camadas').tap()
 await p.getByLabel('Camada',{exact:true}).selectOption('frame')
 const before=await pixels()
 await button('Excluir').tap()
 assert.ok(before!==await pixels())
 await button('Desfazer').tap()
 assert.ok(before===await pixels())
 const preview=await canvas.boundingBox()
 await p.touchscreen.tap(preview.x+preview.width*825/1080,preview.y+preview.height*894/1920)
 assert.match(await p.getByLabel('Camada',{exact:true}).inputValue(),/^detail/)
 await touch('touchStart',[[825/1080,894/1920],[.5,.45]])
 await touch('touchMove',[[.84,.5],[.42,.44]])
 await end()
 assert.ok(+(await p.getByLabel('Escala',{exact:true}).inputValue())>100)
 await button('Redefinir camada').tap()
 await button('Excluir').tap()
 assert.ok(before!==await pixels())
 await button('Desfazer').tap()
 assert.ok(before===await pixels())
 for(const [width,height] of [[390,844],[360,640],[430,932],[768,1024],[800,360]]){
 await p.setViewportSize({width,height})
 await p.waitForTimeout(300)
 const box=await canvas.boundingBox()
 assert.ok(await p.locator('.sl-head button').evaluateAll(nodes=>nodes.every(el=>el.scrollWidth<=el.clientWidth+1)))
 console.log(width,box)
 await p.screenshot({path:'story-mobile-'+width+'.png'})
 await button('Foto').tap()
 await p.locator('.sl-options').evaluate(e=>e.scrollTop=e.scrollHeight)
 assert.equal((await canvas.boundingBox()).y,box.y)
 await button('Camadas').tap()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
