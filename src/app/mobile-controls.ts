// Respond to taps immediately, then let each mounted React control take over.
export const mobileControls = String.raw`
  const all = (parent, selector) => Array.from(parent.querySelectorAll(selector))
  const action = (label, callback) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'lab-btn'
    b.textContent = label
    b.onclick = callback
    return b
  }
  function copyButton(label, text) {
    const button = action(label, async () => {
      try {
        await navigator.clipboard.writeText(text)
        button.textContent = 'Copiado!'
      } catch {
        const field = document.createElement('textarea')
        field.readOnly = true
        field.value = text
        button.after(field)
        field.focus()
        field.select()
        let copied = false
        try { copied = document.execCommand('copy') } catch {}
        if (copied) field.remove()
        button.textContent = copied ? 'Copiado!' : 'Selecione o texto abaixo'
      }
    })
    return button
  }
  function addActions(form, results, draw) {
    const row = document.createElement('div')
    row.dataset.liteActions = ''
    row.className = 'lab-row'
    form.querySelector('[data-early-output]').append(row)
    row.append(copyButton('Copiar resultado', results.join('\n\n')), copyButton('Copiar link', location.origin+location.pathname))
    if (!/^(criador-de-carrosseis|bio-para-instagram|ganchos-para-reels)$/.test(form.dataset.tool)) return
    const image = document.createElement('img')
    image.style.cssText = 'width:100%;height:auto;border-radius:12px'
    const canvas = document.createElement('canvas')
    const link = document.createElement('a')
    link.className = 'lab-btn primary'
    let slide = 0, story = false
    const prev = action('Anterior', () => { slide--; render() })
    const next = action('Próxima', () => { slide++; render() })
    const toggle = action('', () => { story = !story; render() })
    const color = document.createElement('select')
    color.setAttribute('aria-label','Cor da imagem')
    for (const name of ['Violeta','Limão','Grafite']) color.add(new Option(name,name))
    color.onchange = render
    function render() {
      row.dataset.slide = String(slide)
      row.dataset.story = String(story)
      row.dataset.color = color.value
      canvas.width = 1080
      canvas.height = story ? 1920 : 1350
      draw(canvas.getContext('2d'),results,slide,story,color.value)
      image.src = link.href = canvas.toDataURL('image/png')
      image.alt = results[slide]
      link.download = 'vydo-' + (story ? 'story' : 'slide') + '-' + (slide+1) + '.png'
      link.textContent = 'Baixar PNG ' + (slide+1)
      toggle.textContent = story ? 'Usar formato de feed' : 'Usar formato de Stories'
      prev.disabled = !slide
      next.disabled = slide === results.length-1
    }
    row.append(color,toggle,image,prev,next,link)
    render()
  }
  const clean = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()
  let stars = []
  try {
    const saved = JSON.parse(localStorage.getItem('vydo-stars'))
    if (Array.isArray(saved)) stars = saved
  } catch {}
  function pressed(button, value) { button.setAttribute('aria-pressed',String(value)) }
  function mark(card) {
    const btn = card.querySelector('.lab-art button')
    if (!btn) return
    const saved = stars.includes(card.dataset.project)
    pressed(btn,saved)
    btn.title = saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'
  }
  function filter(section) {
    if (!section || section.dataset.active) return
    const query = clean(section.querySelector('input').value)
    const sort = section.querySelector('select').value
    const active = section.dataset.filter || 'Todos'
    const cards = all(section,'[data-project]')
    const list = !!query || sort !== 'featured' || active !== 'Todos'
    section.classList.toggle('lite-list',list)
    if (sort === 'az') cards.sort((a,b)=>a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent,'pt-BR'))
    if (sort === 'latest') cards.sort((a,b)=>(b.dataset.date||'').localeCompare(a.dataset.date||''))
    let count = 0
    cards.forEach((card,index)=>{
      const show = (active === 'Todos' || active === card.dataset.category || (active === 'Favoritos' && stars.includes(card.dataset.project))) &&
        clean(all(card,'h3,p,li,.project-tags,.project-category').map(el=>el.textContent).join(' ')).includes(query)
      if (show) { delete card.dataset.liteHidden; count++ }
      else card.dataset.liteHidden = ''
      card.style.order = list ? String(index) : ''
      mark(card)
    })
    all(section,'.lab-filters button').forEach(btn=>pressed(btn,btn.textContent.trim()===active))
    section.querySelector('.lab-filters output').textContent = count + (count === 1 ? ' projeto' : ' projetos')
    section.querySelector('[data-empty]')?.remove()
    if (!count) {
      const empty = document.createElement('p')
      empty.dataset.empty = ''
      empty.textContent = active === 'Favoritos' && !stars.length ? 'Ainda não há favoritos. ' : 'Nenhum projeto encontrado. '
      empty.append(action('Ver todos',()=>{
        section.querySelector('input').value = ''
        section.dataset.filter = 'Todos'
        filter(section)
      }))
      section.querySelector('[data-early-empty]').append(empty)
    }
  }
  function menu(button,open) {
    button.setAttribute('aria-expanded',String(open))
    button.textContent = open ? 'Fechar' : 'Menu'
    document.getElementById(button.getAttribute('aria-controls')).classList.toggle('expanded',open)
  }
  document.addEventListener('keydown',e=>{
    const button = document.querySelector('.lab-menu:not([data-active])[aria-expanded=true]')
    if (button && e.key==='Escape') menu(button,false)
  })
  document.addEventListener('click',e=>{
    const target = e.target
    const opener = document.querySelector('.lab-menu:not([data-active])')
    if (opener && (opener.contains(target) || target.closest('.lab-head nav a'))) {
      menu(opener,opener.contains(target)&&opener.getAttribute('aria-expanded')!=='true')
    }
    const bot = target.closest('.lab-orbit:not([data-active])')
    if (bot) {
      const joke = bot.getAttribute('aria-pressed')!=='true'
      pressed(bot,joke)
      bot.querySelector('span').textContent = joke ? 'Aqui eu dou de graça — Lá ele!' : 'Me cutuca!'
    }
    const preview = target.closest('[data-preview]:not([data-active])')
    if (preview) {
      const dialog = document.createElement('dialog')
      const frame = document.createElement('iframe')
      frame.title = 'Prévia do painel'
      frame.src = preview.dataset.preview
      frame.style.cssText='width:86vw;height:75vh;border:none;display:block'
      dialog.append(action('Fechar prévia',()=>dialog.close()),frame)
      dialog.onclose=()=>dialog.remove()
      document.body.append(dialog)
      dialog.showModal()
    }
    const section = target.closest('section:not([data-active])')
    if (!section || !section.querySelector('.lab-filters')) return
    const chip = target.closest('.lab-filters button')
    if (chip) { section.dataset.filter = chip.textContent.trim(); filter(section) }
    const card = target.closest('[data-project]')
    if (!card) return
    if (target.closest('.lab-art button')) {
      const id = card.dataset.project
      stars = stars.includes(id) ? stars.filter(v=>v!==id) : stars.concat(id)
      section.dataset.stars = JSON.stringify(stars)
      try { localStorage.setItem('vydo-stars',JSON.stringify(stars)) } catch {}
      filter(section)
    }
    if (target.closest('.project-share')) {
      const dlg = card.querySelector('dialog')
      const url = card.querySelector('h3 a').href
      if (!dlg.querySelector('[data-lite-share]')) {
        const copy = copyButton('Copiar link',url)
        copy.dataset.liteShare = ''
        dlg.querySelector('[data-early-share]').append(copy)
      }
      dlg.showModal()
    }
  })
  document.addEventListener('change',e=>{
    if (e.target.matches('.lab-controls select')) filter(e.target.closest('section'))
  })
  document.addEventListener('input',e=>{
    if (e.target.matches('.lab-search input')) filter(e.target.closest('section'))
    const idea = e.target.closest('form[data-idea]:not([data-active])')
    if (idea) {
      idea.querySelector('button').disabled = !e.target.value.trim()
      idea.querySelector('.idea-count').textContent = e.target.value.length+' / 600'
    }
  })
  document.addEventListener('submit',e=>{
    const form = e.target
    if (!form.matches('form[data-idea]:not([data-active])')) return
    e.preventDefault()
    const text = form.querySelector('textarea').value.trim()
    if (text) location.href = form.dataset.idea + '?text=' + encodeURIComponent('Oi, Marcelo! Minha ideia para o Lab é '+text)
  })
  document.addEventListener('DOMContentLoaded',()=>{
    all(document,'section:not([data-active]) [data-project]').forEach(mark)
  },{once:true})
`
