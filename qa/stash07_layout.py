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
html=html.replace('<link rel="stylesheet" href="lifted.css?v=stash06">','<style>'+css+'</style>')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(320,568),(390,844),(1366,900)]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_content(html,wait_until='domcontentloaded',timeout=10000)
  page.locator('#tabStash').click()
  page.evaluate("""()=>{const it={id:'qa',name:'Test specimen',category:'FLOWER',status:'CURRENT',visuals:['FROSTY','DENSE'],notes:'Synthetic fixture'};getStashPhoto=()=> 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22300%22%3E%3Crect width=%22400%22 height=%22300%22 fill=%22%23345645%22/%3E%3C/svg%3E';const s={stashId:'qa',createdAt:Date.now(),rate:4,visualGaugeFrost:'STRONG'};const section=renderStashSection('CURRENT STASH',[it],'','MANUAL',{sessions:[s],rows:[{stashId:'qa',terpeneAverages:{MYRCENE:3,LIMONENE:2}}]});document.querySelector('#pageStash').append(section);}""")
  card=page.locator('.specimenCard').last;card.scroll_into_view_if_needed();card.screenshot(path=f'/mnt/data/LS_STASH07_{w}.png'); assert card.evaluate('(e)=>e.scrollWidth<=e.clientWidth+2'); print(card.evaluate('e=>{const p=e.querySelector(".stashThumbWrap"),i=p.querySelector("img"),f=e.querySelector(".stash-instrument");return [getComputedStyle(i).objectFit,p.clientWidth,p.clientHeight,i.clientWidth,i.clientHeight,f.clientHeight]}')); assert card.evaluate('e=>{const p=e.querySelector(".stashThumbWrap"),i=p.querySelector("img");return getComputedStyle(i).objectFit==="cover" && Math.abs(p.clientWidth-i.clientWidth)<3 && Math.abs(p.clientHeight-i.clientHeight)<3}');print('PASS fixture card',w,card.bounding_box(),card.evaluate("e=>[...e.querySelector('.stash06-layout').children].map(x=>[x.className,getComputedStyle(x).gridArea,Math.round(x.getBoundingClientRect().width),Math.round(x.getBoundingClientRect().height)])"))
 b.close()
