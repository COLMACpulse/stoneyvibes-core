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
 for w,h in [(320,568),(390,844),(430,932)]:
  page=b.new_page(viewport={'width':w,'height':h}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded',timeout=8000)
  page.locator('#pageHome .lsactions button').first.wait_for(timeout=5000)
  page.locator('#tabSessions').click()
  page.evaluate("""()=>{loadStash=()=>[{id:'fixture',name:'Test specimen'}];getStashPhoto=()=> 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2240%22%3E%3Crect width=%2240%22 height=%2240%22 fill=%22green%22/%3E%3C/svg%3E';const s=document.getElementById('sessionStashLink');s.add(new Option('Test specimen','fixture'));s.value='fixture';s.dispatchEvent(new Event('change'));}""")
  page.locator('#temporalContext').select_option('NIGHT/SLEEP')
  assert page.locator('.ns-identity strong').inner_text()=='Test specimen'
  assert page.locator('.ns-context').inner_text()=='NIGHT/SLEEP · manual'
  assert page.locator('.ns-photo img').is_visible()
  assert page.locator('#transcriptText').is_visible()
  page.evaluate("setStatus('rec','Recording…')")
  assert page.locator('.sessionPrimaryCapture').get_attribute('data-recording')=='true'
  page.evaluate("setStatus('idle','Idle')")
  assert page.locator('.sessionPrimaryCapture').get_attribute('data-recording')=='false'
  page.locator('#sessionStashLink').select_option('')
  assert not page.locator('.ns-photo img').is_visible()
  print('PASS session presentation',w,h,errors)
 b.close()
