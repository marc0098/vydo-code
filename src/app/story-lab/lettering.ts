export const lettering = ['Sol de manhã','Café com amor','No meu ritmo','Janela florida','Diário','Ramo de oliveira','Filtro de café','Luar','Margarida','Etiqueta','Bilhete','Laço','Sacola','Avião de papel','Pincel','Corações','Câmera','Gravando','Lupa','Envelope','Caderno','Sequência','Brilhos','Disco','Talheres','Fornada','Taça','Panela','Prato','Menu escrito','Cerejas','Entrega','Calendário','Grifo','Relógio','Aliança','Confete','Convite','Microfone','Mensagem','Montanhas','Embarque','Localização','Postal','Maré','Trajeto','Guarda-sol','Bússola']
const marks = [
'M-69 32A69 69 0 0 1 69 32M-110 33H110M-61 55H46M-20 76H15M0 -62V-104M-60 -42L-84 -76M60 -42L84 -76M90 0L124 -11M-90 0L-124 -11',
'M-84 -21Q-83 72 0 69Q70 67 74 -21ZM75 -11C145 -56 120 52 61 37M-108 84Q0 98 100 79M-8 -40C-96 -97 -19 -123 -6 -82C15 -137 86 -96 -8 -40Z',
'M-119 36C-85 -60 -43 83 0 -12S79 -97 89 -47S12 55 -6 33S116 13 124 48',
'M0 96Q-31 -12 32 -51M-8 50Q-95 57 -93 -19Q-19 -11 -8 50M4 73Q98 60 95 -2Q37 3 4 73M27 -34Q-29 -68 -5 -106L29 -80L56 -114L67 -66L107 -74Q93 -6 27 -34',
'M-112 53Q-115 -66 -98 -65Q-32 -72 0 -33Q56 -85 111 -62L108 57Q52 43 0 82Q-53 46 -112 53ZM0 -33V82M-85 -31L-30 -15M-86 -1L-32 16M40 -7L84 -30',
'M-106 89Q-9 38 87 -87M5 3Q-69 -20 -43 -87Q10 -54 5 3M-48 53Q-105 23 -95 -27Q-47 -21 -48 53M-41 51Q9 107 67 52Q8 19 -41 51M36 -26Q112 5 124 -50Q66 -66 36 -26',
'M-91 -85H91L33 -12H-32ZM-84 4H84M-47 6L-72 86H73L42 6M-51 52Q-23 30 58 54M0 -64V-34',
'M35 -100C-116 -79 -85 125 68 79C-10 55 -28 -42 35 -100ZM73 -66V-3M43 -35H103M110 15V41M97 28H123',
'M-29 1C-126 -107 34 -139 13 -37C87 -152 157 17 43 3C167 68 -9 148 6 44C-67 171 -159 6 -29 1ZM-15 6a20 20 0 1 0 40 0a20 20 0 1 0 -40 0',
'M-121 8L-10 -87H87L110 4L-11 99ZM39 -42a14 14 0 1 0 28 0a14 14 0 1 0 -28 0M-52 14L-12 51M-19 -16L22 20',
'M-110 -68H110V65H-110ZM-110 -68L0 14L110 -68M-110 65L-29 -6M110 65L29 -6',
'M0 0C-160 -166 -151 35 -8 4C117 -155 169 29 1 1Q-21 78 -100 103M0 0Q23 80 103 91',
'M-83 -39L-95 88H95L83 -39ZM-42 -13C-42 -142 45 -142 42 -13M-20 26L0 49L41 4',
'M-119 -14L120 -87L64 86L-8 31L120 -87L-47 14ZM-47 14L-42 78L-8 31',
'M-124 40L98 -62L-98 56L121 -31M-54 65L99 6',
'M-7 95C-235 -20 -67 -157 -6 -47C77 -162 210 -28 -7 95ZM99 -75L124 -106M117 -46L147 -54',
'M-111 -49H-50L-33 -80H42L60 -49H111V80H-111ZM-52 13a52 52 0 1 0 104 0a52 52 0 1 0 -104 0M72 -16H84',
'M-111 -30V-74H-60M60 -74H111V-30M111 30V74H60M-60 74H-111V30M-36 0a36 36 0 1 0 72 0a36 36 0 1 0 -72 0',
'M-93 -24a69 69 0 1 0 138 0a69 69 0 1 0 -138 0M27 25L103 102M-60 -28Q-56 -53 -30 -60',
'M-112 -20L0 -97L112 -20V84H-112ZM-112 -20L0 44L112 -20M-112 84L-35 26M112 84L35 26',
'M-80 -91H80V91H-80ZM-101 -57H-59M-101 0H-59M-101 57H-59M-18 -35H50M-18 3H28',
'M-125 0H124M53 -60L124 0L53 60M-93 -34L-60 0L-93 34',
'M-23 -98Q-19 0 59 1Q-15 6 -23 105Q-29 6 -103 1Q-31 -4 -23 -98ZM67 -98V-36M37 -67H97M82 49V83M65 66H99',
'M-97 0a97 97 0 1 0 194 0a97 97 0 1 0 -194 0M-22 0a22 22 0 1 0 44 0a22 22 0 1 0 -44 0M-69 -7Q-62 -62 -10 -70M13 67Q60 58 70 4',
'M-82 -88V-16Q-82 16 -49 16Q-16 16 -16 -16V-88M-49 -88V91M75 91V-88Q16 -57 33 18H75',
'M-119 72H118M-99 47A99 87 0 0 1 99 47ZM-21 -43Q-30 -84 0 -84Q30 -84 21 -43',
'M-69 -94H69Q66 16 0 16Q-66 16 -69 -94ZM0 16V88M-50 88H50M-59 -47Q-22 -68 61 -47',
'M-93 -22H93V44Q87 92 0 85Q-92 90 -93 44ZM-119 -41H119M-32 -44Q-31 -97 32 -44M-93 5H-128M93 5H128',
'M-95 0a95 95 0 1 0 190 0a95 95 0 1 0 -190 0M-65 0a65 65 0 1 0 130 0a65 65 0 1 0 -130 0M-121 -55V70M121 -55V70',
'M-106 66L-37 50L105 -66L71 -97L-76 6ZM-76 6L-37 50M-117 90H102M40 -70L77 -39',
'M-96 50a43 43 0 1 0 86 0a43 43 0 1 0 -86 0M18 30a43 43 0 1 0 86 0a43 43 0 1 0 -86 0M-53 9Q23 -45 5 -97Q75 -50 64 -11M7 -88Q-63 -118 -97 -47Q-26 -41 7 -88',
'M-128 -50H32V48H-35M32 -14H85L126 27V48H107M-88 54a24 24 0 1 0 48 0a24 24 0 1 0 -48 0M54 54a24 24 0 1 0 48 0a24 24 0 1 0 -48 0M-139 -12H-64',
'M-94 -65H94V89H-94ZM-94 -19H94M-51 -91V-44M51 -91V-44M-34 31L-8 57L44 9',
'M-124 51Q-15 -38 109 -49Q-6 -6 -87 77Q77 -20 120 19',
'M-88 0a88 88 0 1 0 176 0a88 88 0 1 0 -176 0M0 -58V0L52 19',
'M-100 8a64 64 0 1 0 128 0a64 64 0 1 0 -128 0M-28 8a64 64 0 1 0 128 0a64 64 0 1 0 -128 0',
'M-91 89L-43 -48L52 39ZM-14 -53Q11 -107 38 -83T109 -97M39 -9L96 -42M76 23L112 29M-67 -69L-87 -102',
'M-86 -74H86V74H-86ZM-45 -33H45M-45 0H45M-45 33H5',
'M-37 0V-54A37 37 0 0 1 37 -54V0A37 37 0 0 1 -37 0ZM-71 -9A71 71 0 0 0 71 -9M0 62V95M-37 95H37',
'M-75 48C-217 -102 124 -127 111 -2Q108 81 -13 65L-98 102ZM-52 -3H-47M-3 -3H2M47 -3H52',
'M-139 68L-42 -75L57 68ZM23 21L73 -47L148 68H57M-81 -19L-43 -4L-21 -26L3 -11',
'M-131 8L-23 -25L56 -98L74 -93L39 -30L128 -47L144 -31L35 13L-5 95L-28 98L-21 28L-89 43Z',
'M0 102Q-128 -44 -42 -87Q1 -111 42 -87Q128 -44 0 102ZM-28 -33a28 28 0 1 0 56 0a28 28 0 1 0 -56 0',
'M-112 -78H112V78H-112ZM24 -46V50M55 -47H86V-14H55ZM-88 -22H-5M-88 15H-17',
'M-122 4Q-85 -35 -45 4T36 4T122 4M-122 47Q-85 8 -45 47T36 47T122 47M-60 -31A60 60 0 0 1 60 -31',
'M-126 76C-37 -112 100 105 9 53S1 -53 112 -63M58 -94L115 -64L81 -11',
'M-114 -18Q-30 -154 107 5ZM-42 -10Q-17 -127 37 -2M0 -8L-22 83M-95 86H90',
'M-90 0a90 90 0 1 0 180 0a90 90 0 1 0 -180 0M-47 53L-20 -17L47 -53L20 17ZM-20 -17L20 17',
]

export const faces=['satisfy','caveat','sacramento','pacifico','bebas-neue','playfair-display']
const fonts=['satisfy','caveat','sacramento','pacifico','bebas-neue','playfair-display','Tight','Editorial']
const pairs=['604','013','516','271','401','625','350','720','613','401','152','623','314','604','461','520','160','641','531','602','104','450','712','640','513','360','724','601','251','410','513','461','520','614','401','250','316','051','641','106','461','602','531','720','203','641','506','413']

export function paint(c:CanvasRenderingContext2D, index:number, lines:string[], ink:string){
  const [first,last]=lines.length>1?lines:['',lines[0]||'']
  const [a,b]=pairs[index].split('').map(Number)
  const accent=['#ffbdcb','#ffe6a2','#ff958d','#d5f7ce'][index%4]
  function text(s:string,font:number,size:number,y:number,max=840,angle=0,x=0){
    c.save()
    c.translate(x,y);c.rotate(angle)
    const family=fonts[font]
    const face=(font===7?'italic ':font===6?'900 ':'')+'SIZEpx '+family+', sans-serif'
    if(font===4||font===6)s=s.toUpperCase()
    c.font=face.replace('SIZE',String(size))
    c.font=face.replace('SIZE',String(Math.min(size,size*max/Math.max(1,c.measureText(s).width))))
    const m=c.measureText(s)
    c.fillText(s,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,max)
    c.restore()
  }
  function mark(x:number,y:number,k:number,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k)
    c.lineWidth=10;c.stroke(new Path2D(marks[index]));c.restore()
  }
  function pen(d:string,w=9){
    c.lineWidth=w;c.stroke(new Path2D(d))
  }
  function hearts(){
    c.fillStyle=accent
    c.fill(new Path2D('M284 -139C176 -224 281 -256 287 -199C335 -269 387 -206 284 -139'))
    c.fillStyle=ink
  }
  const y=first?95:5
  switch(index%12){
    case 0:
      mark(0,-212,.89)
      text(first,a,123,-51)
      text(last,b,224,120,810,-.08)
      c.strokeStyle=accent;pen('M-228 257Q14 213 237 235Q85 238 -65 274')
      break
    case 1:
      mark(237,-131,1.04,.13)
      text(first,a,142,-104,445,-.11,-131)
      text(last,b,254,100,781,-.08)
      break
    case 2:
      text(first,a,127,-113,640)
      text(last,b,201,y-29,824)
      mark(0,237,.96)
      hearts()
      break
    case 3:
      mark(-305,5,1.25,-.33)
      text(first,a,161,-86,505,-.08,83)
      text(last,b,189,y,567,0,100)
      pen('M-170 224Q126 187 367 201',7)
      break
    case 4:
      text(first,a,212,-108,793)
      c.fillStyle=accent;text(last,b,187,y-12,722,-.1);c.fillStyle=ink
      mark(0,247,.65)
      break
    case 5:
      mark(-322,-113,.87,-.35)
      c.save();c.scale(-1,1);mark(-322,-113,.87,-.35);c.restore()
      text(first,a,117,-105,373)
      text(last,b,206,y,840)
      break
    case 6:
      mark(0,-208,.88)
      c.fillStyle=accent
      c.fill(new Path2D('M-353 -90L357 -121L368 22L-347 50Z'))
      c.fillStyle='#30212d';text(first,a,117,-33,650,-.04)
      c.fillStyle=ink;text(last,b,194,160,780)
      break
    case 7:
      mark(0,-190,1.12)
      text(first,a,110,-22,630)
      text(last,b,197,first?141:72,775,-.08)
      pen('M-294 -184V-119M-320 -152H-268M262 -211V-125M230 -168H294')
      break
    case 8:
      mark(300,107,1.02,.21)
      text(first,a,151,-104,695)
      text(last,b,215,y,520,-.08,-101)
      pen('M-290 235Q-83 189 130 222')
      break
    case 9:
      mark(0,-226,.72)
      pen('M-331 -220H-138M138 -220H331',6)
      text(first,a,178,-39,802);text(last,b,195,144,813)
      break
    case 10:
      text(first,a,152,-129,741,-.04)
      text(last,b,203,y-43,770,-.04)
      mark(-15,231,.85)
      pen('M-257 223Q-185 214 -156 243M126 249Q182 218 250 231')
      break
    default:
      mark(-15,-197,.9)
      text(first,a,127,-22,538)
      text(last,b,200,first?149:70,761)
      hearts()
  }
}
