const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
async function test(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage()
    if(process.env.STUDIO_FIXTURE)await page.route('**/*',route=>{
      const path=new URL(route.request().url()).pathname
      if(path==='/story-lab')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/globals.css"><link rel="stylesheet" href="/story.css"><div class="lab" id="root"></div><script src="/mobile-check.js"></script>'})
      const files={'/globals.css':'src/app/globals.css','/story.css':'src/app/story-lab/story.css','/mobile-check.js':'.next/mobile-check.js'}
      const file=files[path]||'public'+path
      return fs.existsSync(file)?route.fulfill({path:file}):route.abort()
    })
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('http://127.0.0.1:3000/story-lab',{timeout:180000})
    page.setDefaultTimeout(90000)
    console.log(await page.title())
    await page.getByText('Baixar Story',{exact:true}).waitFor({state:'attached'})
    await page.waitForFunction(()=>!document.querySelector('.sl-primary').disabled)
    for(const width of [1440,1024,768,390,360]){
      await page.setViewportSize({width,height:890})
      const delta=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
      console.log(width,delta)
      assert.equal(delta,0)
      if(width===1440||width===390)await page.screenshot({path:'story-'+width+'.png'})
    }
    assert.equal(await page.locator('.sl-piece').count(),440)
    const shots=await page.locator('.sl-piece img').evaluateAll(imgs=>imgs.map(img=>img.getAttribute('src')))
    assert.equal(new Set(shots).size,440,'Fundos repetidos')
    const hashes=new Set()
    for(const shot of shots){
      assert.ok(fs.existsSync('public'+shot),shot)
      const original='public'+shot.replace('-sm.webp','.webp')
      hashes.add(require('node:crypto').createHash('sha256').update(fs.readFileSync(original)).digest('hex'))
    }
    assert.equal(hashes.size,440,'Arquivos de imagem duplicados')
    await page.setViewportSize({width:1440,height:1000})
    const cropped=await page.locator('.sl-piece canvas').evaluateAll(async tiles=>{
      const failed=[]
      for(let i=0;i<tiles.length;i+=3){
        const row=tiles.slice(i,i+3)
        row[0].scrollIntoView({block:'center'})
        for(let j=0;j<100&&row.some(tile=>tile.width!==400);j++)await new Promise(r=>requestAnimationFrame(r))
        failed.push(...row.filter(tile=>{
      if(tile.width!==400)return true
      const ctx=tile.getContext('2d'), {width:w,height:h}=tile
      return [[0,0,w,1],[0,h-1,w,1],[0,0,1,h],[w-1,0,1,h]].some(rect=>
        ctx.getImageData(...rect).data.some((n,i)=>i%4===3&&n>50))
        }).map(tile=>tile.closest('button').getAttribute('aria-label')))
      }
      return failed
    })
    assert.deepEqual(cropped,[])
    await page.getByRole('button',{name:/Influencer\s*200/}).click()
    assert.equal(await page.locator('.sl-piece').count(),200)
    const album=page.getByRole('combobox',{name:'Coleção'})
    assert.equal(await album.locator('option').count(),21)
    await page.getByLabel('Sem rostos').check()
    assert.equal(await page.locator('.sl-piece').count(),100)
    await page.getByText('Gastronomia',{exact:true}).click()
    assert.equal(await page.locator('.sl-piece').count(),50)
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.waitForTimeout(400)
    await page.screenshot({path:'story-gastronomia.png'})
    await page.getByLabel('Sem rostos').uncheck()
    await album.selectOption('Pauta criativa')
    assert.equal(await page.locator('.sl-piece').count(),10)
    await page.locator('.sl-grid img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())))
    await page.locator('.sl-grid').screenshot({path:'story-influencer.png'})
    await page.setViewportSize({width:390,height:844})
    await page.getByLabel('Editar Ideias de posts pra esta semana').click()
    await page.getByLabel('Linha 3').fill('para o fim de semana')
    assert.match(await page.getByLabel('Prompt completo').inputValue(),/para o fim de semana[\s\S]*Capa editorial/)
    await page.getByText('Foto',{exact:true}).click()
    await page.locator('.sl-upload-alt input[type=file]').setInputFiles('public/story-lab/30.webp')
    await page.waitForFunction(()=>!document.querySelector('.sl-head .sl-primary').disabled)
    await page.getByText('Texto',{exact:true}).click()
    assert.equal(await page.getByLabel('Linha 3').inputValue(),'para o fim de semana')
    const exported=page.waitForEvent('download')
    await page.getByText('Baixar Story',{exact:true}).click()
    const story=fs.readFileSync(await (await exported).path())
    assert.deepEqual([story.readUInt32BE(16),story.readUInt32BE(20)],[1080,1920])
    await page.getByText('Foto',{exact:true}).click()
    await page.getByLabel('Manter foto ao trocar').uncheck()
    await page.getByText('Voltar à galeria').click()
    await page.getByRole('button',{name:/Traços e ilustrações\s*240/}).click()
    assert.equal(await page.locator('.sl-piece').count(),240)
    await page.getByRole('combobox',{name:'Coleção'}).selectOption('Manicure')
    assert.equal(await page.locator('.sl-piece').count(),8)
    await page.setViewportSize({width:1440,height:1250})
    await page.locator('.sl-grid img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())))
    await page.locator('.sl-grid').screenshot({path:'story-collection.png'})
    await page.setViewportSize({width:390,height:890})
    await page.getByText('Profissões',{exact:true}).click()
    assert.equal(await page.locator('.sl-piece').count(),32)
    await page.getByLabel('Editar Unhas do mês tô apaixonada!').click()
    await page.getByLabel('Linha 1').fill('Minha francesinha')
    await page.context().grantPermissions(['clipboard-read','clipboard-write'])
    await page.getByText('Salvar',{exact:true}).click()
    await page.getByText('Copiar prompt',{exact:true}).click()
    await page.getByText(/Prompt copiado!/).waitFor()
    const copied=await page.evaluate(()=>navigator.clipboard.readText())
    assert.ok(copied.includes('Minha francesinha')&&copied.includes('margaridas'))
    await page.screenshot({path:'story-manicure.png'})
    await page.getByText('Voltar à galeria').click()
    await page.getByRole('button',{name:'Todas',exact:true}).click()
    const fonts=await page.evaluate(()=>Array.from(document.fonts).filter(f=>f.status==='loaded').map(f=>f.family.replace(/["']/g,'')))
    console.log(fonts)
    for(const face of ['satisfy','sacramento','pacifico','playfair-display','caveat','bebas-neue']) assert.ok(fonts.includes(face),face)
    await page.getByRole('searchbox').fill('cafe')
    await page.getByLabel('Favoritar Pausa pro café').click()
    await page.getByText('Favoritas',{exact:true}).click()
    assert.equal(await page.locator('.sl-piece').count(),1)
    await page.getByLabel('Editar Pausa pro café').click()
    await page.getByLabel('Linha 1').fill('Meu')
    await page.getByRole('combobox',{name:/Estilo/}).selectOption('9')
    await page.getByText('Salvar',{exact:true}).click()
    await page.screenshot({path:'story-editor.png'})
    for(const [label,w,h] of [['Baixar imagem completa',1080,1920],['Baixar Story',1080,1920],['Baixar figurinha PNG',1000,700]]){
      if(w===1000)await page.locator('.sl-export>details summary').click()
      const download=page.waitForEvent('download')
      await page.getByText(label,{exact:true}).click()
      const bytes=fs.readFileSync(await (await download).path())
      assert.equal(bytes.readUInt32BE(16),w)
      assert.equal(bytes.readUInt32BE(20),h)
      if(w===1000){
        const coverage=await page.evaluate(async src=>{
          const img=new Image()
          img.src=src
          await img.decode()
          const canvas=document.createElement('canvas')
          canvas.width=1000
          canvas.height=700
          const ctx=canvas.getContext('2d')
          ctx.drawImage(img,0,0)
          const pixels=ctx.getImageData(0,0,1000,700).data
          let painted=0
          for(let i=3;i<pixels.length;i+=4)if(pixels[i])painted++
          return painted/700000
        },'data:image/png;base64,'+bytes.toString('base64'))
        console.log('Cobertura da figurinha',coverage)
        assert.ok(coverage>0.005&&coverage<0.9)
      }
      console.log(label,w,h)
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
