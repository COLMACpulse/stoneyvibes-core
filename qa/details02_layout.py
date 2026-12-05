from pathlib import Path
from playwright.sync_api import sync_playwright
import threading,http.server,functools,re,base64
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
html=(root/'index.html').read_text();css=(root/'lifted.css').read_text()
for f in (root/'assets').iterdir():
 if f.suffix.lower() not in ('.svg','.webp'):continue
 mime='image/svg+xml' if f.suffix=='.svg' else 'image/webp';uri='data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode();css=css.replace('assets/'+f.name,uri);html=html.replace('assets/'+f.name,uri)
html=re.sub(r'<script src="([^" ]+)"[^>]*></script>',lambda m:'<script>'+ (root/m[1].split("?")[0]).read_text().replace('</script','<\\/script')+'</script>' if (root/m[1].split("?")[0]).is_file() else m[0],html)
html=html.replace("logo.src='assets/lifted-sigil.svg'","logo.src='data:image/svg+xml;base64,"+base64.b64encode((root/'assets/lifted-sigil.svg').read_bytes()).decode()+"'")
html=html.replace('<link rel="stylesheet" href="lifted.css?v=stash06">','<style>'+css+'</style>')
import json
assets={'assets/'+f.name:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'assets').glob('nav-*.webp')}
html=html.replace("img.src='assets/nav-'+k+'.webp'","img.src=window.navAssets['assets/nav-'+k+'.webp']")
html=html.replace("mic.src='assets/nav-session.webp'","mic.src=window.navAssets['assets/nav-session.webp']")
html=html.replace("img.src='assets/session-'+b.dataset.mode.toLowerCase()+'-r06.webp'","img.src=window.navAssets['assets/session-'+b.dataset.mode.toLowerCase()+'-r06.webp']")
assets.update({'assets/'+f.name:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (root/'assets').glob('session-*.webp')})
html=html.replace('<head>','<head><script>window.navAssets='+json.dumps(assets)+'</script>',1)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(320,568),(390,844),(1366,900)]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_content(html,wait_until='domcontentloaded',timeout=10000)
  page.wait_for_function("[...document.querySelectorAll('.ls-nav-icon img')].length===5 && [...document.querySelectorAll('.ls-nav-icon img')].every(i=>i.complete&&i.naturalWidth>0)")
  assert page.locator('.nav').evaluate('e=>e.scrollWidth<=e.clientWidth+2')
  page.locator('#tabSessions').click()
  for m in ['FLOWER','VAPE','EDIBLE']:
   page.locator(f'.rc7-modes button[data-mode={m}]').click()
   assert page.locator('.sd-mode-context strong').inner_text().lower().startswith(m.lower())
   assert page.locator('#vapeFields').is_visible()==(m=='VAPE')
   assert page.locator('.sd-mode-context button').is_visible()==(m=='EDIBLE')
  page.locator('.sd-mode-context button').click()
  assert page.locator('#pageEdible').is_visible()
  page.locator('#tabSessions').click()
  page.locator('.sd-entry-top').click()
  assert page.locator('#pageDetails').is_visible()
  assert page.locator('.sd-preview').count()==4
  assert page.locator('.sd-example').count()==3
  page.locator('#pageDetails').screenshot(path=f'/mnt/data/LS_DETAILS02_EXAMPLE_{w}.png')
  page.locator('.sd-summary').nth(0).click()
  page.locator('#snapshotCalmWired').fill('3')
  assert page.locator('.sd-track i').count()==1
  page.locator('.sd-summary').nth(0).click()
  page.locator('.sd-summary').nth(2).click()
  page.locator('#pageDetails [data-lane-group^=terp_] [data-lane-btn][data-value=DOMINANT]').first.click()
  assert page.locator('.sd-preview .visualDisc').count()==1
  page.locator('.sd-summary').nth(2).click()
  page.locator('#pageDetails').screenshot(path=f'/mnt/data/LS_DETAILS02_{w}.png')
  print('PASS hub and live controls',w)
 b.close()
