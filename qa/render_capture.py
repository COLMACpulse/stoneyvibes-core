from pathlib import Path
import re,base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; html=(root/'index.html').read_text(); css=(root/'lifted.css').read_text()
for f in (root/'assets').glob('*.webp'):
 uri='data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode();css=css.replace('assets/'+f.name,uri);html=html.replace('assets/'+f.name,uri)
html=re.sub(r'<script src="([^" ]+)"[^>]*></script>',lambda m:'<script>'+ (root/m[1]).read_text().replace('</script','<\\/script')+'</script>' if (root/m[1]).is_file() else m[0],html)
html=html.replace("logo.src='assets/lifted-sigil.svg'","logo.src='data:image/svg+xml;base64,"+base64.b64encode((root/'assets/lifted-sigil.svg').read_bytes()).decode()+"'")
html=html.replace('<link rel="stylesheet" href="lifted.css">','<style>'+css+'</style>')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':390,'height':844}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html,wait_until='domcontentloaded',timeout=10000)
 out=root/'qa'/'captures';out.mkdir(exist_ok=True)
 assert page.locator('#pages > .page').count()==10
 page.screenshot(path=str(out/'01-home.png'),timeout=5000)
 for i,expected in enumerate(['pageSessions','pageAsk','pageBlend','pagePatterns','pageEdible','pageJournal']):
  page.locator('#tabHome').click();page.locator('.lsactions button').nth(i).click();assert page.locator('#pages > .page:not([hidden])').get_attribute('id')==expected;page.screenshot(path=str(out/(expected+'.png')),timeout=5000)
 for tab,expected in [('tabStash','pageStash'),('tabAbout','pageAbout')]:
  page.locator('#'+tab).click();page.screenshot(path=str(out/(expected+'.png')),timeout=5000)
 page.locator('#tabSessions').click();page.get_by_text('Continue to session details →',exact=True).click();assert page.locator('#pageDetails').is_visible();page.screenshot(path=str(out/'pageDetails.png'),timeout=5000);print('PASS 10 captures and 6 home routes; errors:',errors);b.close()
