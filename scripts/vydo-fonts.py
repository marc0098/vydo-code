"""Run from the project root with fonttools, brotli and shapely installed."""
import sys, pathlib, unicodedata as ud, math
sys.path.insert(0,'.next/font-work')
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.basePen import BasePen
from fontTools.svgLib.path import parse_path
from shapely.geometry import LineString
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
class Pen(BasePen):
 def __init__(self):
  super().__init__(None);self.lines=[]
 def _moveTo(self,p):self.lines.append([p])
 def _lineTo(self,p):self.lines[-1].append(p)
 def _closePath(self):self._lineTo(self.lines[-1][0])
 def _curveToOne(self,b,c,d):
  a=self.lines[-1][-1]
  for k in range(1,19):
   t=k/18;u=1-t
   self._lineTo(tuple(u**3*A+3*u*u*t*B+3*u*t*t*C+t**3*D for A,B,C,D in zip(a,b,c,d)))
paths=dict(l.split(' ',1) for l in pathlib.Path('scripts/vydo-glyphs.txt').read_text(encoding='utf-8-sig').splitlines() if l)
accent={'́':'M-6 0L7 10','̀':'M6 0L-7 10','̂':'M-10 0L0 9L10 0','̃':'M-13 2C-3 15 3 -7 13 6','̈':'M-10 2v1M10 2v1','̧':'M2 0Q16 -16 -6 -18'}
for label,r,stretch,slant,spacing in [('Pingo',8.1,1.08,0,5.5),('Brisa',3.5,.87,.19,7),('Pulso',7,.69,.09,6)]:
 name='Vydo '+label
 fb=FontBuilder(1000,isTTF=True)
 glyphs={'.notdef':TTGlyphPen(None).glyph(),'space':TTGlyphPen(None).glyph()}
 metrics={'.notdef':(480,0),'space':(320,0)}
 cmap={32:'space'}
 for char in ''.join(paths)+'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ':
  base,*marks=ud.normalize('NFD',char)
  pen=Pen()
  d=paths[base]
  if marks and base=='i':d=d.split('M0 68')[0]
  if base=='e' and label!='Brisa':d='M1 23H39C39 56 0 56 0 23C0 -2 23 -5 33 2'
  if label=='Pulso' and base in 'Il':d='M0 70V0'
  if label=='Brisa' and base=='t':d='M9 63V12Q9 -10 35 6M-2 43L27 47'
  if label=='Brisa' and base=='l':d='M2 27C25 44 19 75 10 72C-2 68 -6 -24 20 5'
  parse_path(d,pen)
  xscale=stretch*10;yscale=11.6 if label=='Pulso' and base.islower() and base not in 'bhkldft' else 10
  def expand(line,weight,ox=0,oy=0):
   pts=[]
   for x,y in line:
    x=x*xscale+ox;y=y*yscale+oy
    if label=='Brisa':
     x+=7*math.sin(y/135+ord(base))
     y+=8*math.sin(x/132+ord(base))
    pts.append((x+slant*y,y))
   return LineString(pts).buffer(weight,quad_segs=6,cap_style=3 if label=='Pulso' else 1,join_style=1)
  shape=unary_union([expand(l,r*10) for l in pen.lines])
  if label=='Pingo':shape=shape.buffer(13).buffer(-13)
  xmin,ymin,xmax,ymax=shape.bounds
  left=int(spacing*5)
  width=round(xmax-xmin+left*2)
  if marks:
   p=Pen();parse_path(accent[marks[0]],p)
   yy=0 if marks[0]=='̧' else ymax+105
   shape=unary_union([shape]+[expand(l,min(55,r*9),(xmax+xmin)/2-slant*(ymax/2),yy) for l in p.lines])
  out=TTGlyphPen(None)
  shape=shape.simplify(1.15,preserve_topology=True)
  for poly in getattr(shape,'geoms',[shape]):
   poly=orient(poly,sign=-1)
   for contour in [poly.exterior,*poly.interiors]:
    pts=[(round(x-xmin+left),round(y)) for x,y in contour.coords[:-1]]
    out.moveTo(pts[0])
    for pt in pts[1:]:out.lineTo(pt)
    out.closePath()
  key='uni%04X'%ord(char)
  glyphs[key]=out.glyph();metrics[key]=(width,round(shape.bounds[0]-xmin+left));cmap[ord(char)]=key
 fb.setupGlyphOrder(list(glyphs));fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs)
 fb.setupHorizontalMetrics(metrics);fb.setupHorizontalHeader(ascent=1020,descent=-380)
 fb.setupNameTable({'familyName':name,'styleName':'Regular','fullName':name,'psName':name.replace(' ',''),'uniqueFontIdentifier':name+' 1.0'})
 fb.setupOS2(sTypoAscender=1020,sTypoDescender=-380,usWinAscent=1080,usWinDescent=420)
 fb.setupPost();fb.font.flavor='woff2'
 fb.save('public/fonts/vydo-'+label.lower()+'.woff2')
