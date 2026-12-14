// Use Node 22+, Chrome and playwright-core (NODE_PATH may point to a temporary installation).
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const base = process.argv[2] || 'http://127.0.0.1:3000'
const suite = process.argv[3] || 'all'
const tools = ['bio-para-instagram','ganchos-para-reels','planejador-de-conteudo','prompts-fotos-profissionais','criador-de-carrosseis']

async function run() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const options = { locale:'pt-BR', viewport:{width:390,height:844}, hasTouch:true, isMobile:true,
      userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 6; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/125.0.6422.165 Mobile Safari/537.36 Instagram 333.0.0 Android' }
    const ctx = await browser.newContext({...options,permissions:['clipboard-read','clipboard-write']})
    const page = await ctx.newPage()
    page.setDefaultTimeout(25000)
    const errors = []
    let simulatedFailure = false
    page.on('pageerror', e=>errors.push(e.message.slice(0,120)))
    page.on('response',r=>{if(r.status()>=400 && new URL(r.url()).origin===base) errors.push(r.status()+' '+new URL(r.url()).pathname)})
    page.on('console',m=>{
      if (simulatedFailure && m.text().includes('net::ERR_FAILED')) {
        simulatedFailure = false
        return
      }
      if(m.type()==='error'&&!m.text().includes('cloudflareinsights')&&suite!=='restricted') errors.push(m.text().slice(0,90))
    })
    const go = async path => {
      const response = await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:60000})
      assert.equal(response.status(),200,path)
      assert.equal(await page.locator('#vydo-maintenance-title').count(),0,'Manutenção ativa')
    }
    const click = name=>page.getByRole('button',{name,exact:true}).first().click()
    const test = async (group,name,fn)=>{
      if(suite!==group && !(suite==='all'&&group!=='restricted'))return
      try{await fn();console.log('OK',name)}
      catch(e){console.error('FAIL',name,e.message.slice(0,290));process.exitCode=1}
    }
    // Simulate an Instagram WebView that paints HTML well before the Next chunks arrive.
    async function duringStartup(path, interact, verify) {
      let release
      const gate = new Promise(resolve => { release = resolve })
      const pattern = '**/_next/static/**/*.js'
      const hold = async route => { await gate; await route.continue() }
      await page.route(pattern,hold)
      try {
        await page.goto(base+path,{waitUntil:'commit',timeout:60000})
        await page.locator('.lab-menu:not([data-active])').waitFor()
        await interact()
      } finally {
        release()
        await page.unrouteAll({behavior:'wait'})
      }
      await page.locator('.lab-menu[data-active]').waitFor()
      await verify()
    }
    await test('handoff','menu, mascote e tema durante a inicialização',async()=>{
      await duringStartup('/?utm_source=ig',async()=>{
        await page.locator('.lab-orbit').tap()
        await page.locator('[data-mode=dark]').tap()
        await page.locator('.lab-menu').tap()
      },async()=>{
        await page.locator('.lab-orbit[data-active][aria-pressed=true]').waitFor()
        await page.locator('nav.expanded').waitFor()
        await page.locator('.lab-menu').tap()
        await page.locator('nav.expanded').waitFor({state:'hidden'})
        await page.locator('html[data-theme=dark]').waitFor()
        await page.locator('[data-mode=light]').tap()
      })
    })
    await test('handoff','busca e sugestão não se perdem',async()=>{
      await duringStartup('/',async()=>{
        await page.locator('.lab-search input').fill('xxxyyyzzz')
        await page.locator('form[data-idea] textarea').fill('Teste local')
      },async()=>{
        await page.locator('section[data-active] .lab-search').waitFor()
        assert.equal(await page.locator('.lab-search input').inputValue(),'xxxyyyzzz')
        assert.equal(await page.locator('form[data-idea] textarea').inputValue(),'Teste local')
        await page.getByText(/Nenhum projeto encontrado/).first().waitFor()
        await page.locator('.lab-search input').fill('')
        await page.locator('.lab-art').first().waitFor()
      })
    })
    for(const slug of ['bio-para-instagram','criador-de-carrosseis']) await test('handoff','resultado preservado '+slug,async()=>{
      let early
      await duringStartup('/ferramentas/'+slug,async()=>{
        await page.locator('[data-example]').tap()
        await page.locator('form[data-tool] button[type=submit]').tap()
        early=await page.locator('form output[data-generated]').textContent()
        assert(early.length>30)
        if(slug==='criador-de-carrosseis'){
          await page.getByText('Próxima',{exact:true}).tap()
          await page.getByText('Usar formato de Stories',{exact:true}).tap()
        }
      },async()=>{
        await page.locator('form[data-ready]').waitFor()
        assert.equal(await page.locator('.lab-result pre').textContent(),early)
        if(slug==='criador-de-carrosseis') await page.locator('a[download="vydo-story-2.png"]').waitFor()
        await click('Limpar')
        assert.equal(await page.locator('form[data-tool] input').first().inputValue(),'')
      })
    })
    await test('home','tema, menu, animação, busca e favoritos',async()=>{
      await go('/')
      await page.waitForFunction(()=>document.documentElement.dataset.theme==='light')
      await click('Tema escuro')
      await page.reload({waitUntil:'domcontentloaded'})
      await page.waitForSelector('[aria-label="Tema escuro"][aria-pressed=true]')
      await page.waitForSelector('section[data-active] .lab-search')
      assert(await page.evaluate(()=>document.getAnimations().some(a=>a.animationName==='vydo-float')))
      await click('Tema claro')
      await page.locator('.lab-menu').click()
      await page.locator('nav.expanded').waitFor()
      await page.keyboard.press('Escape')
      await page.locator('nav.expanded').waitFor({state:'hidden'})
      await page.locator('.lab-orbit').click()
      await page.locator('.lab-orbit[aria-pressed=true]').waitFor()
      const search=page.getByPlaceholder('Buscar projetos')
      await search.fill('xxxyyy')
      await page.getByText(/Nenhum projeto encontrado/).first().waitFor()
      await search.fill('')
      await click('Sistemas')
      await click('Todos')
      await page.locator('[aria-label="Ordenar projetos"]').selectOption({index:1})
      await page.locator('button[title="Salvar nos favoritos"]').first().click()
      await page.reload({waitUntil:'domcontentloaded'})
      await page.waitForSelector('section[data-active] .lab-search')
      await page.locator('button[title="Remover dos favoritos"]').first().waitFor()
      await click('Favoritos')
      await page.locator('button[title="Salvar nos favoritos"]:visible').first().waitFor({state:'hidden'})
      assert.equal(await page.locator('button[title="Remover dos favoritos"]:visible').count(),1)
      await page.locator('button[title="Compartilhar"]').first().click()
      await page.locator('dialog').getByText('Copiar link',{exact:true}).click()
      assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/^https:/)
      await page.keyboard.press('Escape')
      for(const width of [360,390,430,768,1024,1440,1920]){
        await page.setViewportSize({width,height:844})
        await page.waitForTimeout(150)
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),String(width))
      }
      await page.setViewportSize(options.viewport)
    })
    for(const slug of tools) await test('tools',slug,async()=>{
      await go('/ferramentas/'+slug)
      await page.waitForSelector('form[data-ready]')
      await click('Usar exemplo')
      await page.locator('form[data-tool] button[type=submit]').click()
      const value=await page.locator('.lab-result pre').innerText()
      assert(value.length>30)
      if(slug.startsWith('planejador'))assert(value.includes('Dia 30'))
      await click('Copiar resultado')
      await page.waitForFunction(async text=>(await navigator.clipboard.readText()).replaceAll('\r','')===text,value)
      if(slug==='criador-de-carrosseis'){
        await click('Próxima')
        await click('Usar formato de Stories')
        const download = page.waitForEvent('download')
        await page.locator('a[download="vydo-story-2.png"]').click()
        const bytes = fs.readFileSync(await (await download).path())
        assert.equal(bytes.readUInt32BE(16),1080)
        assert.equal(bytes.readUInt32BE(20),1920)
      }
      await click('Limpar')
      assert.equal(await page.locator('form input').first().inputValue(),'')
    })
    await test('sites','edição, prévia e pacote ZIP',async()=>{
      await go('/criador-de-sites')
      const frame=page.frameLocator('.vydo-builder-host iframe')
      const preview=frame.frameLocator('#site-preview').locator('body')
      await preview.getByText('Fruta Roxa',{exact:true}).first().waitFor({state:'attached'})
      const name=frame.locator('input[name="escritorio"]')
      await name.fill('Vydo Demo')
      await frame.locator('input[name=whatsapp]').fill('5511999999999')
      await preview.getByText('Vydo Demo',{exact:true}).first().waitFor({state:'attached'})
      await click('Tema escuro')
      await frame.locator('html[data-theme=dark]').waitFor()
      const download=page.waitForEvent('download',{timeout:60000})
      await frame.locator('#baixar').click()
      const bytes=fs.readFileSync(await (await download).path())
      for(const part of ['PK','index.html','estilo.css','pagina.js','Vydo Demo']) assert(bytes.includes(part),part)
      await frame.locator('#pacote-pronto a[download]').waitFor()
    })
    await test('extras','UGC: busca, cópia, favoritos e aleatório',async()=>{
      await go('/100-prompts-ugc-muse')
      const search=page.getByPlaceholder(/açaí/)
      await search.fill('advocacia')
      await click('Copiar prompt mestre')
      await page.waitForFunction(async()=>(await navigator.clipboard.readText()).length>200)
      await click('Copiar link')
      await page.waitForFunction(async()=>/#ugc-\d+$/.test(await navigator.clipboard.readText()))
      const hash=new URL(await page.evaluate(()=>navigator.clipboard.readText())).hash
      await click('Favorito')
      await click('Limpar filtros')
      await click('Prompt aleatório')
      await page.waitForTimeout(600)
      assert(await page.locator('body').innerText().then(t=>t.length>500))
      await go('/100-prompts-ugc-muse?origem=teste'+hash)
      await page.locator('#prompt-'+hash.slice(5)).waitFor({state:'attached'})
    })
    await test('extras','painéis e VydoFlow',async()=>{
      await go('/planilhas')
      await page.waitForSelector('.vydo-sheets-preview-btn[data-active]')
      const buttons=page.getByRole('button',{name:'Testar painel'})
      const total=await buttons.count()
      assert(total>0)
      for(let i=0;i<total;i++){
        await buttons.nth(i).click()
        await page.frameLocator('iframe').first().locator('body').waitFor()
        await click('Fechar prévia')
      }
      await go('/vydoflow')
      await page.locator('h1').first().waitFor()
    })
    await test('extras','links do catálogo e redes',async()=>{
      await go('/')
      const hrefs=await page.locator('a[href]').evaluateAll(a=>a.map(x=>x.getAttribute('href')))
      for(const path of ['/criador-de-sites','/planilhas','/100-prompts-ugc-muse','/vydoflow',...tools.map(s=>'/ferramentas/'+s)]) assert(hrefs.includes(path),path)
      for(const host of ['instagram.com/marcelo.vydo','tiktok.com/@vydocode','wa.me/'])assert(hrefs.some(link=>link.includes(host)),host)
      assert(await page.evaluate(()=>Array.from(document.images).every(img=>!img.complete||img.naturalWidth>0)))
    })
    await test('network','falha transitória ao buscar JavaScript',async()=>{
      // Simulate one interrupted download on a cold navigation.
      let blocked = false
      await page.route('**/_next/static/**/*.js',route=>{
        if(blocked) return route.continue()
        blocked=true
        simulatedFailure=true
        return route.abort()
      })
      try {
        await go('/ferramentas/bio-para-instagram')
      } catch (error) {
        if(!/interrupted|ERR_ABORTED/.test(error.message))throw error
      }
      await page.waitForSelector('form[data-ready]')
      assert(blocked)
      await page.unroute('**/_next/static/**/*.js')
      await click('Usar exemplo')
      await click('Gerar resultado')
      assert((await page.locator('.lab-result pre').innerText()).length>30)
    })
    await test('network','compartilhamento sem API de clipboard',async()=>{
      await page.addInitScript(()=>{
        for(const key of ['clipboard','share']) Object.defineProperty(navigator,key,{value:undefined})
      })
      await go('/ferramentas/ganchos-para-reels')
      await page.waitForSelector('form[data-ready]')
      await click('Usar exemplo')
      await click('Gerar resultado')
      await click('Copiar resultado')
      await page.getByText('Resultado copiado!',{exact:true}).waitFor()
      await click('Compartilhar')
      await page.getByText('Resultado e link copiados!',{exact:true}).waitFor()
    })
    if(suite==='restricted'){
      await page.addInitScript(()=>{
        for(const key of ['localStorage','sessionStorage']) Object.defineProperty(window,key,{get(){throw new DOMException('Denied','SecurityError')}})
        Object.defineProperty(navigator,'clipboard',{value:undefined})
      })
      await page.route('**/_next/static/**/*.js',route=>route.abort())
      await page.route('**/lab-generate.js*',route=>route.abort())
      await test('restricted','toques no Android sem os scripts do Next',async()=>{
        await go('/?lab_retry=1&utm_source=ig')
        await page.locator('.lab-menu').tap()
        await page.locator('nav.expanded').waitFor()
        await page.locator('.lab-menu').tap()
        await page.locator('.lab-orbit').tap()
        await page.locator('.lab-orbit[aria-pressed=true]').waitFor()
        await page.locator('.lab-search input').fill('xxxyyzz')
        assert.equal(await page.locator('.lab-art:visible').count(),0)
        await page.locator('[data-empty] button').tap()
        await click('Sistemas')
        assert(await page.locator('.lab-art:visible').count()>0)
        await click('Todos')
        await page.locator('button[title="Salvar nos favoritos"]').first().tap()
        await click('Favoritos')
        assert.equal(await page.locator('.lab-art:visible').count(),1)
        await page.locator('.project-share:visible').first().tap()
        await page.locator('dialog[open] [data-lite-share]').waitFor()
        await go('/planilhas?lab_retry=1')
        await click('Testar painel')
        await page.frameLocator('dialog iframe').locator('body').waitFor()
        await click('Fechar prévia')
      })
      await test('restricted','tema, animação e editor sem Next',async()=>{
        await go('/?lab_retry=1')
        await click('Tema escuro')
        assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'dark')
        assert(await page.evaluate(()=>document.getAnimations().some(a=>a.animationName==='vydo-float')))
        await go('/criador-de-sites?lab_retry=1')
        await page.frameLocator('.vydo-builder-host iframe').frameLocator('#site-preview').getByText('Fruta Roxa',{exact:true}).first().waitFor({state:'attached'})
        await page.locator('.direct-editor').tap()
        await page.frameLocator('#site-preview').getByText('Fruta Roxa',{exact:true}).first().waitFor({state:'attached'})
        await page.locator('input[name=escritorio]').fill('Demo Android')
        await page.locator('input[name=whatsapp]').fill('5511999999999')
        await page.frameLocator('#site-preview').getByText('Demo Android',{exact:true}).first().waitFor({state:'attached'})
        const zip=page.waitForEvent('download',{timeout:60000})
        await page.locator('#baixar').tap()
        assert(fs.readFileSync(await (await zip).path()).includes('Demo Android'))
      })
      for(const slug of tools)await test('restricted','sem Next: '+slug,async()=>{
        await go('/ferramentas/'+slug+'?lab_retry=1')
        await click('Usar exemplo')
        await page.locator('form[data-tool] button[type=submit]').click()
        const result=await page.locator('form output[data-generated]').textContent()
        assert(result.length>30)
        if(slug==='criador-de-carrosseis'){
          await click('Próxima')
          await click('Usar formato de Stories')
          const png=page.waitForEvent('download')
          await page.locator('a[download="vydo-story-2.png"]').tap()
          const bytes=fs.readFileSync(await (await png).path())
          assert.equal(bytes.readUInt32BE(16),1080)
          assert.equal(bytes.readUInt32BE(20),1920)
        }
        await click('Limpar')
        assert.equal(await page.locator('form output').textContent(),'')
      })
    }
    if(errors.length){console.error([...new Set(errors)].slice(0,8));process.exitCode=1}
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
