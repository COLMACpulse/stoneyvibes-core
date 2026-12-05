from pathlib import Path
from playwright.sync_api import sync_playwright
import threading,http.server,functools,sys,json
root=Path(__file__).resolve().parents[1]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});page.goto((root/'index.html').as_uri());page.wait_for_selector('.home05-banner');page.wait_for_timeout(500)
 page.evaluate('''async payload=>{await replaceFromImportedJson(payload)}''',json.load(open(sys.argv[1])))
 result=page.evaluate('''async()=>({stash:loadStash().length,sessions:(await dbGetAll()).length,sessionPhotos:(await dbGetAll()).filter(x=>x.photoDataUrl).length,stashPhotos:(await dbGetAllStashPhotos()).length})''');print(result);assert result==dict(stash=14,sessions=9,sessionPhotos=8,stashPhotos=6)
 page.reload();page.wait_for_timeout(1000);page.locator('#tabStash').click();page.wait_for_selector('.stashThumb');assert page.locator('.stashThumb').count()==6
 print('PASS actual backup and reload');b.close()
