from pathlib import Path
import re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
# In-memory document avoids file-navigation policy; no persistent origin is provided.
html=re.sub(r'<script src="([^" ]+)"[^>]*></script>',lambda m:'<script>'+ (root/m[1]).read_text().replace('</script','<\\/script')+'</script>' if (root/m[1]).is_file() else m[0],html)
html=html.replace('<link rel="stylesheet" href="lifted.css">','<style>'+ (root/'lifted.css').read_text()+'</style>')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,wait_until='domcontentloaded',timeout=10000)
 print('pages',page.locator('#pages > .page').count(),'errors',errors)
 assert page.locator('#pages > .page').count()==10
 for i,expected in enumerate(['pageSessions','pageAsk','pageBlend','pagePatterns','pageEdible','pageJournal']):
  page.locator('#tabHome').click();page.locator('.lsactions button').nth(i).click();assert page.locator('#pages > .page:not([hidden])').get_attribute('id')==expected
 print('PASS six home routes');page.locator('#tabSessions').click();page.get_by_text('Continue to session details →',exact=True).click();assert page.locator('#pageDetails').is_visible();print('PASS details route');print('page errors',errors);b.close()
