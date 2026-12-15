import { firstPortrait, firstCover, coverDetails, coverDirection } from './influencer'
import {compose,signature} from './signatures'
export const groups = ['Nichos','Profissões','Datas comemorativas']
// Photo-specific pen lines in the same 1080 × 1920 coordinates as the export.
const margins = [
 ['M353 1100C379 929 761 958 777 1107Q788 1340 698 1467Q639 1547 460 1510M480 940C428 868 522 867 492 790M574 955Q553 924 577 894','M649 915C529 844 628 792 644 852C720 771 733 881 649 915M810 1030l52 -43M828 1080l61 -15'],
 ['M65 1520Q86 1400 77 1250C68 1084 135 1032 184 902Q213 814 349 807L512 729L529 818Q620 817 636 900Q735 900 763 1036Q887 1049 868 1200Q979 1244 909 1408L759 1642M187 731q4 49 44 53q-41 3 -44 51q-6 -43 -43 -51q40 -6 43 -53','M825 894C701 794 819 744 827 819C925 745 921 855 825 894M476 1652C385 1570 462 1559 478 1603C545 1537 560 1616 476 1652M544 1641Q686 1591 680 1454l-26 42M680 1454l26 41'],
 ['M134 1299C48 1241 162 951 355 999Q432 1015 441 1111Q566 1148 551 1340C550 1510 278 1560 189 1440M643 984l139 -45l272 319','M275 952l-35 -59M310 935l-8 -58M755 1499q-72 79 2 93q62 -7 -2 -93M811 1478q-31 47 5 50q31 -3 -5 -50'],
 ['M494 1139L537 911L642 759Q735 701 791 782Q807 918 626 1239Q467 1260 494 1139ZM273 1121l122 -48l39 103l-113 46Z','M170 1031v-118l99 -29v113q-66 45 -48 -1l48 -15M170 1014q-71 8 -42 41q38 10 42 -41M850 1022q92 223 -139 275l36 -42M711 1297l59 11'],
 ['M237 1361Q280 1120 541 1162C867 1145 867 1670 604 1761M196 1297l-57 -40M185 1341l-60 -13','M808 1062q-98 128 -3 136q92 -16 3 -136M870 996q-48 58 0 71q45 -11 0 -71'],
 ['M182 1170C231 804 815 807 844 1209M152 1353Q314 1721 725 1559M873 807q4 55 52 61q-47 5 -52 59q-6 -52 -52 -59q47 -7 52 -61','M110 894q-68 -93 4 -64q53 -50 46 14ZM107 810l-20 -39M123 805l13 -47M139 818l42 -27'],
 ['M864 1107C590 997 602 1360 410 1420Q282 1460 382 1570M429 1624Q328 1535 479 1467M917 1464Q883 1606 962 1649','M949 937l-16 97M981 1062l53 -46M895 975l-11 -52'],
 ['M410 1007v-102h112M924 906h93v104M1016 1399v87h-99M135 1449l-85 202l249 43','M492 1653l51 -151l74 148l-58 -20l-24 72l-38 -12l27 -63Z'],
 ['M827 806l17 38l46 4l-36 29l11 46l-38 -24l-38 24l11 -46l-34 -29l44 -4ZM716 1116q122 72 206 -5M752 1005q80 58 136 8','M191 846q8 73 62 78q-62 10 -62 75q-6 -69 -68 -75q64 -4 68 -78M94 1005v61M67 1036h54'],
 ['M32 742Q373 851 1042 653M501 1742Q696 1541 929 1661','M105 763l-14 98l47 -31l37 41l15 -91M651 753l18 99l39 -53l45 29l-13 -93M860 705l24 86l31 -47l54 29l-22 -90'],
 ['M294 1642C227 1946 1030 1952 955 1632M617 1246v-69M580 1262l-44 -49M659 1255l29 -59','M755 1008q92 -86 61 -11t75 -7M216 1183l-56 -71M896 1190l51 -27M125 914l42 41M739 1274l31 -41'],
 ['M263 1453Q102 1154 198 1096M251 1033Q300 986 347 996M459 1442Q711 1273 600 1179M208 1557l-14 183l281 46','M368 1508C189 1392 265 1337 363 1472C465 1327 528 1431 368 1508L275 1605M372 1508l81 130']
]
export function penLines(photo:number){
 if(photo>=firstPortrait)return coverDetails(photo-firstPortrait)
 if(photo>=30){
   const index=photo<114?(photo-18)%12*8+Math.floor((photo-18)/12):96+photo-114
   const {piece,album,accent}=signature(index)
   if(photo===31)return [
     {d:'M70 1660Q156 1552 170 1390Q194 1250 314 1229Q375 1134 537 1207Q665 1154 691 1303Q790 1328 805 1488L757 1551Q831 1689 622 1784',color:'#fff9eb',width:6,dash:[]},
     {d:'M772 905Q978 1069 745 1222l11 -60M745 1222l62 1M150 1006C35 903 134 878 151 935C241 849 236 956 150 1006Z',color:accent,width:9,dash:[19,13]}
   ]
   const y=841+(album*37)%190
   const flip=(album+piece)%2===0
   const x=flip?121:piece===4||piece===2||piece===5?954:787
   const flourishes=[
     'q-84 127 36 207t82 -19q-20 -43 -54 4t110 109',
     'q149 38 94 159t55 185l-21 -55m21 55l-54 11',
     'q-44 78 -8 177m-31 -29l31 29l18 -43',
     'q99 -73 159 24t-19 70q-32 -26 49 -78',
     'q-99 162 45 271q63 41 57 -3t-74 18q-42 40 41 130',
     'l21 53m-82 -9l36 33m-57 19l47 1',
     'q53 96 109 35t-22 -45q-44 14 21 97t117 48',
     'q115 31 121 146t88 146l-12 -48m12 48l-55 6'
   ]
   const heart='c-118 -84 -33 -141 0 -70c55 -85 103 10 0 70Z'
   const star='q6 55 48 59q-41 2 -48 58q-4 -54 -49 -58q44 -4 49 -59Z'
   return [
    {d:'M'+x+' '+y+flourishes[piece],color:'#fff9eb',width:6,dash:piece%2?[16,17]:[]},
    {d:'M'+(flip?954:100)+' '+(y+153)+(piece%2?heart:star)+'M'+(flip?119:950)+' '+(y+622)+(piece%2?star:heart),color:accent,width:8,dash:[]}
   ]
 }
 const i=photo-18
 return margins[i]?.map((d,k)=>({d,color:k?hues[i]:'#fffaf2',dash:i===3&&!k?[17,18]:[],width:k?9:6})) ?? []
}
export const albums = [
 ['Café em casa','Comece com|um café','Café|e coragem','Hoje eu vou|com calma','Minha manhã|sem pressa','Abençoado|seja o dia','Um gole|de paz','Bom dia|meu bem','Só mais|um pouquinho'],
 ['Manicure','Unhas do mês|tô apaixonada!','Francesinha|com flor','Qual cor|vai ser hoje?','Detalhes|em rosa','Meu horário|de beleza','Feitas|com carinho','Unha nova|humor novo','Agenda da semana|me chama'],
 ['Skincare','Skin care|meu ritual','Dois passos|e pronto','Minha pele|meu tempo','Hora de|hidratar','Favoritos|da bancada','Cuidado|de domingo','Um tempo|só pra mim','Fim do dia|pele limpa'],
 ['Academia','Meu combo|de treino','Fone ligado|foco total','Um pouco|todo dia','Treinei|por mim','Hoje teve|perna','Só falta|uma série','Movimento|é vida','Treino cedo|dia leve'],
 ['Verão','Já bebeu|sua água hoje?','Água de coco|bem gelada','Solzinho|na pele','Bora|hidratar?','Na sombra|sem pressa','Sabor de|verão','Pausa pra|refrescar','Dia lindo|por aqui'],
 ['Confeitaria','Feito à mão|com amor','Bolo de|morango','Saindo|uma encomenda','Minha cozinha|meu ateliê','Olha esse|recheio','Encomendas|abertas','Doce|capricho','Última fatia|quem quer?'],
 ['Cabeleireira','Cabelo novo|vida nova','Brilho|de salão','Ondas|perfeitas','Dia de|transformação','Pontas|renovadas','Meu toque|final','Seu cabelo|seu estilo','Hora marcada|te espero'],
 ['Social media','Posts|com intenção','Roteiro|na mesa','Dia de|planejamento','Por trás|do post','Criando|por aqui','Briefing|aprovado','Do rascunho|pro feed','Ideias|em movimento'],
 ['Natal','Natal|em casa','Luzes|de dezembro','Noite|feliz','Meu presente|é você','Tempo de|abraçar','Ceia|em família','Árvore|montada','Feliz|Natal!'],
 ['Festa Junina','Arraiá|aqui em casa','Olha o|milho!','Junho|chegou','Tem bolo|de fubá','Bandeirinhas|no quintal','São João|do meu coração','Vem pro|arrasta-pé','Ô trem|bom!'],
 ['Aniversário','Novo ciclo|novos sonhos','Dia de|festa','Faça|um pedido','Parabéns|pra você','Viva|a vida','Meu dia|chegou','Hora do|bolo','Mais um ano|de histórias'],
 ['Dia das Mães','Mãe|meu abraço favorito','Flores|pra ela','Domingo|com a mãe','Obrigada|por tudo','Amor|de mãe','Meu exemplo|minha força','Pra você|com carinho','Feliz dia|das mães'],
]
const subjects = [
 'caneca de café, vapor em forma de coração e raios de manhã',
 'unhas, margaridas de cinco pétalas, traços de brilho e seta pontilhada apontando para a esmaltação',
 'potes de creme, gotas finas e pequenas pétalas desenhadas sobre a toalha',
 'garrafa e fones, linha tracejada acompanhando a silhueta e notas musicais',
 'coco verde, gotinhas e uma elipse irregular na palavra principal',
 'bolo, morango, espirais de chantili e pontos de açúcar',
 'mechas de cabelo, tesoura aberta e fios curvos acompanhando as ondas',
 'mesa de trabalho, cursor, cantos de enquadramento e marca-texto',
 'árvore de Natal, estrelinhas de luz e um laço',
 'bolo de milho, varal de bandeirinhas e costura aparente',
 'velas, confete colorido e estrelinhas',
 'flores, laço de presente e bilhete de coração',
]
const hues=['#ffbc72','#ff88b4','#ffcfb3','#ff98bb','#ddff62','#ff8c96','#ffc791','#ffa2cc','#f97472','#ffda64','#c9afff','#ffafc9']
export const editions=Array.from({length:8},(_,variant)=>albums.map(([group,...texts],i)=>{
  return {group,name:texts[variant],id:'diario-'+i+'-'+variant,photo:i+18+variant*12,y:variant?22+(i*3+variant*5)%9:[24,20,21,22,21,23,18,20,22,21,21,20][i],
    color:'#ffffff',design:56+i*8+variant,category:groups[i>=8?2:[1,5,6,7].includes(i)?1:0]}
})).flat()
export const options=albums.flatMap(([group,...names])=>names.map(name=>group+' · '+name.replace('|',' ')))
export function brief(group:string, name:string, style:number, label:string, ink:string, x:number,y:number,size:number,shade:number){
 const n=style-56, i=Math.floor(n/8)
 const directions=style>=firstCover?coverDirection(style-firstCover):n>=0?signature(n).description+(subjects[i]&&n%8===0?'. Ilustre '+subjects[i]:''):'Interprete o estilo “'+label+'” em lettering de duas espessuras. Desenhe à mão o motivo '+label+' com traço orgânico e pequenos detalhes relacionados a '+group
 return [
 'Edite a minha foto anexada como um Story vertical 9:16, 1080 × 1920 px. Tema: '+group+'.',
 'Use a foto original como base. Preserve a identidade, os rostos, mãos, pele, produtos, marcas, cenário e luz natural. Não gere outra pessoa nem substitua o fundo. Se necessário, expanda somente as bordas.',
 'Escreva somente estas linhas, com grafia e acentos exatos, em português do Brasil:\n'+name.split('|').filter(Boolean).join('\n'),
 style>=firstCover?'Direção de arte: '+directions+' Cor principal '+ink+'. Mantenha a legibilidade sem acrescentar marcas ou assinaturas.':
 'Direção de arte: '+directions+'. Use tinta principal '+ink+', formas legíveis e leves irregularidades de caneta. Sem ícones de interface ou marca-d’água.',
 'Posicione o centro do lettering a '+Math.round(x)+'% da esquerda e '+Math.round(y)+'% do topo, ocupando no máximo '+size+'% da largura. Escurecimento de referência: '+shade+'%. Ajuste para a área vazia mais próxima se houver sobreposição com o assunto.',
 style>=firstCover?'Reserve margens para a interface dos Stories. Entregue uma única imagem final em alta resolução.':
 'Acompanhe parte do contorno do assunto com um filete branco interrompido, sem cobrir o detalhe principal. Deixe margens para a interface dos Stories. Entregue uma única imagem final sem moldura.'
 ].join('\n\n')
}

const icons=[
'M-80 -24H68Q59 79 -9 72Q-81 73 -80 -24ZM67 -8C147 -48 120 62 47 46M-99 85H89M0 -43C-75 -90 -17 -119 0 -84C31 -122 67 -87 0 -43',
'M0 -26C-72 -131 85 -129 21 -18C118 -101 137 62 30 11C131 79 -21 138 9 27C-18 145 -134 30 -27 4C-160 20 -70 -125 0 -26ZM-12 1a14 14 0 1 0 28 0a14 14 0 1 0 -28 0',
'M0 -97Q-62 -22 -62 16A62 62 0 0 0 62 16Q62 -23 0 -97ZM-33 10Q-34 37 -12 44M68 -81V-29M42 -55H94',
'M-62 -14H62V10H-62ZM-62 -59H-89V55H-62ZM62 -59H89V55H62ZM-90 -34H-114V33H-90M90 -34H114V33H90',
'M-83 -15Q-87 85 0 86Q82 82 83 -15Q0 -66 -83 -15ZM-81 -14Q0 23 80 -14M0 -20L23 -82L80 -98M-50 25L-35 49',
'M-73 7H73L54 88H-54ZM-61 4Q-108 -25 -51 -42Q-58 -68 -15 -70L9 -96Q16 -64 44 -62Q86 -55 63 -36Q102 -22 63 4M-30 25L-21 69M30 25L21 69',
'M-49 24a32 32 0 1 0 1 0M49 24a32 32 0 1 0 1 0M-35 28L76 -88M35 28L-76 -88',
'M-70 -86L74 6L19 17L59 77L23 94L-18 31L-63 79ZM-85 -30L-119 -2M-6 -70L13 -111',
'M0 -94L-52 -28H-26L-77 25H-44L-95 72H95L42 25H75L26 -28H52ZM0 72V103M-29 10L31 -11',
'M-125 -54Q0 12 125 -54M-106 -43L-112 45L-77 26L-51 57L-39 -20M-25 -16L-30 77L0 55L31 77L25 -16M41 -20L51 57L77 26L112 45L106 -43',
'M-90 24H90V91H-90ZM-90 47Q-60 80 -30 47Q0 80 30 47Q60 80 90 47M-16 24V-35H16V24M0 -51Q-32 -68 0 -106Q33 -68 0 -51',
'M0 95V-5Q-73 -3 -69 -95L-29 -63L0 -106L32 -63L72 -95Q75 -3 0 -5ZM0 74Q-91 74 -93 10Q-25 14 0 74Q30 7 96 11Q75 81 0 74'
]
export function illustrate(c:CanvasRenderingContext2D,n:number,name:string,ink:string){
 compose(c,n,name,ink,icons)
}
