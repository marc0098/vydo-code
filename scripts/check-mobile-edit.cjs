const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
async function check(){
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 p.on('pageerror',e=>console.log(e.message))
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
 await p.getByLabel('Editar Unhas do mês tô apaixonada!').tap()
 const canvas=p.locator('.sl-work canvas')
 const pixels=()=>canvas.evaluate(c=>c.toDataURL())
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
 }finally{await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
