from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import threading,http.server,functools
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server']);page=b.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(f'http://127.0.0.1:{server.server_port}/index.html',wait_until='domcontentloaded',timeout=12000)
 page.wait_for_selector('.lsactions');page.wait_for_timeout(400)
 assert page.locator('#pages > .page').count()==10
 out=root/'qa'/'captures';out.mkdir(exist_ok=True)
 def capture(label):page.screenshot(path=str(out/(label+'.png')),timeout=5000)
 capture('01-home')
 for i,expected in enumerate(['pageSessions','pageAsk','pageBlend','pagePatterns','pageEdible','pageJournal']):
  page.locator('#tabHome').click();page.locator('.lsactions button').nth(i).click();assert page.locator('#pages > .page:not([hidden])').get_attribute('id')==expected;capture(expected)
 for tab,expected in [('tabStash','pageStash'),('tabAbout','pageAbout')]:
  page.locator('#'+tab).click();capture(expected)
 page.locator('#tabSessions').click();page.get_by_text('Continue to session details →',exact=True).click();capture('pageDetails')
 print('PASS ten captures, six home routes; errors:',errors,flush=True)
 page.evaluate('''async()=>{localStorage.setItem('sv_stash_v1',JSON.stringify([{id:'qa-a',name:'QA specimen A',category:'FLOWER',status:'CURRENT',createdAt:1700000000000},{id:'qa-b',name:'QA specimen B',category:'FLOWER',status:'CURRENT',createdAt:1700000000001}]));await dbPut({id:'qa-session',createdAt:1700000000000,stashName:'QA specimen A',transcriptText:'Synthetic QA note. Not a personal observation.'});await renderStash();await renderSessionJournal();}''')
 page.locator('#tabStash').click();assert page.get_by_text('QA specimen A',exact=True).count()>0;capture('fixture-stash');page.locator('#tabHome').click();page.locator('.lsactions button').nth(5).click();assert page.get_by_text('Synthetic QA note. Not a personal observation.').is_visible();capture('fixture-journal');page.reload(wait_until='domcontentloaded');assert page.evaluate('async()=> (await dbGetAll()).some(s=>s.id==="qa-session")');print('PASS isolated populated stash, journal and IndexedDB reload',flush=True);b.close()
