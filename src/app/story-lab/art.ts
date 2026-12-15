import { covers, firstCover, drawCover } from './influencer'
import {lettering,paint} from './lettering'
import {editions,options,illustrate} from './editions'

export const collections = {
  Manhã:["Acordei|cedinho","Antes de tudo|cafezinho","Hoje tem|sol","Flores pra|você","Primeira|página","Respira|fundo","Cheirinho de|café","Mais cinco|minutinhos"],
  Moda:["Look do|dia","Meu|achadinho","Corre pro|direct","Detalhes|que amo","Dia de|compras","Chegou por|aqui","Pronta pra|sair","Apaixonada|nesse look"],
  Estudos:["Aula|prática","Foco|total","Hora de|revisar","Correio|da semana","Só mais|um capítulo","Da teoria|à prática","Meta|batida","Playlist de|estudos"],
  Cozinha:["Mesa|posta","Pão|quentinho","Um brinde|à vida","Almoço de|domingo","Comida|de verdade","Caderno de|receitas","Sobremesa|primeiro","Hoje é dia de|delivery"],
  Semana:["Segunda|de planos","Terça|produtiva","Quarta|sem pressa","Quinta|a dois","Sextou|por aqui","Sábado|livre","Domingo|com música","Como foi|sua semana?"],
  Praia:["Trilha|de hoje","Modo|férias","Meu cantinho|no mundo","Cartão|postal","Sal na|pele","Sem|roteiro","Verão|sem fim","Norte|meu"],
  Treino:["Treino|pago","Minha|meta","Mais uma|série","Em boa|companhia","Vitória|de hoje","Desafio|aceito","No ritmo|da música","Bora|treinar?"],
  Casa:["Luz da|manhã","Café em|casa","Meu|sossego","Jardim|da casa","Lar|doce lar","Minhas|plantinhas","Café da|tarde","Boa noite|mundo"],
  Amor:["Nosso|dia","Pra sempre|nós","Te vejo|às oito","Eu disse|sim","Feliz|aniversário","Um convite|especial","Nossa|música","Saudade|de você"],
  Trabalho:["No|estúdio","Gravando|agora","De olho nos|detalhes","Caixa de|entrada","Home|office","Passo a|passo","Projeto|entregue","Fone e|foco"],
  Cafeteria:["Vamos de|brunch?","Bolo|fresquinho","Um gole|de alegria","Feito na|hora","Mesa para|dois","Especial|da casa","Um doce|pra você","A caminho|de casa"],
  Passeio:["Vista|incrível","Janela ou|corredor?","Check-in|feito","Álbum de|viagem","Sol se|pondo","Na|estrada","Dia de|praia","Destino|surpresa"],
  Rotina: ['Bom|dia!', 'Pausa pro|café', 'Hoje eu|vou devagar', 'Sol na|janela', 'Minha|rotina', 'Um dia|de cada vez', 'Café|passado', 'Boa noite'],
  Vendas: ['Chegou|novidade', 'Últimas|unidades', 'Peça pelo|direct', 'Feito|à mão', 'Loja|aberta', 'Frete|grátis', 'Oferta|do dia', 'Eu quero'],
  Bastidores: ['Por trás|das câmeras', 'Em|produção', 'Vem ver|de perto', 'Em primeira|mão', 'Na minha|mesa', 'Antes|e depois', 'Sem|filtro', 'Som ligado'],
  Comida: ['Hora do|brunch', 'Saindo do|forno', 'Bora|provar?', 'Receita|da casa', 'Bom|apetite', 'Menu|de hoje', 'Doce|pausa', 'Pede aqui'],
  Agenda: ['Save the|date', 'Agenda|aberta', 'Reserve|agora', 'Encontro|marcado', 'É|hoje!', 'Vagas|abertas', 'Ao|vivo', 'Me chama'],
  Viagem: ['Pé na|estrada', 'Partiu|viajar', 'Meu lugar|favorito', 'Memórias|daqui', 'Fim de|tarde', 'Próxima|parada', 'Dias de|sol', 'Onde fica?'],
}
export const designs = ['Nascer do sol','Recorte','Seta à mão','Selo floral','Órbita','Ingresso','Editorial','Botão',...lettering,...options,...Object.entries(collections).flatMap(([group,names])=>names.map(name=>group+' · '+name.replace('|',' ')))]
export const colors = ['#fff9ef','#231c35','#ffadca','#d4fc45','#625bff','#ff6946']
designs.push(...covers.map(s=>s.group+' · '+s.name.replaceAll('|',' ')))
const gallery = Object.entries(collections).flatMap(([group,names],g)=>
  names.map((name,i)=>{
    const photo=114+g*8+i
    return {group,name,id:group+i,design:56+96+g*8+i,photo,y:22+(g*3+i*5)%9,color:'#ffffff'}
  }))
const picks=['Rotina0','Manhã1','Praia4','Treino0','Moda0','Casa3','Viagem0','Cozinha6','Estudos4','Amor3','Trabalho0','Semana4']
const originals=[...editions,...picks.map(id=>gallery.find(s=>s.id===id)!),...gallery.filter(s=>!picks.includes(s.id))]
// Mix both styles without changing existing favorites or photo indices.
const topicOrder=[10,0,12,3,11,18,13,2,14,17,15,1,16,4,19,6,8,9,7,5]
const showcase=Array.from({length:10},(_,slot)=>topicOrder.map(topic=>covers[topic*10+slot])).flat()
export const stickers=originals.flatMap((s,i)=>i<showcase.length?[s,showcase[i]]:[s])
export const photos = ['1495474472287-4d71bcdd2085','1554118811-1e0d58224f24','1534528741775-53994a69daeb','1509440159596-0249088772ff','1600210492486-724fe5c67fb0','1513364776144-60967b0f800f'].map(id=>'/criador-de-sites/fotos/modelos/photo-'+id+'.webp')

photos.push(...["1500530855697-b586d89ba3ee","1470770841072-f978cf4d019e","1473116763249-2faaef81ccda","1490645935967-10de6ba17061","1511920170033-f8396924c348","1507525428034-b723cf961d3e","1517836357463-d25dfeac3438","1470252649378-9c29740c9fa8","1481627834876-b7833e8f5570","1483985988355-763728e1935b","1487412720507-e7ab37603c6f","1497215728101-856f4ea42174"].map(id=>'/story-'+id+'.jpg'))

photos.push(...Array.from({length:12},(_,i)=>'/diario-'+i+'.webp'))
photos.push(...Array.from({length:228},(_,i)=>'/story-lab/'+(i+30)+'.webp'))
photos.push(...covers.map((_,i)=>'/story-lab/influencer/'+i+'.webp'))
export const thumbnail=(src:string)=>src.startsWith('/story-lab/')?src.replace('.webp','-sm.webp'):src
export function draw(c:CanvasRenderingContext2D, name:string, style:number, ink:string){
  if(style>=firstCover)return drawCover(c,style-firstCover,name,ink)
  const [r,g,b]=ink.slice(1).match(/../g)!.map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  const paper=.2126*r+.7152*g+.0722*b>.25?'#1c152b':'#ffffff'
  const lines=name.split('|').map(x=>x.trim()).filter(Boolean)
  c.save()
  c.translate(500,350)
  c.fillStyle=c.strokeStyle=ink
  c.lineJoin=c.lineCap='round'
  c.textAlign='center'
  c.textBaseline='middle'
  function path(d:string,w=0){
    const p=new Path2D(d)
    if(w){c.lineWidth=w;c.stroke(p)}else c.fill(p)
  }
  function star(x:number,y:number,size:number){
    c.save()
    c.translate(x,y)
    c.scale(size/50,size/50)
    path('M0 -50 Q4 -4 42 0 Q4 4 0 50 Q-4 4 -42 0 Q-4 -4 0 -50')
    c.restore()
  }
  function line(text:string,y:number,size:number,width:number,font='900 SIZEpx Tight, sans-serif'){
    c.font=font.replace('SIZE',String(size))
    c.font=font.replace('SIZE',String(Math.min(size,size*width/(c.measureText(text).width||1))))
    c.fillText(text,0,y,width)
  }
  const serif='italic SIZEpx Editorial, Georgia, serif'
  function stack(width:number,size:number,font?:string,offset=0){
    lines.forEach((s,i)=>line(s,offset+(i-(lines.length-1)/2)*size*.91,size,width,font))
  }
  if(style>=56){
    illustrate(c,style-56,name,ink)
  }else if(style>=8){
    paint(c,style-8,lines,ink)
  }else if(style===0){
    c.translate(0,25)
    c.rotate(-.08)
    path('M-120 -184 A120 120 0 0 1 120 -184 Z')
    for(let i=0;i<11;i++){
      c.save();c.translate(0,-184);c.rotate(-i*Math.PI/10)
      path('M136 0 L'+(i%2?155:178)+' 0',10);c.restore()
    }
    stack(735,202,serif,45)
    path('M-237 269 Q-56 228 235 257 Q-65 261 -142 297 Q-65 271 63 278',8)
  }else if(style===1){
    c.rotate(-.09)
    lines.forEach((s,i)=>{
      const y=(i-(lines.length-1)/2)*185
      c.fillStyle=ink
      c.font='900 172px Tight, sans-serif'
      const w=Math.min(838,c.measureText(s).width+102)
      c.beginPath();c.roundRect(-w/2,y-113,w,226,65);c.fill()
      c.fillStyle=paper;line(s,y,172,w-80)
    })
  }else if(style===2){
    stack(745,146,undefined,-98)
    path('M-315 92 C-300 288 66 309 45 138 C26 22 -229 246 336 207 M248 135 L351 207 L254 290',19)
  }else if(style===3){
    c.rotate(.11)
    c.beginPath()
    for(let i=0;i<720;i++){
      const t=i*Math.PI/360, radius=1+.054*Math.cos(16*t)
      c.lineTo(422*radius*Math.cos(t),302*radius*Math.sin(t))
    }
    c.fill();c.fillStyle=paper
    star(0,-202,40);star(0,202,40);stack(682,145,serif)
  }else if(style===4){
    c.rotate(-.13)
    c.beginPath();c.ellipse(0,0,442,234,0,0,2*Math.PI);c.lineWidth=9;c.stroke()
    star(330,-155,98);star(-325,157,68);star(424,-237,31)
    stack(680,157,serif)
  }else if(style===5){
    c.rotate(-.06)
    path('M-430 -189 H430 V-48 A48 48 0 0 0 430 48 V189 H-430 V48 A48 48 0 0 0 -430 -48Z')
    c.fillStyle=c.strokeStyle=paper;c.setLineDash([14,13])
    path('M-335 -175V175 M335 -175V175',5)
    stack(606,132)
  }else if(style===6){
    if(lines.length===2) line(lines[0].toLocaleUpperCase('pt-BR'),-121,76,680)
    line(lines.at(-1)||'',43,252,814,serif)
    star(-350,-147,45);star(350,-147,45)
    path('M-356 198 Q-20 151 341 197 Q-14 176 -356 205')
  }else{
    c.beginPath();c.roundRect(-449,-123,898,246,123);c.fill()
    c.fillStyle=c.strokeStyle=paper;c.translate(-91,0)
    line(lines.join(' '),0,105,573)
    path('M351 43L436 -42H352 M436 -42V42',15)
  }
  c.restore()
}
