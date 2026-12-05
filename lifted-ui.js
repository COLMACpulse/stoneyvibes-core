(()=>{
 const names=['stash','sessions','ask','about','home'];
 const ids=['tabStash','tabSessions','tabAsk','tabAbout','tabHome'];
 function navigate(i,target){
   scrollToPage(i);setActiveTab(names[i]);
   const page=pages.children[i];
   if(!target){page.scrollTop=0;return;}
   const e=document.getElementById(target);if(!e)return;
   for(let n=e;n&&n!==page;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
   requestAnimationFrame(()=>{page.scrollTop=e.getBoundingClientRect().top-page.getBoundingClientRect().top+page.scrollTop-16;});
 }
 ids.forEach((id,i)=>document.getElementById(id).onclick=()=>navigate(i));
 document.querySelectorAll('[data-page][data-target]').forEach(b=>b.onclick=()=>navigate(Number(b.dataset.page),b.dataset.target));
 const syncNav=()=>{const i=Math.max(0,Math.min(4,Math.round(pages.scrollLeft/(pages.clientWidth||1))));ids.forEach((id,j)=>document.getElementById(id).setAttribute('aria-current',i===j?'page':'false'));};
 pages.addEventListener('scroll',syncNav,{passive:true});
 let width=pages.clientWidth;
 new ResizeObserver(()=>{const next=pages.clientWidth;if(next&&width&&next!==width){const i=ids.findIndex(id=>document.getElementById(id).classList.contains('active'));pages.scrollTo({left:Math.max(0,i)*next,behavior:'instant'});}width=next;}).observe(pages);
 const stash=document.getElementById('pageStash').querySelector('.card');const list=document.getElementById('stashListWrap');const detail=document.getElementById('stashDetail');const fold=document.createElement('details');fold.className='ls-add';fold.innerHTML='<summary>＋ Add specimen</summary>';let node=stash.querySelector('h2').nextElementSibling;while(node&&node!==detail){const next=node.nextElementSibling;fold.append(node);node=next;}stash.insertBefore(fold,detail);stash.insertBefore(list,fold);
 const observer=new MutationObserver(()=>{fold.hidden=detail.classList.contains("active");});observer.observe(detail,{attributes:true,attributeFilter:["class"]});
 const titles={pageStash:'My Stash',pageSessions:'New Session',pageAsk:'ASK',pageAbout:'Settings & Data'};for(const [id,title] of Object.entries(titles)){const h=document.createElement('div');h.className='ls-section-banner';h.textContent=title;document.getElementById(id).prepend(h);}
 const actions=['◉','◇','◎','↗','◷','▤'];document.querySelectorAll('.lsactions b').forEach((b,i)=>{const span=document.createElement('span');span.className='ls-action-icon';span.textContent=actions[i];b.prepend(span);});
 async function encode(blob){if(!blob)return null;return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve({type:blob.type,base64:String(r.result).split(',')[1]});r.onerror=reject;r.readAsDataURL(blob);});}
 const backup=document.getElementById('fullBackupBtn');backup.onclick=async()=>{backup.disabled=true;try{const sessions=await Promise.all((await dbGetAll()).map(async s=>{const {audioBlob,smellAudioBlob,...rest}=s;return {...rest,audioBackup:await encode(audioBlob),smellAudioBackup:await encode(smellAudioBlob)};}));const payload={version:'V2',exportedAt:new Date().toISOString(),stash:loadStash().map(x=>({...x,photoDataUrl:getStashPhoto(x)})),sessions,edibles:loadEdibles()};const url=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='lifted_states_full_backup_v2.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch(e){console.error(e);alert('Full backup failed. Existing records were not changed.');}finally{backup.disabled=false;}};
 requestAnimationFrame(()=>{pages.scrollTo({left:4*pages.clientWidth,behavior:'instant'});setActiveTab('home');syncNav();});
})();
