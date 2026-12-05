from pathlib import Path
from playwright.sync_api import sync_playwright
import threading,http.server,functools,re,base64
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
html=(root/'index.html').read_text();css=(root/'lifted.css').read_text()
for f in (root/'assets').iterdir():
 if f.suffix.lower() not in ('.svg','.webp','.png'):continue
 mime='image/svg+xml' if f.suffix=='.svg' else ('image/png' if f.suffix=='.png' else 'image/webp');uri='data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode();css=css.replace('assets/'+f.name,uri);html=html.replace('assets/'+f.name,uri)
html=re.sub(r'<script src="([^" ]+)"[^>]*></script>',lambda m:'<script>'+ (root/m[1].split("?")[0]).read_text().replace('</script','<\\/script')+'</script>' if (root/m[1].split("?")[0]).is_file() else m[0],html)
html=html.replace("logo.src='assets/lifted-sigil.svg'","logo.src='data:image/svg+xml;base64,"+base64.b64encode((root/'assets/lifted-sigil.svg').read_bytes()).decode()+"'")
html=html.replace('<link rel="stylesheet" href="lifted.css?v=artwork01">','<style>'+css+'</style>')
import json
assets={'assets/'+f.name:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'assets').glob('nav-*.webp')}
html=html.replace("img.src='assets/nav-'+k+'-alpha01.webp'","img.src=window.navAssets['assets/nav-'+k+'-alpha01.webp']")
html=html.replace("mic.src='assets/nav-session-alpha01.webp'","mic.src=window.navAssets['assets/nav-session-alpha01.webp']")
html=html.replace("img.src='assets/session-'+b.dataset.mode.toLowerCase()+'-r06.webp'","img.src=window.navAssets['assets/session-'+b.dataset.mode.toLowerCase()+'-r06.webp']")
assets.update({'assets/'+f.name:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'assets').glob('session-*.webp')})
assets.update({'assets/'+f.name:'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'assets').glob('*-alpha01.png')})
html=html.replace('img.src=`assets/${key}_${suffix}-alpha01.png`','img.src=window.navAssets[`assets/${key}_${suffix}-alpha01.png`]')
html=html.replace('<head>','<head><script>window.navAssets='+json.dumps(assets)+'</script>',1)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(320,568),(390,844),(1366,900)]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_content(html,wait_until='domcontentloaded',timeout=10000)
  page.wait_for_function("[...document.querySelectorAll('.ls-nav-icon img')].length===5 && [...document.querySelectorAll('.ls-nav-icon img')].every(i=>i.complete&&i.naturalWidth>0)")
  assert page.locator('.nav').evaluate('e=>e.scrollWidth<=e.clientWidth+2')
  page.wait_for_function("[...document.querySelectorAll('#pageHome .ls-action-icon img')].every(i=>i.complete&&i.naturalWidth>0)")
  assert page.locator('#pageHome .ls-action-icon img').count()==4
  assert page.locator('#pageHome .ls-action-icon img').first.evaluate("e=>getComputedStyle(e).mixBlendMode==='normal' && getComputedStyle(e).maskImage==='none'")
  page.screenshot(path=f'/mnt/data/LS_ARTWORK01_{w}.png')
  page.locator('#tabSessions').click()
  assert page.locator('.ns2-mic').evaluate('e=>e.complete&&e.naturalWidth>0')
  print('PASS artwork and navigation',w)
 b.close()
