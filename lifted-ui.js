(()=>{
 const names=['stash','sessions','ask','about','home','sessions','sessions','ask','ask','about'];
 const ids=['tabStash','tabSessions','tabAsk','tabAbout','tabHome'];
 const by=id=>document.getElementById(id);
 const titles=['My Stash','New Session','ASK','Settings & Data','Home','Session Details','Edible Session','Blend','My Patterns','Journal'];
 const make=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls;if(txt)e.textContent=txt;return e;};
 const card=i=>pages.children[i].querySelector('.card');
 for(let i=5;i<10;i++){const page=make('section','page');page.id=['pageDetails','pageEdible','pageBlend','pagePatterns','pageJournal'][i-5];page.append(make('div','card'));pages.append(page);}
 const folds=[...card(1).querySelectorAll(':scope > details')];
 folds.slice(0,4).forEach(f=>card(5).append(f));card(6).append(by('edibleLaneFold'));by('edibleLaneFold').open=true;
 const pattern=card(2).querySelector('.patternGrid');const patternHeading=pattern.previousElementSibling;card(8).append(patternHeading,pattern);
 const journal=by('sessionJournal');const journalText=journal.previousElementSibling;const journalTitle=journalText.previousElementSibling;card(9).append(journalTitle,journalText,journal);
 const blend=card(2).querySelector('.askBlendZone');card(7).append(blend);
 const result=make('div','rc7-results');const reply=by('askReply');result.append(reply.previousElementSibling,reply,by('askSuggestionMount'));card(2).append(result);
 const link=(parent,label,i)=>{const b=make('button','btn rc7-link',label);b.type='button';b.onclick=()=>navigate(i);parent.append(b);return b;};
 link(card(1),'Continue to session details →',5);link(card(1),'Edible session →',6);link(card(5),'← Back to session / Save',1);link(card(6),'← Back to session',1);link(card(2),'Blend →',7);link(card(2),'My patterns →',8);link(card(3),'Journal →',9);link(card(3),'My patterns →',8);link(card(3),'Blend →',7);link(card(7),'← ASK',2);link(card(1),'Past sessions →',5).onclick=()=>{navigate(5);folds[3].open=true;folds[3].scrollIntoView({block:'start'});};link(card(8),'← ASK',2);link(card(9),'← Settings & Data',3);
 let current=4;
 function navigate(i,target){
   if(!pages.children[i])return;
   if(i===2||i===7)card(i).append(result);
   current=i;Array.from(pages.children).forEach((p,j)=>{p.hidden=j!==i;});
   setActiveTab(names[i]);ids.forEach((id,j)=>by(id).setAttribute('aria-current',names[i]===names[j]?'page':'false'));
   const page=pages.children[i];page.scrollTop=0;
   if(target){const e=by(target);if(e&&page.contains(e)){for(let n=e;n&&n!==page;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;e.scrollIntoView({block:'start'});}}
 }
 scrollToPage=(i)=>navigate(i);
 ids.forEach((id,i)=>by(id).onclick=()=>navigate(i));
 const routes=[1,2,7,8,6,9];document.querySelectorAll('[data-page][data-target]').forEach((b,i)=>b.onclick=()=>navigate(routes[i]));
 for(let i=0;i<10;i++){if(i===4)continue;const h=make('div','ls-section-banner',titles[i]);pages.children[i].prepend(h);}
 const mode=by('sessionMode');const modeRow=make('div','rc7-modes');for(const opt of mode.options){const b=make('button','btn',opt.textContent);b.type='button';b.onclick=()=>{mode.value=opt.value;mode.dispatchEvent(new Event('change',{bubbles:true}));};b.dataset.mode=opt.value;modeRow.append(b);}mode.parentElement.append(modeRow);const syncMode=()=>[...modeRow.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode.value)));mode.addEventListener('change',syncMode);syncMode();
 // Existing save button remains in the capture panel; details route invokes the same handler.
 const save=make('button','btn btnPrimary rc7-link','Save Session');save.type='button';save.onclick=()=>{navigate(1);by('saveSessionBtn').click();};card(5).append(save);
 const stash=document.getElementById('pageStash').querySelector('.card');const list=document.getElementById('stashListWrap');const detail=document.getElementById('stashDetail');const fold=document.createElement('details');fold.className='ls-add';fold.innerHTML='<summary>＋ Add specimen</summary>';let node=stash.querySelector('h2').nextElementSibling;while(node&&node!==detail){const next=node.nextElementSibling;fold.append(node);node=next;}stash.insertBefore(fold,detail);stash.insertBefore(list,fold);
 const observer=new MutationObserver(()=>{fold.hidden=detail.classList.contains("active");});observer.observe(detail,{attributes:true,attributeFilter:["class"]});
 const actions=['◉','◇','◎','↗','◷','▤'];document.querySelectorAll('.lsactions b').forEach((b,i)=>{const span=document.createElement('span');span.className='ls-action-icon';span.textContent=actions[i];b.prepend(span);});
 async function encode(blob){if(!blob)return null;return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve({type:blob.type,base64:String(r.result).split(',')[1]});r.onerror=reject;r.readAsDataURL(blob);});}
 const backup=document.getElementById('fullBackupBtn');backup.onclick=async()=>{backup.disabled=true;try{const sessions=await Promise.all((await dbGetAll()).map(async s=>{const {audioBlob,smellAudioBlob,...rest}=s;return {...rest,audioBackup:await encode(audioBlob),smellAudioBackup:await encode(smellAudioBlob)};}));const payload={version:'V2',exportedAt:new Date().toISOString(),stash:loadStash().map(x=>({...x,photoDataUrl:getStashPhoto(x)})),sessions,edibles:loadEdibles()};const url=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='lifted_states_full_backup_v2.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch(e){console.error(e);alert('Full backup failed. Existing records were not changed.');}finally{backup.disabled=false;}};
 navigate(4);
})();
