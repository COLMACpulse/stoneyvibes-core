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
// RC8 presentation only: inline line icons, no new engine behavior.
(()=>{const paths={home:'M3 10l9-7 9 7v11h-6v-7H9v7H3z',stash:'M4 7h16v14H4z M8 7V3h8v4 M8 12h8 M8 16h8',mic:'M9 3h6v12H9z M5 11v2a7 7 0 0014 0v-2 M12 20v3 M8 23h8',ask:'M3 4h18v13H9l-6 4z M8 9h8 M8 13h5',menu:'M3 6h18 M3 12h18 M3 18h18',leaf:'M12 21V4 M12 16Q2 15 3 6Q12 7 12 16 M12 16Q22 15 21 6Q12 7 12 16',chart:'M4 20V13h4v7 M10 20V8h4v12 M16 20V3h4v17',blend:'M12 3a6 6 0 100 12 6 6 0 000-12 M7 10a6 6 0 100 12 6 6 0 000-12 M17 10a6 6 0 100 12 6 6 0 000-12',trend:'M3 19l6-7 5 3 7-10 M15 5h6v6',timer:'M9 2h6 M12 6a8 8 0 100 16 8 8 0 000-16 M12 9v5l3 2',book:'M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3z',eye:'M2 12Q12 1 22 12Q12 23 2 12 M12 8a4 4 0 100 8 4 4 0 000-8',flask:'M9 3h6 M10 3v7L4 20h16l-6-10V3 M7 15h10',target:'M12 3a9 9 0 100 18 9 9 0 000-18 M12 8a4 4 0 100 8 4 4 0 000-8',vape:'M5 19l12-12 3 3L8 22z M17 4l2-2 M21 6l2-2'};const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;const add=(e,k)=>{const s=document.createElement('span');s.className='rc8-icon';s.setAttribute('aria-hidden','true');s.innerHTML=svg(k);e.prepend(s)};document.querySelectorAll('.ls-nav-icon').forEach((e,i)=>e.innerHTML=svg(['home','stash','mic','ask','menu'][i]));document.querySelectorAll('.ls-action-icon').forEach((e,i)=>e.innerHTML=svg(['leaf','chart','blend','trend','timer','book'][i]));document.querySelectorAll('#pageDetails .sessionFold>summary').forEach((e,i)=>add(e,['target','eye','flask','book'][i]));document.querySelectorAll('.askPromptGrid .askQuick').forEach((e,i)=>add(e,['target','timer','chart','trend','book'][i]||'ask'));document.querySelectorAll('.rc7-modes button').forEach(e=>add(e,({FLOWER:'leaf',VAPE:'vape',EDIBLE:'timer'})[e.dataset.mode]||'target'));})();
