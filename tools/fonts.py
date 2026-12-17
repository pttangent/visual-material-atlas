"""Embed a Google Fonts subset of Noto Serif TC (OFL) for the CJK characters drawn with FONT.serif, so 襯線體 renders as serif everywhere."""
import base64, glob, re, subprocess, sys, urllib.parse
from pathlib import Path
HERE = Path(__file__).resolve().parent.parent
files = [f for f in glob.glob(str(HERE / 'src/*.js')) if 'FONT.serif' in open(f).read()]
text = ''.join(sorted(set(c for f in files for c in open(f).read() if '　' <= c <= '鿿' or '＀' <= c <= '￯')))
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'}
url = 'https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@400;700;900&display=swap&text=' + urllib.parse.quote(text)
get = lambda u: subprocess.run(['curl', '-s', '-m', '240', '-A', UA['User-Agent'], u], capture_output=True, check=True).stdout
css = get(url).decode()
out = ['/* Noto Serif TC subset (SIL OFL 1.1, via Google Fonts) for serif CJK in canvas drawings */']
for block in re.findall(r'@font-face\s*{[^}]+}', css):
    src = re.search(r'url\((https://[^)]+)\)', block).group(1)
    data = get(src); assert len(data) > 1000, src
    out.append(block.replace(src, 'data:font/woff2;base64,' + base64.b64encode(data).decode()))
(HERE / 'css' / '05_fonts.css').write_text('\n'.join(out) + '\n')
print(len(text), 'chars', len(out) - 1, 'faces', (HERE / 'css' / '05_fonts.css').stat().st_size, 'bytes')
