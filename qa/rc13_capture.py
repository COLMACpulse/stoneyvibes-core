from pathlib import Path
import re,base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; html=(root/'index.html').read_text(); css=(root/'lifted.css').read_text()
for f in (root/'assets').glob('*.svg'):
 uri='data:image/svg+xml;base64,'+base64.b64encode(f.read_bytes()).decode();css=css.replace('assets/'+f.name,uri);html=html.replace('assets/'+f.name,uri)
html=re.sub(r'<script src="([^" ]+)"[^>]*></script>',lambda m:'<script>'+ (root/m[1]).read_text().replace('</script','<\\/script')+'</script>' if (root/m[1]).is_file() else m[0],html)
html=html.replace("logo.src='assets/lifted-sigil.svg'","logo.src='data:image/svg+xml;base64,"+base64.b64encode((root/'assets/lifted-sigil.svg').read_bytes()).decode()+"'")
html=html.replace('<link rel="stylesheet" href="lifted.css">','<style>'+css+'</style>')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);
 for w,h in [(390,844),(820,1180),(1366,768)]:
  page=b.new_page(viewport={'width':w,'height':h});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html,wait_until='domcontentloaded',timeout=10000)
  for i,name in [(None,'home'),(1,'tune'),(2,'blend')]:
   page.locator('#tabHome').click()
   if i is not None: page.locator('.lsactions button').nth(i).click();assert page.locator('.rc13-preview:visible').count()==1
   page.screenshot(path=str(root/'qa'/'captures'/f'rc13-{w}-{name}.png'),timeout=5000)
  print(w,errors,flush=True);page.close()
 b.close()
