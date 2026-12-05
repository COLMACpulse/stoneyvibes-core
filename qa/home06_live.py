from pathlib import Path
from playwright.sync_api import sync_playwright
import threading,http.server,functools
root=Path(__file__).resolve().parents[1]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});page.goto(f'http://127.0.0.1:{s.server_port}/index.html',timeout=10000);page.wait_for_selector('.home05-banner');page.wait_for_timeout(800)
 print(page.locator('.home04-preview small').all_text_contents());page.screenshot(path=str(root/'qa/captures/live-empty.png'))
 page.evaluate('''async()=>{await dbPut({id:'qa1',createdAt:1,tag:'QA',mood:['CALM'],rate:4});await dbPut({id:'qa2',createdAt:2,tag:'QA',mood:['FOCUSED'],rate:3});}''')
 page.locator('#tabStash').click();page.locator('#tabHome').click();page.wait_for_timeout(500);print(page.locator('.home04-preview small').all_text_contents());assert 'SAVED SESSIONS' in page.locator('.home04-preview small').all_text_contents();page.screenshot(path=str(root/'qa/captures/live-fixture.png'));b.close()
