// The album and the phrase together select an illustration and lettering treatment.
const motifs = [
 'xícara com vapor','margarida','gota de sérum','halter','coco verde','bolinho','tesoura','cursor','pinheiro','bandeirinhas','bolo com vela','tulipa',
 'sol raiado','cabide','livro aberto','chapéu de chef','folha de calendário','ondas','raio','casinha','corações entrelaçados','lápis','croissant','pin de mapa','relógio','sacola','câmera','talheres','bilhete','avião de papel'
]
const extras=[
'M-75 20A75 75 0 0 1 75 20M-108 20H108M-70 51H56M-31 80H34M-94 -61L-71 -43M-48 -100L-36 -76M0 -118V-82M46 -103L37 -78M95 -70L73 -46',
'M-32 -61C-41 -119 59 -112 25 -61L1 -35V-17L112 48Q124 65 101 67H-101Q-126 62 -108 45L1 -17',
'M0 70Q-32 33 -102 49V-82Q-31 -89 0 -57Q43 -91 104 -82V48Q38 32 0 70V-57M-80 -49L-31 -39M32 -36L75 -49M-81 -14L-43 -6',
'M-61 40V3C-141 -7 -90 -96 -54 -60C-49 -118 35 -132 52 -63C115 -95 136 -3 63 3V73H-61ZM-61 39H63M-20 17L-32 -23M23 18L30 -23',
'M-88 -68H88V82H-88ZM-88 -24H88M-48 -93V-51M44 -93V-51M-44 21L-11 52L41 0',
'M-110 0Q-79 -43 -46 -5T23 -5T98 -8M-110 53Q-79 12 -46 48T23 48T98 48M-36 -50A36 36 0 0 1 36 -50',
'M20 -110L-86 13H-18L-44 108L86 -24H19Z',
'M-105 -4L0 -93L105 -4M-76 -25V80H77V-25M-25 80V8H24V80M51 -54V-85H73V-31',
'M-25 55C-165 -58 -64 -116 -25 -57C28 -129 100 -39 -25 55ZM44 92C-70 2 12 -52 44 -6C91 -63 156 10 44 92Z',
'M-88 85L-69 18L40 -92L92 -44L-18 64ZM-69 18L-18 64M20 -69L66 -22M-41 21L38 -56',
'M-106 67Q-116 -47 -49 -51Q-37 -91 29 -75Q59 -74 60 -46Q111 -26 107 74Q28 -5 -10 12Q-67 22 -106 67ZM-50 -51L-28 12M60 -46L27 11',
'M0 103C-228 -160 229 -160 0 103ZM0 -65a36 36 0 1 0 1 0',
'M0 -92a92 92 0 1 0 1 0M0 -62V0L50 23M-60 0h-7M0 61v8',
'M-76 -37H76L92 84H-93ZM-38 -14C-49 -131 46 -125 41 -14',
'M-103 -50H-46L-30 -81H30L51 -50H103V75H-103ZM0 -33a46 46 0 1 0 1 0M70 -25h9',
'M-64 -96V-34Q-64 -3 -36 -3T-9 -34V-96M-36 -96V94M50 94V-96Q-2 -4 50 4',
'M-106 -51L78 -84L105 49L-79 84ZM-43 -60L-21 71M-4 -12L57 -23M1 19L39 12',
'M-109 -11L107 -89L38 95L-19 35L-53 75L-51 10ZM-51 10L107 -89L-19 35'
]
const compositions=[
 'caligrafia ascendente e pincel de tinta seca','letra de diário solta com seta pontilhada','título translúcido com assinatura sobreposta','dois recortes contrastantes em ângulos opostos',
 'serifa de revista e órbita a lápis','etiqueta costurada sob uma assinatura','pauta inclinada com rabisco de coração','condensada com assinatura diagonal',
 'chamada em arco sobre palavra redonda em relevo','iniciais soltas e faixa ondulada','legenda em uma fita dobrada','caligrafia em medalhão oval aberto',
 'pôster com sombra deslocada e rodapé de caneta','moldura postal com carimbo','título sublinhado por um laço e rodapé espaçado','dupla de letras em escada com grifos laterais'
]
const palette=['#ffcb78','#ff89bb','#ffceb2','#aee6ff','#d7ff68','#ffa6a0','#ffda98','#ffa2cc','#f98d89','#ffda64','#dbbcff','#ffafc9']
const sets=['caveat','satisfy','pacifico','sacramento']
const accentSet=['#ffb5a9','#a7e3ff','#ffe087','#ff96c4','#c4ffba','#f7caaa','#cab5ff','#ffb975']
const nailColors=['#ff89bb','#a7ceff','#ffcfb3','#ff86c0','#d2b8ff','#ff938b','#89ecc6','#d5b7ff']
const nailArt=[
 '',
 'M-16 94Q-78 95 -66 -27Q-65 -91 -7 -94Q59 -100 63 -37L60 71Q45 93 -16 94ZM-64 -44Q-10 -2 63 -50M89 -90V-22M61 -56H117',
 'M-60 84L-101 -54L-53 -69L-19 32L-15 -93L34 -91L27 26L70 -60L115 -38L39 92ZM-87 -20L-43 -34M-15 -51H29M53 -23L92 -3M-16 57a11 11 0 1 0 1 0',
 'M0 88C-175 -52 -47 -129 0 -46C62 -146 165 -30 0 88ZM-65 -21Q-68 -52 -47 -53',
 'M-70 -46H72V86H-70ZM-34 -46V-103H35V-46M-45 -14V38M107 -61V-5M81 -34H133',
 'M-3 6C-144 -114 -121 53 -19 14C-76 87 -76 100 -76 100M2 4C139 -126 124 62 14 12L87 98M-12 0Q0 -26 15 4Q10 26 -11 11Z',
 'M-4 101Q22 27 0 -95Q-100 -54 -13 9Q61 -86 89 -30Q85 20 -4 31Q-76 -27 -96 10Q-58 65 -5 56Q58 21 77 58Q44 95 -4 83',
 extras[4]
]
const nailNotes=['margaridas de cinco pétalas','francesinha com brilho','leque de amostras','coração em tinta rosa','vidro de esmalte','laço de fita','ramo de folhas','calendário de horários']
// Art direction by phrase, using the motif index above. First motif is the album cover.
const illustrations=[
 [0,18,24,12,1,17,3,22],
 [1,1,1,1,1,1,1,1],
 [2,19,20,11,25,1,24,17],
 [3,18,12,20,24,3,17,29],
 [4,2,12,1,17,20,4,29],
 [5,10,25,19,27,16,1,22],
 [6,12,17,1,6,20,13,24],
 [7,21,16,26,23,28,18,29],
 [8,12,19,25,20,27,8,1],
 [9,12,16,5,9,20,18,1],
 [10,9,12,28,20,1,5,25],
 [11,1,19,20,11,12,25,28],
 [12,0,12,11,14,17,0,24],
 [13,25,7,1,25,28,13,20],
 [14,18,21,28,14,7,12,24],
 [15,22,20,27,11,14,5,25],
 [16,21,0,20,18,12,17,28],
 [17,4,23,28,12,29,1,23],
 [18,24,3,20,12,18,17,3],
 [19,0,20,11,19,1,22,24],
 [20,1,24,11,10,28,17,29],
 [21,26,6,28,19,14,18,7],
 [22,5,0,15,20,27,10,19],
 [23,29,25,26,12,23,4,28],
 [24,0,17,12,16,1,0,19],
 [25,24,7,1,19,29,28,20],
 [26,15,21,25,7,19,12,18],
 [27,15,22,14,20,28,5,7],
 [28,16,24,20,18,21,26,7],
 [29,23,20,26,12,23,4,17]
]
export function signature(index:number){
 const album=Math.floor(index/8), piece=index%8
 const layout=(album+piece*5)%16
 const accent=album===1?nailColors[piece]:piece===0?palette[album%12]:accentSet[(album*3+piece)%8]
 const hand=sets[(album+piece*3)%4]
 const detail=album===1?nailNotes[piece]:motifs[illustrations[album][piece]]
 return {album,piece,layout,accent,hand,description:compositions[layout]+', ilustração em traço livre de '+detail+', fonte '+hand+' e detalhes '+accent}
}
export function compose(c:CanvasRenderingContext2D,index:number,name:string,ink:string,icons:string[]){
 const {album,piece,layout,accent,hand}=signature(index)
 const [a,b='']=name.includes('|')?name.split('|'):name.replace(' ','|').split('|')
 const serif=['playfair-display','Tight','bebas-neue'][(album+piece)%3]
 const dark='#392133',ivory='#fff9e9'
 const tilt=[-.052,.035,-.09,.062,-.028,.078,-.068,.014][piece]
 function path(d:string,col=ink,w=7){
   const p=new Path2D(d)
   if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
   else{c.fillStyle=col;c.fill(p)}
 }
 function label(s:string,x:number,y:number,font:string,max:number,width:number,col=ink,angle=0,edge=0){
   if(!s)return
   c.save();c.translate(x,y);c.rotate(angle)
   const face=(px:number)=>(font==='Tight'?'900 ':'')+px+'px '+font
   c.font=face(max)
   const m=c.measureText(s)
   c.font=face(Math.min(max,max*width/Math.max(1,m.width,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),max*168/Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)))
   const size=c.measureText(s)
   const base=(size.actualBoundingBoxAscent-size.actualBoundingBoxDescent)/2
   if(edge){c.strokeStyle=col;c.lineWidth=edge;c.strokeText(s,0,base)}
   c.fillStyle=col;c.fillText(s,0,base);c.restore()
 }
 function brush(y:number,col:string,angle:number,w=1){
   c.save();c.translate(0,y);c.rotate(angle);c.scale(w,1)
   path('M-413 -68L391 -81L379 -68L415 -69L396 -36L421 -29L401 -14L419 0L398 22L410 38L387 50L406 67L-391 80L-380 66L-423 65L-404 41L-414 25L-393 6L-413 -5L-389 -20L-421 -26L-393 -45Z',col,0)
   path('M-375 -80L-28 -84M136 79L389 76M-420 48L-390 29',col,4);c.restore()
 }
 const heart='M0 42C-91 -15 -34 -73 0 -21C55 -82 87 -17 0 42Z'
 const glint='M0 -47Q3 -4 38 0Q3 4 0 47Q-4 4 -38 0Q-4 -4 0 -47Z'
 function mark(d:string,x:number,y:number,k:number,col:string,r=0,w=8){
   c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);path(d,col,w);c.restore()
 }
 c.save()
 c.scale(.94,.94)
 const side=piece%2?-1:1
 const illustration=illustrations[album][piece]
 const motif=album===1&&piece?nailArt[piece]:icons[illustration]??extras[illustration-12]
 const mx=[0,351,-335,0,315,-310,339,0][piece]
 mark(motif,mx,-239,.76,accent,tilt*2,10)
 if(piece===2||piece===5){
   mark('M-72 6L-87 -27M-12 -6L-2 -66M41 8L97 -21',340,-205,.74,ink,.2)
 }else if(piece===3||piece===7){
   mark('M-97 -3Q-72 -41 -47 -3T3 -3T53 -3T103 -3',-26,254,.87,accent,-.09)
 }else{
   mark(piece%3?glint:heart,side*380,248,.6,accent,tilt*3)
   mark(piece%2?heart:glint,mx>0?-398:398,-182,.61,ink,-.2)
 }
 c.rotate(tilt)
 switch(layout){
 case 0:
   label(a,-19,-56,hand,157,760,ink,-.04)
   brush(126,accent,.03)
   label(b,0,126,'Tight',139,723,dark,.02,5)
   path('M-235 -180l-47 -32M215 -181l60 -39',ink,10)
   break
 case 1:
   label(a,-96,-88,hand,166,623,ink,-.105)
   label(b,-32,74,'caveat',167,785,accent,-.086)
   path('M-286 221Q-99 165 182 164L37 202',accent,9)
   c.setLineDash([13,17]);path('M341 -60Q499 117 301 265');c.setLineDash([])
   path('M299 220L294 275L349 266')
   break
 case 2:
   c.globalAlpha=.58;label(a,0,-37,'Tight',224,888,ink,0,5);c.globalAlpha=1
   label(b,0,96,'satisfy',164,743,ink,-.055)
   path('M-249 220Q28 181 274 211',accent)
   break
 case 3:
   brush(-58,accent,-.105,.95);label(a.toUpperCase(),0,-59,'bebas-neue',148,670,dark,-.105)
   brush(116,ivory,.065,.83);label(b,0,115,hand,133,560,dark,.065)
   break
 case 4:
   label(a,0,-65,'playfair-display',157,780)
   path('M-395 150C-416 4 387 -20 394 103C409 228 -386 300 -395 150Q-373 73 -182 58',accent)
   label(b,0,127,'sacramento',151,670,ink,-.04)
   break
 case 5:
   label(a,35,-64,hand,146,703)
   brush(129,accent,0)
   c.setLineDash([19,12]);path('M-381 69H382V190H-381Z',dark,4);c.setLineDash([])
   label(b.toUpperCase(),0,129,serif,111,709,dark)
   break
 case 6:
   path('M-370 18H342M-343 202H363',accent,5)
   label(a,-50,-63,'caveat',153,650);label(b,29,116,hand,129,663)
   mark(heart,322,-75,.79,accent,.21)
   break
 case 7:
   label(a.toUpperCase(),0,-42,'bebas-neue',232,813)
   label(b,0,114,'pacifico',123,735,accent,-.13)
   break
 case 8:{
   const chars=Array.from(a),step=Math.min(.145,1.29/Math.max(chars.length,1))
   c.save();c.translate(0,420)
   chars.forEach((ch,j)=>{c.save();c.rotate((j-(chars.length-1)/2)*step);label(ch,0,-547,'Tight',77,step*520);c.restore()})
   c.restore()
   label(b,6,86,'Tight',208,769,accent,0,11)
   label(b,0,69,'Tight',208,769,ink,0,11)
   path('M-231 221q200 -37 450 -9',accent,12);break
 }
 case 9:
   label(a,-27,-69,'satisfy',153,705)
   path('M-411 65Q-232 12 0 49T410 44L400 191Q226 227 6 196T-409 216Z',accent,0)
   label(b,0,125,'caveat',134,706,dark)
   break
 case 10:
   label(a,0,-66,serif,167,757)
   path('M-323 94L-478 71L-435 157L-460 230L-301 189M323 94L478 71L435 157L460 230L301 189',accent,0)
   path('M-337 51H337V195H-337Z',ivory,0)
   label(b,0,123,'satisfy',123,609,dark)
   break
 case 11:
   path('M-189 -184C-639 -93 -411 290 124 245M218 232C563 165 455 -92 217 -157',accent)
   label(a,-28,-55,'sacramento',165,664,ink,-.09);label(b,19,103,'playfair-display',137,624)
   break
 case 12:
   label(a.toUpperCase(),10,-42,'Tight',187,783,accent)
   label(a.toUpperCase(),0,-55,'Tight',187,783)
   label(b,71,119,'caveat',156,656,ink,-.08)
   path('M-414 69L-331 130L-308 81L-271 150',accent,10);break
 case 13:
   c.setLineDash([12,15]);path('M-410 -142H-182M181 -142H409V211H-412V-142',accent);c.setLineDash([])
   label(a,0,-43,'playfair-display',132,705);label(b,0,108,hand,130,726,accent)
   break
 case 14:
   label(a,0,-57,hand,178,754)
   path('M-371 74Q-251 8 -38 54C200 111 71 -12 -27 54Q-134 132 343 31',accent)
   label(b.toUpperCase(),0,157,'bebas-neue',110,660);break
 case 15:
   label(a,-94,-69,serif,162,661)
   label(b,90,109,hand,164,672,accent)
   path('M283 -64l87 -21M279 -26l60 12M-293 112l-84 32M-304 81l-63 -4',accent,10)
 }
 c.restore()
}
