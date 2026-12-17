"""Small SVG drawing primitives. Coordinates use a 320 × 180 plate."""
import math
import random
import re
from html import escape

W, H = 320, 180
ink, paper, blue, red, gold, mint = '#202d31', '#f4efdf', '#2257ad', '#e35836', '#f3b743', '#98c3b0'

def rect(x, y, w, h, fill, r=0, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" {extra}/>'

def bg(color):
    return rect(0, 0, W, H, color)

def circ(x, y, r, fill, extra=''):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {extra}/>'

def ell(x, y, rx, ry, fill, extra=''):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" {extra}/>'

def path(d, fill='none', stroke='none', sw=1, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'

def line(x, y, x2, y2, color, sw=1, extra=''):
    return path(f'M{x} {y}L{x2} {y2}', 'none', color, sw, extra)

def txt(x,y,value,size=12,color=ink,weight=500,family='sans-serif',extra=''):
    return f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}" fill="{color}" {extra}>{escape(str(value))}</text>'

def group(body, transform='',extra=''):
    return f'<g transform="{transform}" {extra}>{body}</g>'

def grad(id, colors, coords=('0%','0%','100%','100%')):
    x,y,X,Y=coords
    stops=''.join(f'<stop offset="{p}%" stop-color="{c}"/>' for p,c in colors)
    return f'<defs><linearGradient id="{id}" x1="{x}" y1="{y}" x2="{X}" y2="{Y}">{stops}</linearGradient></defs>'

def radial(id,colors,cx='.5',cy='.5',r='.65'):
    stops=''.join(f'<stop offset="{p}%" stop-color="{c}"/>' for p,c in colors)
    return f'<defs><radialGradient id="{id}" cx="{cx}" cy="{cy}" r="{r}">{stops}</radialGradient></defs>'

def url(id): return f'url(#{id})'

def clip(id, shape, body):
    return f'<defs><clipPath id="{id}">{shape}</clipPath></defs><g clip-path="{url(id)}">{body}</g>'

def grain(freq='.7',alpha='.14',seed=8):
    return f'<defs><filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="{freq}" numOctaves="3" seed="{seed}"/><feColorMatrix type="saturate" values="0"/></filter></defs>'+rect(0,0,W,H,'#888',extra=f'filter="url(#grain)" opacity="{alpha}"')

def dots(seed,n,color,area=(0,0,W,H),radii=(.4,1.4)):
    rng=random.Random(seed); x,y,w,h=area
    return ''.join(circ(round(x+rng.random()*w,1),round(y+rng.random()*h,1),round(rng.uniform(*radii),1),color) for _ in range(n))

def svg(body, prefix, label=''):
    # Fragment identifiers are shared across all inline SVGs in an HTML document.
    body=re.sub(r'id="([^"]+)"',lambda m:f'id="{prefix}-{m[1]}"',body)
    body=re.sub(r'url\(#([^)]+)\)',lambda m:f'url(#{prefix}-{m[1]})',body)
    a=f'role="img" aria-label="{escape(label,quote=True)}"' if label else 'aria-hidden="true"'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" {a}>{body}</svg>'

def rows(x,y,widths,color,space=7,h=2):
    return ''.join(rect(x,y+i*space,w,h,color) for i,w in enumerate(widths))

def poly(points,fill,stroke='none',sw=1):
    return path('M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in points)+'Z',fill,stroke,sw)

def grid(x,y,w,h,dx,dy,c,sw=1):
    return ''.join(line(i,y,i,y+h,c,sw) for i in range(x,x+w+1,dx))+''.join(line(x,j,x+w,j,c,sw) for j in range(y,y+h+1,dy))

def blur(id,s):
    return f'<defs><filter id="{id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="{s}"/></filter></defs>'
