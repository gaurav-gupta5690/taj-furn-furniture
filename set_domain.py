# Use: python set_domain.py https://aapki-site.vercel.app
import sys, pathlib
new = sys.argv[1].rstrip('/')
for f in pathlib.Path('.').rglob('*'):
    if f.suffix in ('.html', '.xml', '.txt'):
        t = f.read_text(encoding='utf-8')
        f.write_text(t.replace('https://YOUR-DOMAIN.vercel.app', new), encoding='utf-8')
print('Domain set:', new)
