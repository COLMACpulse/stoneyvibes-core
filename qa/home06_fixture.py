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
html=re.sub(r'<script src="([^" ]+)"[^>]*></script>',lambda m:'<script>'+ (root/m[1]).read_text().replace('</script','<\\/script')+'</script>' if (root/m[1]).is_file() else m[0],html)
html=html.replace("logo.src='assets/lifted-sigil.svg'","logo.src='data:image/svg+xml;base64,"+base64.b64encode((root/'assets/lifted-sigil.svg').read_bytes()).decode()+"'")
html=html.replace('<link rel="stylesheet" href="lifted.css">','<style>'+css+'</style>')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(390,844)]:
  page=b.new_page(viewport={'width':w,'height':h}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded',timeout=8000)
  page.locator('#pageHome .lsactions button').first.wait_for(timeout=5000)
  for i,key in enumerate(['track','tune','blend','learn']):
   for sel,suffix in [('.ls-action-icon img','icon'),('.home04-preview img','instrument')]:
    uri='data:image/png;base64,'+base64.b64encode((root/'assets'/f'{key}_{suffix}.png').read_bytes()).decode();page.locator('#pageHome .lsactions button').nth(i).locator(sel).evaluate('(e,s)=>e.src=s',uri)
  page.locator(".home05-banner").evaluate("(e,s)=>e.src=s","data:image/webp;base64,"+base64.b64encode((root/"assets/home-approved-header.webp").read_bytes()).decode())
  page.evaluate('Promise.all([...document.querySelectorAll("#pageHome img")].map(i=>i.decode()))')
  stats=page.locator('#pageHome').evaluate('(e)=>({height:e.clientHeight,scroll:e.scrollHeight,buttons:e.querySelectorAll(".lsactions button").length})')
  print(w,h,stats,errors,flush=True);assert stats['scroll']<=stats['height']+1 and stats['buttons']==4
  page.screenshot(path=str(root/'qa'/'captures'/f'home-{w}-{h}.png'))
  for i,target in enumerate(['pageSessions','pageAsk','pageBlend','pagePatterns']):
   page.locator('#pageHome .lsactions button').nth(i).click();assert page.locator('#'+target).is_visible();page.locator('#tabHome').click()
  page.locator('#tabAbout').click()
  for i,target in enumerate(['pageEdible','pageJournal']):
   page.locator('.home-secondary button').nth(i).click();assert page.locator('#'+target).is_visible();page.locator('#tabAbout').click()
  page.evaluate("""()=>{computePatternStats=async()=>({sessions:[{createdAt:1,mood:['CALM'],rate:4},{createdAt:2,mood:['FOCUSED'],rate:3}],rows:[{count:2,calm:1,focus:1,creative:0}]});}""")
  page.locator('#tabHome').click();page.wait_for_timeout(300)
  labels=page.locator('.home04-preview small').all_text_contents();print('Fixture labels',labels);assert labels[0]=='SAVED SESSIONS' and labels[1]=='2 LOGGED SESSIONS' and labels[3]=='2 RECENT SCORES'
  page.close()
 b.close()
