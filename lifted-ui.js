(()=>{
 const names=['stash','sessions','ask','about','home','sessions','sessions','ask','ask','about','showcase'];
 const ids=['tabStash','tabSessions','tabAsk','tabAbout','tabHome','tabShowcase'];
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
   setActiveTab(names[i]);ids.forEach((id,j)=>by(id).setAttribute('aria-current',names[i]===names[j===5?10:j]?'page':'false'));
   const page=pages.children[i];page.scrollTop=0;
   if(target){const e=by(target);if(e&&page.contains(e)){for(let n=e;n&&n!==page;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;e.scrollIntoView({block:'start'});}}
 }
 scrollToPage=(i)=>navigate(i);
 ids.forEach((id,i)=>by(id).onclick=()=>navigate(i===5?10:i));
 const routes=[1,2,7,8,6,9];document.querySelectorAll('[data-page][data-target]').forEach((b,i)=>b.onclick=()=>navigate(routes[i]));
 for(let i=0;i<10;i++){if(i===4)continue;const h=make('div','ls-section-banner',titles[i]);const subtitles={0:'PERSONAL SPECIMEN LIBRARY',7:'PERSONAL PAIRING STUDIO',8:'PERSONAL EXPERIENCE PROFILE',3:'SETTINGS & DATA'};if(subtitles[i]){h.classList.add('shared-studio-banner');h.textContent=i===3?'MORE':titles[i].toUpperCase();h.append(make('small','studio-subtitle',subtitles[i]));}pages.children[i].prepend(h);}
 const mode=by('sessionMode');const modeRow=make('div','rc7-modes');for(const opt of mode.options){const b=make('button','btn',opt.textContent);b.type='button';b.onclick=()=>{mode.value=opt.value;mode.dispatchEvent(new Event('change',{bubbles:true}));};b.dataset.mode=opt.value;modeRow.append(b);}mode.parentElement.append(modeRow);const syncMode=()=>[...modeRow.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode.value)));mode.addEventListener('change',syncMode);syncMode();
 // Existing save button remains in the capture panel; details route invokes the same handler.
 const save=make('button','btn btnPrimary rc7-link','Save Session');save.type='button';save.onclick=()=>{navigate(1);by('saveSessionBtn').click();};card(5).append(save);
 const stash=document.getElementById('pageStash').querySelector('.card');const list=document.getElementById('stashListWrap');const detail=document.getElementById('stashDetail');const fold=document.createElement('details');fold.className='ls-add';fold.innerHTML='<summary>＋ Add specimen</summary>';let node=stash.querySelector('h2').nextElementSibling;while(node&&node!==detail){const next=node.nextElementSibling;fold.append(node);node=next;}stash.insertBefore(fold,detail);stash.insertBefore(list,fold);
 const observer=new MutationObserver(()=>{fold.hidden=detail.classList.contains("active");});observer.observe(detail,{attributes:true,attributeFilter:["class"]});
 const actions=['◉','◇','◎','↗','◷','▤'];document.querySelectorAll('.lsactions b').forEach((b,i)=>{const span=document.createElement('span');span.className='ls-action-icon';span.textContent=actions[i];b.prepend(span);});
 async function encode(blob){if(!blob)return null;return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve({type:blob.type,base64:String(r.result).split(',')[1]});r.onerror=reject;r.readAsDataURL(blob);});}
 const backup=document.getElementById('fullBackupBtn');backup.onclick=async()=>{backup.disabled=true;try{const sessions=await Promise.all((await dbGetAll()).map(async s=>{const {audioBlob,smellAudioBlob,...rest}=s;return {...rest,audioBackup:await encode(audioBlob),smellAudioBackup:await encode(smellAudioBlob)};}));const payload={version:'V2',exportedAt:new Date().toISOString(),stash:loadStash().map(x=>({...x,photoDataUrl:getStashPhoto(x)})),sessions,edibles:loadEdibles()};const url=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='lifted_states_full_backup_v2.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch(e){console.error(e);alert('Full backup failed. Existing records were not changed.');}finally{backup.disabled=false;}};
 const showcase=make('section','page');showcase.id='pageShowcase';const root=by('aboutShowcase');root.open=true;root.querySelector('summary').remove();showcase.append(root);pages.append(showcase);
 navigate(4);
})();
// RC8 presentation only: inline line icons, no new engine behavior.
(()=>{const paths={home:'M3 10l9-7 9 7v11h-6v-7H9v7H3z',stash:'M4 7h16v14H4z M8 7V3h8v4 M8 12h8 M8 16h8',mic:'M9 3h6v12H9z M5 11v2a7 7 0 0014 0v-2 M12 20v3 M8 23h8',ask:'M3 4h18v13H9l-6 4z M8 9h8 M8 13h5',menu:'M3 6h18 M3 12h18 M3 18h18',leaf:'M12 21V4 M12 16Q2 15 3 6Q12 7 12 16 M12 16Q22 15 21 6Q12 7 12 16',chart:'M4 20V13h4v7 M10 20V8h4v12 M16 20V3h4v17',blend:'M12 3a6 6 0 100 12 6 6 0 000-12 M7 10a6 6 0 100 12 6 6 0 000-12 M17 10a6 6 0 100 12 6 6 0 000-12',trend:'M3 19l6-7 5 3 7-10 M15 5h6v6',timer:'M9 2h6 M12 6a8 8 0 100 16 8 8 0 000-16 M12 9v5l3 2',book:'M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3z',eye:'M2 12Q12 1 22 12Q12 23 2 12 M12 8a4 4 0 100 8 4 4 0 000-8',flask:'M9 3h6 M10 3v7L4 20h16l-6-10V3 M7 15h10',target:'M12 3a9 9 0 100 18 9 9 0 000-18 M12 8a4 4 0 100 8 4 4 0 000-8',vape:'M5 19l12-12 3 3L8 22z M17 4l2-2 M21 6l2-2'};const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;const add=(e,k)=>{const s=document.createElement('span');s.className='rc8-icon';s.setAttribute('aria-hidden','true');s.innerHTML=svg(k);e.prepend(s)};document.querySelectorAll('.ls-nav-icon').forEach((e,i)=>{const k=['home','stash','session','ask','more'][i];if(!k)return;const img=document.createElement('img');img.src='assets/nav-'+k+'-alpha01.webp';img.alt='';img.onerror=()=>{e.innerHTML=svg(['home','stash','mic','ask','menu'][i]);};e.replaceChildren(img);});document.querySelectorAll('.ls-action-icon').forEach((e,i)=>e.innerHTML=svg(['leaf','chart','blend','trend','timer','book'][i]));document.querySelectorAll('#pageDetails .sessionFold>summary').forEach((e,i)=>add(e,['target','eye','flask','book'][i]));document.querySelectorAll('.askPromptGrid .askQuick').forEach((e,i)=>add(e,['target','timer','chart','trend','book'][i]||'ask'));document.querySelectorAll('.rc7-modes button').forEach(e=>add(e,({FLOWER:'leaf',VAPE:'vape',EDIBLE:'timer'})[e.dataset.mode]||'target'));})();

// RC9: move existing controls, never duplicate their IDs or handlers.
(()=>{const q=s=>document.querySelector(s),by=id=>document.getElementById(id);const fold=(nodes,title,parent,before=null)=>{const d=document.createElement('details');d.className='rc9-fold';const h=document.createElement('summary');h.textContent=title;d.append(h);parent.insertBefore(d,before);nodes.forEach(n=>d.append(n));return d;};
const edible=q('#edibleLaneFold .sessionFoldBody'),timer=q('.edibleTimerPanel');const setup=[];for(let n=edible.firstElementChild;n&&n!==timer;n=n.nextElementSibling)setup.push(n);edible.prepend(timer);fold(setup,'Edible details · source, amount & context',edible,timer.nextElementSibling);const read=q('.edibleTimerReadout');timer.insertBefore(read,timer.children[2]);const marks=q('.edibleTimerRow');[...marks.children].forEach((b,i)=>{read.children[i+1].append(b);});marks.remove();
const about=q('#pageAbout .card'),info=q('.aboutList'),footer=q('.aboutFooter');fold([info,footer],'About · privacy & transcription',about);const wipe=by('wipeBtn');fold([wipe],'Delete local data',about);const voice=q('.sessionPrimaryCapture');const transcript=by('transcriptText').closest('.row');const heading=[...voice.querySelectorAll('h2')].find(e=>e.textContent==='TRANSCRIPT');const nodes=[];for(let n=heading;n;n=n.nextElementSibling){nodes.push(n);if(n===transcript)break;}fold(nodes,'Transcript & typed notes',voice,heading);const clear=by('clearSessionsBtn');fold([clear],'Manage saved sessions',voice);const mode=by('sessionMode'),modeRow=q('.rc7-modes');const sync=()=>[...modeRow.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode.value)));new MutationObserver(sync).observe(by('vapeFields'),{attributes:true});
const blend=q('.askBlendZone');const intro=document.createElement('div');intro.className='rc9-blend-intro';intro.innerHTML='<svg viewBox="0 0 80 64" fill="none" stroke-width="2"><circle cx="40" cy="21" r="19" stroke="#dbb85c"/><circle cx="25" cy="40" r="19" stroke="#919e6e"/><circle cx="55" cy="40" r="19" stroke="#a87a96"/></svg><p>Explore a pairing from your recorded stash.</p>';blend.prepend(intro);
})();
// RC10 presentation only.
(()=>{const logo=document.querySelector('.lshero img');if(logo)logo.src='assets/lifted-sigil.svg';const icons={fullBackupBtn:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',exportBtn:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',importBtn:'M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5'};for(const [id,path] of Object.entries(icons)){const e=document.getElementById(id);if(!e)continue;const s=document.createElement('span');s.className='rc10-data-icon';s.setAttribute('aria-hidden','true');s.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;e.prepend(s);}})();
// RC11: compose existing controls into screen-specific groups; preserve handlers.
(()=>{const q=s=>document.querySelector(s),by=id=>document.getElementById(id);const el=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;e.textContent=text||'';return e};const fold=(title,nodes)=>{const d=el('details','rc11-fold');d.append(el('summary','',title));nodes[0].before(d);nodes.forEach(n=>d.append(n));return d};
const session=q('#pageSessions .card'),cons=q('.consumptionPanel'),mode=by('sessionMode'),modeRow=q('.rc7-modes');cons.querySelector('h2').after(modeRow);mode.closest('label').classList.add('rc11-native-mode');fold('Session context',[by('sessionModeNote').closest('label')]);const baseline=q('#pageDetails .sessionFold .grid2');if(baseline&&baseline.contains(by('sleepRow'))){const d=el('details','rc11-fold rc11-baseline');d.append(el('summary','','Pre-session baseline · sleep & mood'),baseline);cons.after(d)}
const voice=q('.sessionPrimaryCapture');const next=[...session.querySelectorAll('.rc7-link')].find(b=>b.textContent.startsWith('Continue'));if(next)voice.after(next);const rec=by('recBtn');rec.textContent='Start voice recording';const row=rec.parentElement;row.classList.add('rc11-record');
const details=q('#pageDetails .card');const labels=[['State capture','Calm / wired · clear / foggy · social / solo'],['Sensory','Visuals, smell and audio'],['Terpenes (perceived)','NP · BG · N · D'],['Session history','Past sessions']];details.querySelectorAll('.sessionFold>summary').forEach((s,i)=>{if(!labels[i])return;[...s.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());const t=el('span','rc11-summary-text');t.append(el('strong','',labels[i][0]),el('small','',labels[i][1]));s.append(t)});
const timer=q('.edibleTimerPanel'),read=q('.edibleTimerReadout'),controls=by('edibleStartBtn').parentElement;read.firstElementChild.after(controls);controls.classList.add('rc11-timer-controls');by('edibleStartBtn').textContent='▶ Start';by('edibleResetBtn').textContent='Reset';
const ask=q('#pageAsk .card'),prompt=q('.askPromptGrid'),input=by('askInput').closest('.row');const intro=el('div','rc11-ask-intro');intro.append(el('div','rc11-bubble','◯'),el('h3','','Ask your data'),el('p','','Explore your saved stash and session observations.'));ask.prepend(intro);prompt.after(input);input.classList.add('rc11-question');by('askInput').placeholder='Ask about your recorded experiences…';
const stash=q('#pageStash .card'),add=q('.ls-add'),list=by('stashListWrap');if(add&&list)stash.insertBefore(add,list);const journal=by('sessionJournal');if(journal)journal.classList.add('rc11-journal');
})();
// RC12: decorative ASK icon.
(()=>{const bubble=document.querySelector('.rc11-bubble');if(bubble)bubble.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M24 5C12 5 5 12 5 22c0 7 4 12 9 15l-3 7 12-5c12 0 20-7 20-17S35 5 24 5Z"/></svg>'})();
// RC13: read-only examples, never inserted into personal storage or ranking.
(()=>{const make=(title,body)=>{const e=document.createElement('aside');e.className='rc13-preview';e.innerHTML='<div class="rc13-tag">ILLUSTRATIVE EXAMPLE · NOT YOUR DATA</div><h3>'+title+'</h3>'+body;return e};const bar=(name,value,max,label)=>`<div class="rc13-metric"><span>${name}</span><strong>${label}</strong></div><div class="rc13-bar"><i style="width:${value/max*100}%"></i></div>`;
const ask=make('What your history can reveal','<p>Compare recorded observations and see the number of sessions behind each result.</p>'+bar('Example specimen A',4,5,'4 of 5 sessions')+bar('Example specimen B',2,5,'2 of 5 sessions')+'<p>Illustration of recorded calm observations, not a prediction. Actual results depend on your own saved sessions.</p>');document.querySelector('.rc11-ask-intro').after(ask);
const values=[64,48,25,58,72],labels=['Uplift','Calm','Sedation','Clarity','Steady'];const blend=make('Blend field preview','<p>See how the existing fingerprint instrument displays a profile.</p><div class="rc13-graph"><div>'+renderFingerprint(values)+'</div><div>'+labels.map((n,i)=>bar(n,values[i],100,values[i]+' / 100')).join('')+'</div></div><p>Illustrative graph inputs only. Not measured chemistry, a recommendation, or a calculated personal result.</p>');document.querySelector('.askBlendZone').after(blend);
})();
// Home mastery: relocate secondary routes without changing their handlers.
(()=>{const home=document.querySelector('#pageHome .lsactions');const buttons=[...home.children];const box=document.createElement('div');box.className='home-secondary';box.setAttribute('aria-label','Additional instruments');box.append(buttons[4],buttons[5]);document.querySelector('#pageAbout .card').prepend(box);})();
;(()=>{const art=[`<path d="M32 53V19M32 39C12 39 8 25 10 14c14 0 22 9 22 25M32 39c20 0 24-14 22-25-14 0-22 9-22 25"/><path stroke="#919e6e" d="M32 25C22 15 28 7 32 4c4 3 10 11 0 21"/>`,`<rect x="7" y="34" width="10" height="22" rx="3"/><rect x="25" y="23" width="10" height="33" rx="3" stroke="#919e6e"/><rect x="43" y="10" width="10" height="46" rx="3" stroke="#85a19c"/><path d="M8 23 24 14 36 17 53 4" stroke="#dbb85c"/>`,`<circle cx="32" cy="21" r="16" stroke="#c79654"/><circle cx="21" cy="40" r="16" stroke="#919e6e"/><circle cx="43" cy="40" r="16" stroke="#a87a96"/>`,`<path d="M7 7v49h50" stroke="#826b9e"/><path d="m10 45 14-15 12 7 19-24m-13 0h13v13"/><circle cx="24" cy="30" r="3" fill="#a87a96"/><circle cx="36" cy="37" r="3" fill="#919e6e"/>`];document.querySelectorAll('#pageHome .lsactions button').forEach((b,i)=>{const label=b.querySelector('b');const icon=label.querySelector('.ls-action-icon');const title=document.createElement('span');title.className='home-instrument-title';title.textContent=label.textContent.trim();icon.innerHTML=`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[i]}</svg>`;label.replaceChildren(icon,title);});})();
// Home review 04: explicit layout regions; illustrative previews only.
(()=>{const previews=[`<path d="M4 30h8l4-12 6 25 7-36 7 46 7-30 5 7h14" stroke="#dbb85c"/><path d="M4 54h58" stroke="#536344"/>`,`<path d="M5 54V8M5 54h57" stroke="#536344"/><rect x="12" y="28" width="10" height="26" rx="2" fill="#919e6e"/><rect x="29" y="13" width="10" height="41" rx="2" fill="#dbb85c"/><rect x="46" y="36" width="10" height="18" rx="2" fill="#85a19c"/>`,`<path d="M33 5 5 54h56Z" stroke="#8c805d"/><path d="M33 5v33M5 54l28-16 28 16" stroke="#8c805d" stroke-dasharray="3 3"/><path d="M33 16 18 45 48 43Z" fill="#c7965444" stroke="#c79654"/><circle cx="33" cy="34" r="4" fill="#c79654"/>`,`<path d="M5 8v46h57" stroke="#625477"/><path d="m7 45 12-10 12 5 13-19 15-8" stroke="#a87a96"/><path d="m7 49 12-4 12-12 13 4 15-15" stroke="#919e6e"/>`];document.querySelectorAll('#pageHome .lsactions button').forEach((b,i)=>{const label=b.querySelector('b'),icon=label.querySelector('.ls-action-icon'),title=label.querySelector('.home-instrument-title'),desc=b.querySelector(':scope > span');const copy=document.createElement('span');copy.className='home04-copy';copy.append(title,desc);const preview=document.createElement('span');preview.className='home04-preview';preview.setAttribute('aria-hidden','true');preview.innerHTML=`<svg viewBox="0 0 66 60" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${previews[i]}</svg><small>PREVIEW</small>`;b.replaceChildren(icon,copy,preview);});})();
(()=>{const hero=document.querySelector('#pageHome .lshero');const banner=document.createElement('img');banner.className='home05-banner';banner.src='assets/home-header05-mobile.webp';banner.alt='Lifted States — Personal Cannabis Observation System';const picture=document.createElement('picture');picture.style.display='contents';const desktop=document.createElement('source');desktop.media='(min-width:1024px)';desktop.srcset='assets/home-panorama05.webp';picture.append(desktop,banner);hero.replaceChildren(picture);document.querySelectorAll('#pageHome .lsactions button').forEach((b,i)=>{const key=['track','tune','blend','learn'][i],icon=b.querySelector('.ls-action-icon'),preview=b.querySelector('.home04-preview');const image=suffix=>{const img=document.createElement('img');img.src=`assets/${key}_${suffix}-alpha02.png`;img.alt='';return img};icon.replaceChildren(image('icon'));const label=document.createElement('small');label.textContent='EXAMPLE';preview.replaceChildren(image('instrument'),label);});})();
// Review 06: read-only Home instruments. No microphone activation or record writes.
(()=>{
 const home=document.querySelector('#pageHome'), cards=[...home.querySelectorAll('.lsactions button')];
 const previews=cards.map(b=>b.querySelector('.home04-preview'));
 previews[2].innerHTML=`<svg viewBox="0 0 140 80" aria-hidden="true"><path d="M70 9 31 62H109Z M70 9V44M31 62 70 44 109 62" fill="none" stroke="#817e65" stroke-width="1"/><path d="M70 24 45 55 94 49Z" fill="#9B778E" fill-opacity=".23" stroke="#D6B363"/><circle cx="70" cy="24" r="3" fill="#D6B363"/><circle cx="45" cy="55" r="3" fill="#A3B184"/><circle cx="94" cy="49" r="3" fill="#B18C9E"/></svg><small>EXAMPLE · NO RESULT</small>`;
 const examples=previews.map(p=>p.innerHTML);
 const show=(i,markup,label)=>{previews[i].innerHTML=markup+'<small>'+label+'</small>';};
 const fallback=(i,label)=>{previews[i].innerHTML=examples[i];previews[i].querySelector('small').textContent=label;};
 const bars=(values,labels,color)=>`<svg viewBox="0 0 140 80" role="img" aria-label="Recorded observations"><path d="M8 8V60H135" fill="none" stroke="#ffffff40"/>${values.map((v,i)=>`<rect x="${15+i*40}" y="${60-48*v}" width="25" height="${48*v}" rx="3" fill="${['#A3B184','#D6B363','#B18C9E'][i]||color}"/><text x="${27+i*40}" y="74" text-anchor="middle" fill="#eee" font-size="9">${labels[i]}</text>`).join('')}</svg>`;
 let serial=0;
 async function refresh(){if(home.hidden)return;const token=++serial;
 const state=mediaRecorder?.state; if(state==='recording'||state==='paused')show(0,`<strong class="home06-status">${state==='recording'?'● Recording':'Ⅱ Paused'}</strong>`,'LIVE STATUS');else fallback(0,'EXAMPLE · IDLE');
 try{const stats=await computePatternStats();if(token!==serial||home.hidden)return;const sessions=stats.sessions||[];const rows=stats.rows||[];
 if(sessions.length){if(state!=='recording'&&state!=='paused')show(0,`<strong class="home06-number">${sessions.length}</strong>`,'SAVED SESSIONS');}
 if(rows.length){const counts=['calm','focus','creative'].map(k=>rows.reduce((a,r)=>a+r[k],0));const total=rows.reduce((a,r)=>a+r.count,0);show(1,bars(counts.map(n=>n/total),['Calm','Focus','Creative'],'#919e6e'),`${total} LOGGED SESSIONS`);}else fallback(1,'EXAMPLE · NO DATA');
 if(sessions.length>=2){const sorted=[...sessions].sort((a,b)=>Number(a.createdAt)-Number(b.createdAt)).slice(-12);const scores=sorted.map(s=>sessionOutcomeScore(s));const max=Math.max(1,...scores.map(Math.abs));const points=scores.map((v,i)=>`${8+i*124/(scores.length-1)},${38-30*v/max}`).join(' ');show(3,`<svg viewBox="0 0 140 80" role="img" aria-label="Recent recorded outcome scores"><path d="M8 8V68H132M8 38H132" stroke="#ffffff30" fill="none"/><polyline points="${points}" stroke="#B18C9E" stroke-width="2.5" fill="none" stroke-linejoin="round"/>${points.split(" ").map(pt=>{const [x,y]=pt.split(",");return `<circle cx="${x}" cy="${y}" r="2.4" fill="#B18C9E"/>`;}).join("")}</svg>`,`${sorted.length} RECENT SCORES`);}else fallback(3,'EXAMPLE · LOW DATA');
 // Only display a blend explicitly generated by the operator; never create one on Home.
 const fingerprint=document.querySelector('#askSuggestionMount .askBlendCard .blendFingerprintDisc svg');if(fingerprint){const clone=fingerprint.cloneNode(true);const prefix='home06-'+token+'-';const ids=[...clone.querySelectorAll('[id]')];for(const el of ids){const old=el.id;el.id=prefix+old;for(const n of clone.querySelectorAll('*'))for(const a of [...n.attributes])if(a.value.includes('#'+old))n.setAttribute(a.name,a.value.replaceAll('#'+old,'#'+el.id));}previews[2].replaceChildren(clone);const label=document.createElement('small');label.textContent='LAST BLEND RESULT';previews[2].append(label);}else fallback(2,'EXAMPLE · NO RESULT');
 }catch(e){if(token!==serial)return;for(let i=1;i<4;i++)fallback(i,'EXAMPLE · DATA UNAVAILABLE');}
 }
 new MutationObserver(refresh).observe(home,{attributes:true,attributeFilter:['hidden']});document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});new MutationObserver(refresh).observe(statusText,{childList:true,subtree:true,characterData:true});refresh();
})();
// Stash review 01: presentation only, existing record and photo handlers retained.
(()=>{
 const page=document.getElementById('pageStash'), panel=page.querySelector('.specimenPanel'), fold=panel.querySelector('.ls-add'), list=document.getElementById('stashListWrap'), detail=document.getElementById('stashDetail');
 const heading=panel.querySelector('h2'); heading.classList.add('stash-redundant-heading');
 const intro=document.createElement('p');intro.className='stash-library-intro';intro.textContent='Your samples. Your photographs. Your observations.';panel.insertBefore(intro,fold);
 fold.querySelector('summary').textContent='+ Add specimen';
 const sync=()=>{const active=detail.classList.contains('active');intro.hidden=active; if(active)page.scrollTop=0;};
 new MutationObserver(sync).observe(detail,{attributes:true,attributeFilter:['class']});
 const title=list.querySelector('h2');title.textContent='Your collection';
 // Use the original perceived-terpene renderer, only where observations exist.
 const decorate=async()=>{const card=detail.querySelector('.stashDetailCard');if(!card||card.querySelector('.stash-perceived-disc'))return;const id=selectedStashId;try{const stats=await computePatternStats();if(id!==selectedStashId||!card.isConnected||card.querySelector('.stash-perceived-disc'))return;const row=stats.rows.find(r=>r.stashId===String(id));if(!row)return;const box=document.createElement('section');box.className='stash-perceived-disc';box.innerHTML='<div><strong>Perceived terpene profile</strong><p>From '+row.count+' linked sessions. Subjective observations, not lab measurements.</p></div>'+terpReadout(row.terpEvidence,100);card.querySelector('.detailBody').prepend(box);}catch(e){console.warn('Stash profile unavailable',e);}};
 new MutationObserver(decorate).observe(document.getElementById('stashDetailBody'),{childList:true});
})();

// NEW SESSION REVIEW 01: presentation only; existing controls and handlers retained.
(()=>{
 const by=id=>document.getElementById(id), page=by('pageSessions'), card=page?.querySelector('.card'); if(!card)return;
 const link=by('sessionStashLink'), tag=by('sessionTag'), context=by('temporalContext'), status=by('statusText'), capture=page.querySelector('.sessionPrimaryCapture');
 const hero=document.createElement('div');hero.className='ns-specimen';hero.innerHTML='<div class="ns-photo"><img alt="Selected specimen photograph" hidden><span>No photograph</span></div><div class="ns-identity"><small>PERSONAL OBSERVATION</small><strong></strong><span class="ns-context"></span><span class="ns-source"></span></div>';
 link.closest('.row').before(hero);
 const img=hero.querySelector('img'), placeholder=hero.querySelector('.ns-photo span');
 const refresh=()=>{let item;try{item=loadStash().find(x=>String(x.id)===link.value)}catch{};let url='';try{url=item?getStashPhoto(item):''}catch{};hero.querySelector('strong').textContent=tag.value.trim()||item?.name||'New observation';hero.querySelector('.ns-source').textContent=item?'Linked stash specimen':'No stash specimen selected';hero.querySelector('.ns-context').textContent=(context.value||temporalPeriod({localHour:new Date().getHours()}))+(context.value?' · manual':' · automatic');hero.dataset.period=context.value||temporalPeriod({localHour:new Date().getHours()});url=by('photoDataUrl').value||url;if(url&&/^data:image\//i.test(url)){if(img.getAttribute('src')!==url){img.hidden=false;placeholder.hidden=true;img.src=url}}else{img.removeAttribute('src');img.hidden=true;placeholder.hidden=false}};
 img.addEventListener('error',()=>{img.hidden=true;placeholder.hidden=false});
 const transcript=by('transcriptText').closest('details');if(transcript){transcript.open=true;transcript.classList.add('ns-transcript');transcript.querySelector('summary').textContent='Live transcript & typed notes';}
 const sync=()=>{capture.dataset.recording=String(by('statusPill').querySelector('.recDot')!==null);refresh()};
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 for(const e of [link,tag,context]){e.addEventListener('change',refresh);e.addEventListener('input',refresh)}
 new MutationObserver(refresh).observe(link,{childList:true});new MutationObserver(sync).observe(by('statusPill'),{subtree:true,childList:true,attributes:true,characterData:true});new MutationObserver(refresh).observe(page,{attributes:true,attributeFilter:['class','hidden']});
 by('sessionUnknownBtn').addEventListener('click',()=>setTimeout(refresh,300));by('saveSessionBtn').addEventListener('click',()=>setTimeout(refresh,300));
 document.addEventListener('visibilitychange',refresh);document.addEventListener('session-photo-change',refresh);refresh();sync();
})();
// SESSION 02: existing session photo storage, shared recording stream, no additional microphone request.
(()=>{
 const by=id=>document.getElementById(id), page=by('pageSessions'), hero=page.querySelector('.ns-specimen'), capture=page.querySelector('.sessionPrimaryCapture');
 if(!hero||!capture)return;
 const photo=by('photoInput'), box=photo.closest('.photoBox'), clear=by('photoClear'), identity=hero.querySelector('.ns-identity');
 const controls=document.createElement('div');controls.className='ns2-photo-controls';
 const camera=photo.closest('label');camera.firstChild.textContent='Take photo ';controls.append(camera);
 const library=document.createElement('label');library.className='btn';library.textContent='Choose photo';const file=document.createElement('input');file.type='file';file.accept='image/*';file.hidden=true;library.append(file);controls.append(library,clear);identity.append(controls);
 file.addEventListener('change',async()=>{const f=file.files?.[0];if(!f)return;try{setPhoto(await compressImageFile(f));}catch(e){alert('That photo could not be loaded on this device.');}finally{file.value='';}});
 // Preserve the original hidden value and preview nodes; avoid a duplicate visible photo panel.
 box.hidden=true;box.style.display='none';
 hero.querySelector('.ns-photo span').textContent='Add photograph (optional)';
 const mic=document.createElement('img');mic.src='assets/nav-session-alpha01.webp';mic.alt='';mic.className='ns2-mic';capture.querySelector('h2').prepend(mic);
 const wave=document.createElement('div');wave.className='ns2-wave';wave.innerHTML='<canvas width="800" height="100" aria-label="Live microphone waveform"></canvas><span role="status">Microphone idle</span>';capture.querySelector('.rc11-record').before(wave);
 const canvas=wave.querySelector('canvas'), label=wave.querySelector('span'), ctx=canvas.getContext('2d');
 const clock=document.createElement('span');clock.className='voice-clock';clock.textContent='00:00';wave.append(clock);
 let ac,source,analyser,frame=0,rec,elapsed=0,last=0,level=.025,history=[],prevState='';
 const timeText=t=>String(Math.floor(t/60000)).padStart(2,'0')+':'+String(Math.floor(t/1000)%60).padStart(2,'0');
 function paint(){const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.strokeStyle='#26392a';ctx.lineWidth=1;for(let i=1;i<6;i++){ctx.beginPath();ctx.moveTo(0,h*i/6);ctx.lineTo(w,h*i/6);ctx.stroke();}ctx.strokeStyle='#65754c';ctx.beginPath();ctx.moveTo(0,h/2);ctx.lineTo(w,h/2);ctx.stroke();const g=ctx.createLinearGradient(0,0,w,0);g.addColorStop(0,'#919e6e');g.addColorStop(.55,'#dbb85c');g.addColorStop(1,'#c79654');ctx.fillStyle=g;ctx.shadowColor='#919e6e';ctx.shadowBlur=7;const step=w/96;history.forEach((v,i)=>{if(v>0)ctx.fillRect((96-history.length+i)*step+1,h/2-v*h*.45,Math.max(1,step-2),v*h*.9);});ctx.shadowBlur=0;}
 canvas.width=800;canvas.height=220;
 window.sessionWaveStop=()=>{cancelAnimationFrame(frame);frame=0;try{source?.disconnect();ac?.close().catch(()=>{});}catch{}ac=source=analyser=rec=null;history=[];elapsed=0;clock.textContent='00:00';wave.dataset.state='idle';paint();label.textContent='Microphone idle';};
 window.sessionWaveStart=(stream,recorder)=>{window.sessionWaveStop();try{const Audio=window.AudioContext||window.webkitAudioContext;ac=new Audio();source=ac.createMediaStreamSource(stream);analyser=ac.createAnalyser();analyser.fftSize=1024;source.connect(analyser);rec=recorder;ac.resume().catch(()=>{});const data=new Float32Array(analyser.fftSize);last=performance.now();level=.025;prevState=rec.state;let lastSample=0;const draw=()=>{if(!rec||rec.state==='inactive'){window.sessionWaveStop();return;}const now=performance.now(),state=rec.state;if(state==='recording'&&prevState==='recording')elapsed+=now-last;last=now;prevState=state;clock.textContent=timeText(elapsed);wave.dataset.state=state;if(state==='paused'){label.textContent='Paused · signal held';}else if(ac.state!=='running'){history=[];paint();label.textContent='Audio visualization unavailable';}else if(now-lastSample>=25){lastSample=now;analyser.getFloatTimeDomainData(data);let sum=0,peak=0;for(const v of data){sum+=v*v;peak=Math.max(peak,Math.abs(v));}const rms=Math.sqrt(sum/data.length);level=Math.max(.012,level*.985,rms);const amplitude=rms<.0015?0:Math.min(1,Math.pow(Math.min(1,peak/Math.max(.035,level*3)),.65));history.push(amplitude);if(history.length>96)history.shift();paint();label.textContent='Live microphone signal';}frame=requestAnimationFrame(draw);};draw();}catch(e){window.sessionWaveStop();label.textContent='Waveform unavailable — recording unaffected';}};paint();
 const paths={FLOWER:'M12 20V10 M12 15Q3 15 4 6Q12 6 12 15 M12 15Q21 15 20 6Q12 6 12 15',VAPE:'M5 20h5l8-8-5-5-8 8z M16 5q-2-3 1-4 M20 8q-2-3 1-4',EDIBLE:'M5 9h14v12H5z M5 9l3-5h8l3 5 M9 14h6 M12 11v6'};
 page.querySelectorAll('.rc7-modes button').forEach(b=>{const i=b.querySelector('.rc8-icon');if(i)i.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[b.dataset.mode]}"/></svg>`;});
})();
// SESSION 03: approved artwork and temporal shortcuts; native controls remain authoritative.
(()=>{const page=document.getElementById('pageSessions'), select=document.getElementById('temporalContext');
for(const b of page.querySelectorAll('.rc7-modes button')){const slot=b.querySelector('.rc8-icon');if(!slot)continue;const img=document.createElement('img');img.alt='';const m=b.dataset.mode.toLowerCase();img.src='assets/session-'+m+'-'+(m==='flower'?'r07':'r06')+'.webp';img.onload=()=>slot.replaceChildren(img);}
const row=document.createElement('div');row.className='ns3-time';row.setAttribute('role','group');row.setAttribute('aria-label','Session time context');const icons=['◷','☀','☼','◒','☾'];[...select.options].forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.period=o.value;b.textContent=icons[i]+' '+(i?o.textContent:'Auto');b.onclick=()=>{select.value=o.value;select.dispatchEvent(new Event('change',{bubbles:true}));};row.append(b)});select.after(row);select.classList.add('ns3-native-time');const sync=()=>[...row.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period===select.value)));select.addEventListener('change',sync);new MutationObserver(sync).observe(page,{attributes:true,attributeFilter:['hidden','class']});sync();
const rec=document.getElementById('recBtn');rec.insertAdjacentHTML('afterbegin','<svg class="ns3-rec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/></svg> ');
})();
// Details R01: read-only instrument previews; original controls and save remain authoritative.
(()=>{
 const page=document.getElementById('pageDetails'), card=page.querySelector('.card'), folds=[...card.querySelectorAll(':scope > .sessionFold')];
 const paths=['<circle cx="32" cy="32" r="24"/><circle cx="32" cy="32" r="15"/><circle cx="32" cy="32" r="6"/><path d="M32 2v9M32 53v9M2 32h9M53 32h9"/>','<path d="M3 32Q32 0 61 32Q32 64 3 32Z"/><circle cx="32" cy="32" r="13"/><circle cx="32" cy="32" r="5" fill="currentColor"/>','<circle cx="32" cy="32" r="25"/><circle cx="32" cy="32" r="7"/>'+Array.from({length:6},(_,i)=>`<path d="M32 25V10" transform="rotate(${i*60} 32 32)" stroke="${['#a87a96','#c79654','#c79654','#919e6e','#85a19c','#919e6e'][i]}"/>`).join(''),'<path d="M8 10Q22 6 32 15Q42 6 56 10V53Q42 49 32 57Q22 49 8 53Z M32 15V57 M15 22h10M15 30h10M39 22h10M39 30h10"/>'];
 const previews=folds.map((f,i)=>{const s=f.querySelector('summary');s.classList.add('sd-summary');const icon=s.querySelector('.rc8-icon');icon.innerHTML=`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[i]}</svg>`;const p=document.createElement('span');p.className='sd-preview';s.append(p);return p;});
 const entry=[...document.querySelectorAll('#pageSessions .rc7-link')].find(b=>b.textContent.includes('Continue to session details'));const save=document.getElementById('saveSessionBtn');if(entry&&save){entry.textContent='Session Details · Optional observations →';entry.classList.add('sd-entry');save.before(entry);}
 const back=[...card.querySelectorAll('.rc7-link')].find(b=>b.textContent.includes('Back to session'));if(back)back.textContent='← Back to session';
 const axes=['snapshotCalmWired','snapshotClearFoggy','snapshotSocialSolo'];const names=['Calm / Wired','Clear / Foggy','Social / Solo'];const touched=new Set();
 axes.forEach(id=>document.getElementById(id).addEventListener('input',()=>touched.add(id)));document.getElementById('snapshotResetBtn').addEventListener('click',()=>touched.clear());const originalReset=resetFeelingSnapshot;resetFeelingSnapshot=function(){originalReset();touched.clear();};
 function refresh(){const example=!touched.size;previews[0].classList.toggle('sd-example',example);previews[0].innerHTML=axes.map((id,i)=>`<span class="sd-axis"><small>${names[i]}</small><span class="sd-track">${example?`<b style="left:${[25,65,40][i]}%"></b>`:touched.has(id)?`<i style="left:${(Number(document.getElementById(id).value)+5)*10}%"></i>`:''}</span></span>`).join('')+`<small>${example?'EXAMPLE · not your data':'Current controls'}</small>`;
 const draft=Object.fromEntries(['visualGaugeFrost','visualGaugeDensity','visualGaugeHairs','passiveSmellIntensity','activatedSmellIntensity'].map(k=>[k,readCheckedValue(k)]));draft.rate=document.getElementById('rateScore').value;const has=Object.values(draft).some(Boolean);previews[1].classList.toggle('sd-example',!has);previews[1].innerHTML=(has?(buildFingerprintMarkup(draft)||'<small>No positive levels recorded</small>'):buildFingerprintMarkup({visualGaugeFrost:'HEAVY',visualGaugeDensity:'STRONG',visualGaugeHairs:'NOTICEABLE',passiveSmellIntensity:'LIGHT',activatedSmellIntensity:'LOUD',rate:4}))+`<small>${has?'Current observations':'EXAMPLE · not your data'}</small>`;
 const terp=readTerpenePresence();const scores=Object.fromEntries(Object.entries(terp).map(([k,v])=>[k,terpPresenceScore(v)]));const hasTerp=Object.values(terp).some(Boolean);previews[2].classList.toggle('sd-example',!hasTerp);previews[2].innerHTML=buildTerpDiscSvg(hasTerp?scores:Object.fromEntries(TERPENES.map((t,i)=>[t.key,[.66,.33,1,.66,.33,1][i]])),96)+`<small>${hasTerp?'Current perceptions · not lab data':'EXAMPLE · not your data'}</small>`;}
 let seq=0;async function history(){const n=++seq;try{const rows=(await dbGetAll()).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));if(n!==seq)return;previews[3].replaceChildren();const count=document.createElement('strong');count.textContent=rows.length+' saved sessions';previews[3].append(count);rows.slice(0,3).forEach(s=>{const e=document.createElement('small');e.textContent=(s.tag||s.stashName||'Session')+' · '+fmtTime(s.createdAt);previews[3].append(e);});}catch{if(n===seq)previews[3].textContent='History unavailable';}}
 const update=()=>queueMicrotask(refresh);page.addEventListener('input',update);page.addEventListener('change',update);page.addEventListener('click',update);new MutationObserver(()=>{if(!page.hidden){refresh();history();}}).observe(page,{attributes:true,attributeFilter:['hidden']});refresh();
})();
// R02: prominent entry and existing mode-specific context, no new record fields.
(()=>{const page=document.getElementById('pageSessions'),entry=page.querySelector('.sd-entry'),mode=document.getElementById('sessionMode'),cons=page.querySelector('.consumptionPanel'),context=cons.querySelector('.rc11-fold');
const art='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="#c79654" stroke-width="2"/>'+['#a87a96','#c79654','#c79654','#919e6e','#85a19c','#919e6e'].map((c,i)=>`<path d="M32 32V10" transform="rotate(${i*60} 32 32)" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`).join('')+'<circle cx="32" cy="32" r="6" fill="#c79654"/></svg>';
const decorate=b=>{b.innerHTML=art+'<span><strong>SESSION DETAILS</strong><small>Personal Sensory Studio</small><small>Optional · State, sensory &amp; terpenes</small></span><b aria-hidden="true">›</b>';};decorate(entry);const top=entry.cloneNode(true);top.classList.add('sd-entry-top');top.onclick=()=>entry.click();page.querySelector('.ns-specimen').after(top);
const panel=document.createElement('div');panel.className='sd-mode-context';const title=document.createElement('strong');const text=document.createElement('span');const edible=document.createElement('button');edible.type='button';edible.className='btn';edible.textContent='Open edible session instruments →';const route=[...page.querySelectorAll('.rc7-link')].find(b=>b.textContent.includes('Edible session'));edible.onclick=()=>route.click();panel.append(title,text,edible);context.before(panel);
function sync(){const m=mode.value;title.textContent=({FLOWER:'Flower context',VAPE:'Vape context',EDIBLE:'Edible context'})[m];text.textContent=m==='FLOWER'?'Use the selected specimen and optional session notes.':m==='VAPE'?'Optional profile, hardware and session notes.':'Optional session notes or the existing edible timeline.';edible.hidden=m!=='EDIBLE';context.open=true;}
mode.addEventListener('change',sync);new MutationObserver(()=>{if(title.textContent!==({FLOWER:'Flower context',VAPE:'Vape context',EDIBLE:'Edible context'})[mode.value])sync();}).observe(document.getElementById('vapeFields'),{attributes:true,attributeFilter:['class']});sync();})();
// ASK R01: preserve shared result mount and existing handlers.
(()=>{const page=document.getElementById('pageAsk'),card=page.querySelector('.card'),by=id=>document.getElementById(id),result=by('askReply').parentElement,question=by('askInput').closest('.row'),actions=by('askBtn').parentElement,quick=card.querySelector('.askPromptGrid'),example=card.querySelector('.rc13-preview'),profile=by('temporalAsk');
const banner=page.querySelector('.ls-section-banner');if(banner){banner.classList.add('ask01-banner');banner.replaceChildren(document.createTextNode('ASK'));const sub=document.createElement('small');sub.textContent='PERSONAL INTELLIGENCE STUDIO';banner.append(sub);}
const intro=card.querySelector('.rc11-ask-intro');if(intro)intro.remove();const consoleBox=document.createElement('div');consoleBox.className='ask01-console';const title=document.createElement('h2');title.textContent='ASK YOUR DATA';consoleBox.append(title,question,actions);card.prepend(consoleBox);const voice=by('askVoiceStart');voice.replaceChildren();const mic=document.createElement('img');mic.src='assets/track_icon-alpha02.png';mic.alt='';voice.append(mic,document.createTextNode('Speak question'));const heading=document.createElement('div');heading.className='ask01-ack';heading.setAttribute('role','status');result.prepend(heading);const evidence=document.createElement('div');evidence.className='ask01-evidence';by('askReply').after(evidence);by('askReply').setAttribute('aria-live','polite');
const place=()=>{if(!page.hidden&&result.parentElement===card&&consoleBox.nextElementSibling!==result)consoleBox.after(result);};place();new MutationObserver(place).observe(card,{childList:true});new MutationObserver(place).observe(page,{attributes:true,attributeFilter:['hidden']});
let period='';const highlight=()=>profile.querySelectorAll('.temporalCard').forEach(c=>{c.classList.toggle('ask01-match',!!period&&c.dataset.period===period);});new MutationObserver(highlight).observe(profile,{childList:true});document.addEventListener('ls-ask-question',e=>{period=e.detail.period;heading.textContent='QUESTION RECEIVED · '+e.detail.question;evidence.replaceChildren();highlight();if(!page.hidden){place();result.scrollIntoView({block:'nearest',behavior:'auto'});}});document.addEventListener('ls-ask-temporal',e=>{if(e.detail.period!==period)return;const rows=e.detail.rows;if(!rows.length)return;for(const r of rows){const panel=document.createElement('div');panel.className='ask01-row';const photo=r.item&&getStashPhoto(r.item);if(photo){const img=document.createElement('img');img.src=photo;img.alt=r.name;panel.append(img);}const text=document.createElement('div');const name=document.createElement('strong');name.textContent=r.name;const count=document.createElement('p');count.textContent=r.count+' recorded session(s)'+(r.count===1?' · limited history':'');const bar=document.createElement('div');bar.className='ask01-bar';const fill=document.createElement('i');fill.style.width=(100*r.count/rows.reduce((a,b)=>a+b.count,0))+'%';bar.append(fill);text.append(name,count,bar);panel.append(text);evidence.append(panel);}});
const art=['<circle cx="24" cy="24" r="17"/><path d="m18 30 5-13 8-3-5 13z"/>','<path d="M33 6a19 19 0 1 0 9 29A19 19 0 0 1 33 6Z"/>','<path d="M4 24h8l5-12 8 24 6-12h13"/>','<path d="M5 12h9l20 24h9m-9-24h9v9m-38 15h9l20-24m0 24h9v-9"/>','<path d="m4 15 20-10 20 10-20 10zM4 24l20 10 20-10M4 33l20 10 20-10"/>'];quick.querySelectorAll('button').forEach((b,i)=>{const label=b.textContent.trim();b.innerHTML=`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[i]}</svg>`;b.append(document.createTextNode(label));});card.querySelectorAll('.rc7-link').forEach((b,i)=>{const img=document.createElement('img');img.src='assets/'+(b.textContent.includes('Blend')?'blend':'learn')+'_icon-alpha02.png';img.alt='';b.prepend(img);});if(example)card.append(example);card.append(profile);card.querySelectorAll(':scope > .rc7-link').forEach(b=>card.append(b));card.querySelectorAll(':scope > .divider').forEach(d=>d.hidden=true);})();

/* ASK R02: approved artwork; retain button nodes and handlers. */
(()=>{const names=['guide','sleep','steady','different','all'];document.querySelectorAll('#pageAsk .askPromptGrid .askQuick').forEach((b,i)=>{if(!names[i])return;const old=b.querySelector('svg');if(!old)return;const img=document.createElement('img');img.className='ask02-art';img.alt='';img.src='assets/ask-'+names[i]+'-r04.webp';img.onerror=()=>img.replaceWith(old);old.replaceWith(img);});})();

// MORE presentation: reuse approved artwork, preserve original controls and handlers.
(()=>{const page=document.getElementById('pageAbout');const card=page.querySelector('.card');const art=(parent,file)=>{const img=document.createElement('img');img.className='more-art';img.src='assets/'+file;img.alt='';img.setAttribute('aria-hidden','true');parent.prepend(img);};const tiles=card.querySelectorAll('.home-secondary button');tiles.forEach((b,i)=>{b.querySelector('.ls-action-icon')?.remove();const copy=document.createElement('span');copy.className='more-copy';while(b.firstChild)copy.append(b.firstChild);b.append(copy);art(b,i===0?'session-edible-r06.webp':'learn_icon-alpha02.png');});card.querySelectorAll(':scope > .rc7-link').forEach(b=>{const t=b.textContent.toLowerCase();art(b,t.includes('blend')?'blend_icon-alpha02.png':'learn_icon-alpha02.png');});const heading=card.querySelector(':scope > h2');if(heading)heading.textContent='DATA & BACKUP';const label=card.querySelector('label:has(#importJsonInput)');if(label){const span=document.createElement('span');span.className='rc10-data-icon';span.setAttribute('aria-hidden','true');span.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/></svg>';label.prepend(span);}})();

// MORE R02: explicit release marker and idempotent header repair.
(()=>{const page=document.getElementById('pageAbout');const banner=page.querySelector('.ls-section-banner');if(banner){banner.classList.add('shared-studio-banner');banner.replaceChildren(document.createTextNode('MORE'));const sub=document.createElement('small');sub.textContent='SETTINGS & DATA';banner.append(sub);}const h=page.querySelector('.card > h2');if(h){h.textContent='DATA & BACKUP';const rev=document.createElement('small');rev.textContent=' · R02';rev.style.fontSize='10px';h.append(rev);}})();

// ABOUT R01: isolated illustrative instruments; no personal records or writes.
(()=>{const root=document.getElementById('aboutShowcase');if(!root)return;const fp=root.querySelector('[data-ab-demo="fingerprint"]');const terp=root.querySelector('[data-ab-demo="terpenes"]');try{fp.innerHTML=buildFingerprintMarkup({visualGaugeFrost:'HEAVY',visualGaugeDensity:'STRONG',visualGaugeHairs:'NOTICEABLE',passiveSmellIntensity:'LIGHT',activatedSmellIntensity:'LOUD',rate:4});}catch(e){fp.textContent='Fingerprint preview unavailable';}try{terp.innerHTML=buildTerpDiscSvg(Object.fromEntries(TERPENES.map((t,i)=>[t.key,[.66,.33,1,.66,.33,1][i]])),160);}catch(e){terp.textContent='Terpene preview unavailable';}})();

// UNKNOWN R02: neutral guidance; no record mutation.
(()=>{const note=(id,copy)=>{const b=document.getElementById(id);if(!b)return;const n=document.createElement('p');n.className='unknown-principle';n.textContent=copy;b.after(n);};note('stashUnknownBtn','A strain name is optional. Give an unknown specimen its own identity.');note('sessionUnknownBtn','No strain name needed. Record your own observations.');const add=(id,copy)=>{const p=document.getElementById(id);const c=p?.querySelector('.card');if(!c)return;const n=document.createElement('p');n.className='unknown-principle';n.textContent=copy;c.prepend(n);};add('pageAsk','Named and unknown specimens can contribute to your recorded history.');add('pagePatterns','Patterns reflect recorded observations, not strain labels.');add('pageBlend','Profiles depend on recorded observations, not a recognized strain name.');})();

// ABOUT R05: isolated exhibition; one animation clock, no personal data.
(()=>{
const root=document.getElementById('aboutShowcase');if(!root)return;
const grid=root.querySelector('.ab-demo').parentElement;const cards=[];
const art=n=>`<img class="ex-art" src="assets/${n}" alt="">`;
const svg=b=>`<svg viewBox="0 0 320 150" aria-hidden="true">${b}</svg>`;
const card=(name,body,copy,update)=>{const a=document.createElement('article');a.className='ab-demo ex-card';a.innerHTML=`<h3>${name}</h3><div class="ex-stage">${body}</div><p>${copy}</p><small>ILLUSTRATIVE EXAMPLE · NOT YOUR DATA</small>`;grid.append(a);cards.push({a,update});return a;};
grid.replaceChildren();
const fp=card('PERSONAL FINGERPRINT','<div class="ex-fp"></div>','Recorded characteristics form a personal fingerprint.',(a,t)=>{a.querySelectorAll('.fpBar.on').forEach((e,i)=>e.style.opacity=t>i*.025?1:.18);});
fp.querySelector('.ex-fp').innerHTML=buildFingerprintMarkup({visualGaugeFrost:'HEAVY',visualGaugeDensity:'STRONG',visualGaugeHairs:'NOTICEABLE',passiveSmellIntensity:'LIGHT',activatedSmellIntensity:'LOUD',rate:4});
const terp=card('PERCEIVED TERPENES','<div class="ex-disc"></div><div class="ex-legend">'+TERPENES.map(x=>`<span style="color:rgb(${x.hue})">● ${x.name}</span>`).join('')+'</div>','Subjective sensory observations, not laboratory measurements.',(a,t)=>a.querySelectorAll('.ex-disc path,.ex-disc line').forEach((e,i)=>e.style.opacity=t>i*.018?1:.15));
terp.querySelector('.ex-disc').innerHTML=terpReadout(terpEvidence([{terpenes:Object.fromEntries(TERPENES.map((x,i)=>[x.key,['NOTICEABLE','BACKGROUND','DOMINANT','NOTICEABLE','NOT_PRESENT',''][i]]))}]),120);
const tri=svg('<path d="M160 12L45 137H275Z" fill="none" stroke="#8a805a"/>'+[.25,.5,.75].map(k=>`<path d="M160 ${12+83*k}L${45+115*k} ${137-42*k}H${275-115*k}Z" fill="none" stroke="#495541"/>`).join('')+'<polygon class="ex-a" fill="#919e6e33" stroke="#919e6e" stroke-width="2"/><polygon class="ex-b" fill="#a87a9633" stroke="#a87a96" stroke-width="2"/><polygon class="ex-mix" fill="#c7965444" stroke="#c79654" stroke-width="3"/>');
card('BLEND PROFILE',art('blend_icon-alpha02.png')+tri+'<div class="ex-read">Example A + Example B</div>','Illustrative profile convergence, not a calculated blend.',(a,t)=>{let k=Math.min(1,t*1.8),v=Math.sin(t*Math.PI*2)*12;let A=[160,25+v,75,115,220,100],B=[160,65,100,125,265,125-v];for(const [c,p] of [['a',A],['b',B],['mix',A.map((x,i)=>x+(B[i]-x)*k*.5)]])a.querySelector('.ex-'+c).setAttribute('points',p.join(' '));a.querySelector('.ex-read').textContent=`Example profile convergence · ${Math.round(k*100)}% of demonstration`;});
card('MY DAILY PROFILE','<div class="ex-periods">'+['☀ AM','☼ MID-DAY','◒ PM','☾ NIGHT/SLEEP'].map((x,i)=>`<div style="--accent:${['#c79654','#919e6e','#c79654','#a87a96'][i]}"><b>${x}</b><strong>UNKNOWN 00${i+1}</strong><small>${i+1} example sessions</small></div>`).join('')+'</div>','Frequency of recorded specimens, not effectiveness.',(a,t)=>a.querySelectorAll('.ex-periods>div').forEach((e,i)=>e.classList.toggle('lit',i===Math.min(3,Math.floor(t*4)))));
card('TRACK · VOICE CAPTURE',art('track_icon-alpha02.png')+svg(Array.from({length:55},(_,i)=>`<rect x="${8+i*5.5}" y="70" width="3" height="10" rx="1.5" fill="${i%3?'#919e6e':'#c79654'}"/>`).join(''))+'<div class="ex-read"></div>','Simulated recording. Microphone is not active.',(a,t)=>{a.querySelectorAll('rect').forEach((e,i)=>{let h=5+70*Math.abs(Math.sin(i*.47+t*40)*Math.cos(i*.19-t*20));e.setAttribute('height',h);e.setAttribute('y',75-h/2);});a.querySelector('.ex-read').textContent='00:'+String(Math.floor(t*12)).padStart(2,'0')+' · Example voice observation';});
card('TUNE · PERSONAL OBSERVATIONS','<div class="ex-dial">'+art('tune_icon-alpha02.png')+'<i></i></div><div class="ex-bars">'+['Calm / Wired','Clear / Foggy','Social / Solo'].map(x=>`<label>${x}<span><i></i></span></label>`).join('')+'</div>','Illustrative movement through observation dimensions.',(a,t)=>{a.querySelector('.ex-dial i').style.transform=`rotate(${Math.sin(t*6.28)*85}deg)`;a.querySelectorAll('.ex-bars i').forEach((e,i)=>e.style.width=(50+35*Math.sin(t*6.28+i))+'%');});
card('ASK · QUESTION TO ANSWER',art('nav-ask-alpha01.webp')+'<div class="ex-steps"><div>What have I logged at night?</div><div>Example transcript accepted</div><div>UNKNOWN 001 · 3 example sessions</div></div>','Simulated question and historical answer.',(a,t)=>a.querySelectorAll('.ex-steps>div').forEach((e,i)=>e.classList.toggle('lit',t>i*.18)));
const pts=[[15,110],[65,85],[115,96],[165,48],[215,65],[265,25],[305,42]];
card('LEARN · PERSONAL PATTERNS',art('learn_icon-alpha02.png')+svg('<path d="M15 25H305M15 65H305M15 105H305" stroke="#53604d" stroke-dasharray="4 5"/><polyline fill="none" stroke="#919e6e" stroke-width="3"/>'+pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#c79654"/>`).join(''))+'<div class="ex-read"></div>','Example observations accumulate into a history.',(a,t)=>{let n=Math.min(7,1+Math.floor(t*10));a.querySelector('polyline').setAttribute('points',pts.slice(0,n).map(p=>p.join(',')).join(' '));a.querySelectorAll('circle').forEach((e,i)=>e.style.opacity=i<n?1:.15);a.querySelector('.ex-read').textContent=n+' example observations';});
card('EDIBLES · OBSERVATION TIMELINE',art('session-edible-r06.webp')+'<div class="ex-timeline"><i></i>'+['Start','Note 1','Note 2','Note 3'].map(x=>`<span>${x}</span>`).join('')+'</div><div class="ex-read"></div>','Recorded observation points, not predicted onset or duration.',(a,t)=>{a.querySelector('.ex-timeline i').style.width=Math.min(100,t*140)+'%';let n=Math.min(3,Math.floor(t*5));a.querySelectorAll('.ex-timeline span').forEach((e,i)=>e.classList.toggle('lit',i<=n));a.querySelector('.ex-read').textContent=['Example session started','First observation recorded','Second observation recorded','Third observation recorded'][n];});
card('UNKNOWN · OBSERVATIONAL IDENTITY',art('nav-stash-alpha01.webp')+'<div class="ex-steps"><div>UNKNOWN 001 · no strain name</div><div>Frost · Density · Aroma</div><div>'+buildFingerprintMarkup({visualGaugeFrost:'HEAVY',visualGaugeDensity:'STRONG',visualGaugeHairs:'NOTICEABLE',rate:4})+'</div><div>Identity through observation</div></div>','Let the plant and the user decide together.',(a,t)=>a.querySelectorAll('.ex-steps>div').forEach((e,i)=>e.classList.toggle('lit',t>i*.16)));
const control=document.createElement('button');control.className='btn ex-control';control.type='button';grid.before(control);const motion=matchMedia('(prefers-reduced-motion: reduce)');let playing=!motion.matches;const visible=new Set();const sync=()=>{control.textContent=playing?'R05 · Pause exhibition':'R05 · Play exhibition';control.setAttribute('aria-pressed',String(playing));};control.onclick=()=>{playing=!playing;sync();};sync();
const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);}),{threshold:0});cards.forEach(c=>{observer.observe(c.a);c.update(c.a,.85);});let last=0;function tick(now){requestAnimationFrame(tick);if(!playing||document.hidden||now-last<65)return;last=now;for(const c of cards){if(!visible.has(c.a))continue;const t=(now%12000)/12000;c.update(c.a,t);c.a.style.setProperty('--pulse',String(.5+.5*Math.sin(t*6.28)));}}requestAnimationFrame(tick);
})();

// Constellation R01: read-only map of recorded mood-tag frequencies.
(()=>{
const page=document.getElementById('pagePatterns');if(!page)return;
const panel=document.createElement('section');panel.className='constellation-panel starmap-panel';panel.innerHTML='<h2>MY STAR MAP</h2><p class="constellation-key">Your stash, charted by how it lands. Each strain is a star; its descriptor is the mood tag you give it most.</p><div class="constellation-sky"></div><div class="constellation-detail" aria-live="polite">Tap a star to see its recorded sessions.</div><div class="constellation-list"></div><button type="button" class="btn constellation-refresh">Refresh map</button>';
page.querySelector('.card').prepend(panel);
const sky=panel.querySelector('.constellation-sky'),detail=panel.querySelector('.constellation-detail'),list=panel.querySelector('.constellation-list');let generation=0,exampleMode=false;
const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text||'';if(cls)n.className=cls;return n;};
const svg=(tag,attrs)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
async function refresh(){const token=++generation;sky.textContent='Loading recorded observations…';list.replaceChildren();detail.textContent='Select a specimen to explore its observations.';try{
const sessions=exampleMode?Array.from({length:12},(_,i)=>({id:'demo'+i,stashId:'demo'+Math.floor(i/4),mood:i<4?['CALM',...(i<2?['CLEAR']:[])]:i<8?['CALM',...(i<6?['CLEAR']:[])]:['CLEAR',...(i===8?['CALM']:[])]} )):(await computePatternStats()).sessions;if(token!==generation)return;const stash=exampleMode?[{id:'demo0',name:'UNKNOWN 001'},{id:'demo1',name:'Example B'},{id:'demo2',name:'Example C'}]:loadStash(),groups=new Map(stash.map(s=>[String(s.id),{name:s.name||'UNKNOWN',specimen:s,records:[]} ]));
for(const s of sessions){const id=String(s.stashId||'');const tag=String(s.tag||'').trim();const key=id|| (tag?'tag:'+tag.toUpperCase():'unlinked:'+String(s.id));if(!groups.has(key))groups.set(key,{name:stashLabelForSession(s)||'UNKNOWN',records:[]});groups.get(key).records.push(s);}
const rows=[...groups.values()].map(r=>{const observed=r.records.filter(s=>Array.isArray(s.mood)&&s.mood.length);const n=observed.length;const moods={};observed.forEach(s=>s.mood.forEach(m=>{moods[m]=(moods[m]||0)+1;}));const sorted=Object.entries(moods).sort((a,b)=>b[1]-a[1]);const topMood=sorted.length?sorted[0][0].replace(/_/g,' '):(r.records.length?'UNCHARTED':'NEW');return {...r,n,topMood,calm:n?observed.filter(s=>includesAny(s.mood,['CALM','MELLOW'])).length/n:0.5,focus:n?observed.filter(s=>includesAny(s.mood,['FOCUSED','CLEAR'])).length/n:0.5};});
const mapped=rows.filter(r=>r.n);sky.replaceChildren();const graph=svg('svg',{viewBox:'0 0 640 360',role:'img','aria-label':'Map of recorded calm and focus tag frequencies; specimen selection also available below'});sky.append(graph);
for(let i=0;i<95;i++){const x=(i*137.51)%640,y=(i*97.31)%360;graph.append(svg('circle',{cx:x,cy:y,r:i%11===0?1.6:.65,fill:'#85a19c',opacity:.18+(i%5)*.09}));}
for(let i=0;i<=4;i++){graph.append(svg('path',{d:`M60 ${40+i*70}H580 M${60+i*130} 40V320`,stroke:'#85a19c',opacity:'.13',fill:'none'}));}
const pos=r=>[60+r.calm*520,320-r.focus*280];for(let i=0;i<mapped.length;i++)for(let j=i+1;j<mapped.length;j++){const a=mapped[i],b=mapped[j];if(a.n<2||b.n<2||Math.hypot(a.calm-b.calm,a.focus-b.focus)>.25)continue;const [x1,y1]=pos(a),[x2,y2]=pos(b);graph.append(svg('line',{x1,y1,x2,y2,stroke:'#a87a96',opacity:'.45'}));}
function select(r){detail.replaceChildren(el('h3',r.name),el('p',`${r.records.length} recorded sessions · ${r.n} with mood tags`));const photo=(!exampleMode&&getStashPhoto(r.specimen))||r.records.slice().reverse().find(s=>s.photoDataUrl)?.photoDataUrl;if(photo&&/^data:image\/(jpeg|png|webp|gif);base64,/i.test(photo)){const img=el('img');img.src=photo;img.alt='Recorded specimen photograph';detail.append(img);}detail.append(el('p',r.n?`Calm tags: ${Math.round(r.calm*100)}% · Focus tags: ${Math.round(r.focus*100)}% of tagged sessions`:'Unmapped: no recorded mood tags.'));const related=mapped.filter(x=>x!==r&&x.n>=2&&r.n>=2&&Math.hypot(x.calm-r.calm,x.focus-r.focus)<=.25);detail.append(el('p',related.length?'Nearby recorded profiles: '+related.map(x=>`${x.name} (${Math.round(100*(1-Math.hypot(x.calm-r.calm,x.focus-r.focus)/Math.SQRT2))}% similarity; ${x.n} tagged sessions)`).join(', '):'No supported nearby profiles on these two axes.'));if(r.n===1)detail.append(el('p','One tagged session only; not an established pattern.'));if(!exampleMode&&r.records.length){const fp=el('div');fp.innerHTML=buildFingerprintMarkup(r.records[r.records.length-1]);detail.append(el('p','Recorded session fingerprint'),fp);}}
const occupied=new Map();for(let idx=0;idx<rows.length;idx++){const r=rows[idx];const b=el('button',`${r.name} · ${r.records.length} sessions${r.n?'':' · uncharted'}`,'btn');b.type='button';b.onclick=()=>select(r);list.append(b);if(r.calm===null||r.focus===null){r.calm=0.5;r.focus=0.5;}const hashSeed=(r.name||'').split('').reduce((a,c)=>a+c.charCodeAt(0),0);const jitterX=((hashSeed*37)%100)/100*0.3-0.15;const jitterY=((hashSeed*71)%100)/100*0.3-0.15;if(!r.n){r.calm=Math.max(0.1,Math.min(0.9,0.5+jitterX));r.focus=Math.max(0.1,Math.min(0.9,0.5+jitterY));}const [x,y]=pos(r);const key=Math.round(x/40)+','+Math.round(y/40);const overlap=occupied.get(key)||0;occupied.set(key,overlap+1);const starRadius=Math.min(12,5+(r.n||1));const pulseDelay=(idx*0.37)%3;const star=svg('circle',{cx:x,cy:y,r:starRadius,fill:r.n?'#f3e3b8':'#8ba3b8',class:'constellation-star starmap-star',tabindex:'0',role:'button','aria-label':r.name,'data-pulse':String(pulseDelay),'opacity':r.n?'1':'0.55'});const title=svg('title',{});title.textContent=r.name;star.append(title);star.onclick=()=>{const same=mapped.filter(t=>pos(t).join(',')===pos(r).join(','));select(r);if(same.length>1){detail.append(el('p','Shared location: choose a specimen below.'));same.forEach(t=>{const b=el('button',t.name,'btn');b.onclick=()=>select(t);detail.append(b);});}};star.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();star.onclick();}};graph.append(star);const nameLabel=svg('text',{x,y:y-starRadius-7,fill:r.n?'#eee5ce':'#b8c5d6','font-size':'11','text-anchor':'middle','font-family':'Georgia,serif','letter-spacing':'.08em','class':'starmap-name-label','opacity':r.n?'1':'0.75'});nameLabel.textContent=r.name.toUpperCase();graph.append(nameLabel);const descLabel=svg('text',{x,y:y+starRadius+14,fill:r.n?'#c79654':'#6e7a90','font-size':'8','text-anchor':'middle','font-family':'Georgia,serif','letter-spacing':'.22em','class':'starmap-desc-label'});descLabel.textContent=r.topMood.toUpperCase();graph.append(descLabel);}
if(exampleMode&&mapped.length)select(mapped[0]);if(!mapped.length)sky.append(el('p','Your constellation will appear after you record mood-tagged sessions.'));if(!rows.length)list.append(el('p','No specimens recorded yet.'));}catch(e){if(token===generation)sky.textContent='Recorded observations unavailable. Try Refresh constellation.';}}
const atlas=document.createElement('section');atlas.className='atlas-example';atlas.innerHTML='<h3>EXAMPLE CONSTELLATION</h3><p class="atlas-kicker">ILLUSTRATIVE HISTORY · NOT YOUR DATA</p><div class="atlas-demo-sky"></div><label>Inspect example specimen <select class="atlas-select"></select></label><div class="atlas-inspect" aria-live="polite"></div><details><summary>How to read the math</summary><p>Each axis = matching mood-tagged sessions ÷ sessions with mood tags × 100. Similarity = 100 × (1 − distance / √2), using frequencies from 0 to 1. Lines require at least two tagged sessions per specimen and distance ≤ 0.25. Similarity is not identity or a prediction.</p></details>';
const personal=el('div','','atlas-personal');const grid=el('div','','atlas-grid');panel.insertBefore(grid,sky);grid.append(personal,atlas);personal.append(el('h3','YOUR CONSTELLATION'),sky,detail,list,panel.querySelector('.constellation-refresh'));
const demo=[['UNKNOWN 001',18,15,12],['Pine Lotus',20,16,15],['Citrus Haze',16,12,14],['UNKNOWN 002',12,3,9],['Evening Cloud',20,17,3],['Amber Field',15,12,2],['Forest Echo',10,3,2],['UNKNOWN 003',14,5,4],['Silver Ridge',12,4,10],['Golden Hour',1,0,1]].map(([name,n,c,f])=>({name,n,c,f,calm:c/n,focus:f/n}));
const ds=atlas.querySelector('.atlas-demo-sky'),di=atlas.querySelector('.atlas-inspect'),sel=atlas.querySelector('select');const g=svg('svg',{viewBox:'0 0 480 330',role:'group','aria-label':'Interactive fictional specimen map'});ds.append(g);const point=r=>[48+r.calm*390,282-r.focus*240];const dist=(a,b)=>Math.hypot(a.calm-b.calm,a.focus-b.focus);for(let i=0;i<130;i++)g.append(svg('circle',{cx:(i*137.51)%480,cy:(i*97.31)%330,r:i%13===0?1.4:.55,fill:'#85a19c',opacity:.22+(i%4)*.08}));for(let i=0;i<=4;i++){g.append(svg('path',{d:`M48 ${42+i*60}H438 M${48+i*97.5} 42V282`,stroke:'#a87a96',opacity:.18}));}function lab(x,y,t){const q=svg('text',{x,y,fill:'#c79654','font-size':12});q.textContent=t;g.append(q);}lab(48,26,'FOCUS 100%');lab(48,307,'CALM 0%');lab(350,307,'CALM 100%');for(let i=0;i<demo.length;i++)for(let j=i+1;j<demo.length;j++){const a=demo[i],b=demo[j];if(a.n<2||b.n<2||dist(a,b)>.25)continue;const [x1,y1]=point(a),[x2,y2]=point(b);g.append(svg('line',{x1,y1,x2,y2,stroke:'#c79654',opacity:.65}));}
const stars=[];function inspect(i){const r=demo[i];sel.value=String(i);stars.forEach((q,j)=>q.setAttribute('stroke',i===j?'#c79654':'transparent'));di.replaceChildren(el('h3',r.name),el('p',`${r.n} tagged sessions · fictional history`));for(const [name,k] of [['Calm / mellow',r.c],['Focus / clarity',r.f]]){const v=Math.round(k/r.n*100);di.append(el('p',`${name}: ${k}/${r.n} · ${v}%`));const bar=el('div','','atlas-bar');const fill=el('span');fill.style.width=v+'%';bar.append(fill);di.append(bar);}di.append(el('h4','NEARBY RECORDED PROFILES'));const near=demo.filter(t=>t!==r&&t.n>=2&&r.n>=2&&dist(t,r)<=.25).sort((a,b)=>dist(a,r)-dist(b,r));near.forEach(t=>di.append(el('p',`${t.name} · ${Math.round(100*(1-dist(t,r)/Math.SQRT2))}% similarity · ${t.n} sessions`)));if(!near.length)di.append(el('p','No supported nearby profiles.'));}
demo.forEach((r,i)=>{sel.add(new Option(r.name,String(i)));const [cx,cy]=point(r);const q=svg('circle',{cx,cy,r:Math.min(11,4+Math.sqrt(r.n)),fill:r.n===1?'#c79654':'#919e6e',class:'constellation-star',tabindex:0,role:'button','aria-label':r.name,'stroke-width':2});q.onclick=()=>inspect(i);q.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect(i);}};g.append(q);stars.push(q);const t=svg('title',{});t.textContent=r.name;q.append(t);});sel.onchange=()=>inspect(Number(sel.value));atlas.querySelector('.atlas-kicker').textContent+=` · ${demo.reduce((a,r)=>a+r.n,0)} tagged sessions · ${demo.length} specimens`;inspect(0);
panel.querySelector('.constellation-key').after(el('p','Select a star or specimen. Gold = one tagged session; mint = multiple. Larger stars represent more evidence. Lines connect nearby profiles, not identical strains.'));panel.querySelector('button.constellation-refresh').onclick=refresh;new MutationObserver(()=>{if(!page.hidden)refresh();}).observe(page,{attributes:true,attributeFilter:['hidden']});if(!page.hidden)refresh();
const footer=document.createElement('footer');footer.className='colmac-signature';footer.innerHTML='<img src="assets/colmac-signature.webp" alt="COLMAC PULSE sigil"><div><strong>COLMAC PULSE</strong><span>PRIVATE BY DESIGN. YOURS TO KEEP.</span><a href="https://colmacpulse.com" target="_blank" rel="noopener noreferrer">colmacpulse.com</a> · LIFTED STATES</div>';document.getElementById('pageHome').append(footer);const about=document.getElementById('aboutShowcase');if(about)about.append(footer.cloneNode(true));
})();

/* ASK interactive authority: historical evidence only, no new storage. */
(()=>{
 const by=id=>document.getElementById(id),page=by('pageAsk'),reply=by('askReply'),result=reply.parentElement,quick=page.querySelector('.askPromptGrid'),example=page.querySelector('.rc13-preview');
 const guide=by('guideModeBtn'),panel=document.createElement('section');panel.className='ask-authority-guide';panel.hidden=true;panel.innerHTML='<h2>GUIDE MODE</h2><p>Choose an observation to explore in your own history.</p><div class="guide-goals"></div><p class="muted">Named and UNKNOWN specimens are evaluated equally.</p>';guide.parentElement.after(panel);guide.textContent='GUIDE MODE · EXPLORE YOUR HISTORY';
 const axes=[['calm','Calm'],['focus','Focus'],['creative','Creative'],['fun','Social / mellow'],['weird','Wired / negative']];
 const graph=document.createElement('div');graph.className='ask-authority-radar';graph.hidden=true;result.append(graph);
 const colors=['#85a19c','#a87a96','#c79654'];let busy=false;
 function radar(rows){graph.replaceChildren();graph.hidden=!rows.length;if(!rows.length)return;const h=document.createElement('h3');h.textContent='RECORDED MOOD TAG FREQUENCY';graph.append(h);const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 360 300');svg.setAttribute('role','img');svg.setAttribute('aria-label','Comparison of recorded mood tag frequencies');const point=(i,v)=>[180+102*v*Math.sin(i*2*Math.PI/5),145-102*v*Math.cos(i*2*Math.PI/5)];const poly=(values,stroke,fill)=>{const p=document.createElementNS(ns,'polygon');p.setAttribute('points',values.map((v,i)=>point(i,v).join(',')).join(' '));p.setAttribute('stroke',stroke);p.setAttribute('fill',fill);p.setAttribute('stroke-width','2');svg.append(p);};[.25,.5,.75,1].forEach(v=>poly(axes.map(()=>v),'#526478','none'));axes.forEach(([k,label],i)=>{const [x,y]=point(i,1),l=document.createElementNS(ns,'line');Object.entries({x1:180,y1:145,x2:x,y2:y,stroke:'#526478'}).forEach(([k,v])=>l.setAttribute(k,v));svg.append(l);const [tx,ty]=point(i,1.23),t=document.createElementNS(ns,'text');t.setAttribute('x',tx);t.setAttribute('y',ty);t.setAttribute('text-anchor','middle');t.setAttribute('fill','#c79654');t.setAttribute('font-size','11');t.textContent=label;svg.append(t);});rows.slice(0,3).forEach((r,i)=>poly(axes.map(([k])=>r.count?r[k]/r.count:0),colors[i],colors[i]+'30'));graph.append(svg);rows.slice(0,3).forEach((r,i)=>{const p=document.createElement('p');p.style.color=colors[i];p.textContent=r.name+' · '+r.count+' logged sessions · '+axes.map(([k,l])=>l+' '+r[k]+'/'+r.count).join(' · ');graph.append(p);});const note=document.createElement('p');note.className='muted';note.textContent='Frequency of recorded tags across all logged sessions; missing tags are not proof of absence. Not a prediction.';graph.append(note);}
 function showGuide(){if(busy||guide.disabled)return;panel.hidden=!panel.hidden;if(!panel.hidden)panel.scrollIntoView({block:'nearest'});}
 guide.onclick=showGuide;by('askPromptGuide').onclick=()=>{setAskQuickActive(by('askPromptGuide'));showGuide();};
 async function explore(kind,label){if(busy||guide.disabled)return;busy=true;const controls=[guide,by('askBtn'),by('askVoiceStart'),...quick.querySelectorAll('button'),...panel.querySelectorAll('button')];const old=controls.map(b=>b.disabled);controls.forEach(b=>b.disabled=true);try{document.dispatchEvent(new CustomEvent('ls-ask-question',{detail:{question:label,period:''}}));reply.textContent='Reading your recorded observations…';clearAskSuggestion();radar([]);if(example)example.hidden=true;result.scrollIntoView({block:'start'});const stats=await computePatternStats();let rows=[];if(kind==='all'){rows=[stats.bestCalm,stats.bestFocus,stats.bestCreative,stats.bestFun,stats.mostConsistent].filter(Boolean);reply.textContent=['ALL LANES',...[["Calm",stats.bestCalm],["Focus",stats.bestFocus],["Creative",stats.bestCreative],["Social / mellow",stats.bestFun],["Steady (average outcome)",stats.mostConsistent]].map(([l,r])=>l+': '+(r?r.name+' · '+r.count+' sessions':'No recorded signal yet')),'Sleep: no post-session sleep outcome instrument.'].join('\n');}else if(kind==='sleep'){reply.textContent='SLEEP · No post-session sleep outcome is recorded. Prior-night sleep is baseline only. Nighttime history is not evidence of sleep benefit.';}else if(kind==='different'){const base=stats.mostConsistent;rows=base?stats.rows.filter(r=>r.key!==base.key):[];reply.textContent=base?'DIFFERENT · Other recorded specimens compared with '+base.name+'. This does not predict a different effect.':'DIFFERENT · Not enough history to establish a usual profile.';}else if(kind==='consistent'){rows=rankedRowsForSuggestionKind(kind,stats);reply.textContent='STEADY · Existing average outcome ranking (minimum three sessions), not a measure of variability.';}else{rows=rankedRowsForSuggestionKind(kind,stats);reply.textContent=label+' · Recorded observations only.';}rows=[...new Map(rows.map(r=>[r.key,r])).values()];if(rows.length){reply.textContent+='\n\n'+rows.map(r=>r.name+' · '+r.count+' logged sessions'+(r.count<3?' · limited history':'')).join('\n');renderAskSuggestionCards(rows.map(r=>({kind:kind==='all'?'guide':kind,row:r,title:'Recorded specimen'})));radar(rows);}else if(kind!=='all'&&kind!=='sleep')reply.textContent+='\nNo matching recorded evidence yet.';}catch(e){reply.textContent='Unable to retrieve observations. Please try again.';console.error(e);}finally{controls.forEach((b,i)=>b.disabled=old[i]);busy=false;}}
 [['CALM','calm'],['FOCUS','focus'],['CREATIVE','creative'],['SLEEP','sleep'],['SOCIAL / MELLOW','fun']].forEach(([label,kind])=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=label;b.onclick=()=>explore(kind,label);panel.querySelector('.guide-goals').append(b);});
 [['askPromptSleep','sleep','SLEEP'],['askPromptConsistent','consistent','STEADY'],['askPromptWeird','different','DIFFERENT'],['askPromptTranscript','all','ALL LANES']].forEach(([id,kind,label])=>by(id).onclick=()=>{setAskQuickActive(by(id));explore(kind,label);});
 document.addEventListener('ls-ask-question',()=>{radar([]);if(example)example.hidden=true;});
})();
// Studio design 02: presentation only; preserve existing event handlers.
(()=>{const q=s=>document.querySelector(s);
// Inject sizing + hover styles for the engraved goal icons so they match
// the existing studio-art WebP footprint (approx 80px square inside each button).
if (!document.getElementById('ls-studio-art-svg-css')){
  const s = document.createElement('style');
  s.id = 'ls-studio-art-svg-css';
  s.textContent = '.studio-art-wrap{display:block;width:80px;height:80px;margin:0 auto 8px;line-height:0}'
    + '.studio-art-wrap svg{width:100%;height:100%;display:block}'
    + '.studio-art--svg{filter:drop-shadow(0 0 4px rgba(217,183,93,0.1))}'
    + '.guide-goals button:hover .studio-art-wrap svg{filter:drop-shadow(0 0 8px rgba(217,183,93,0.25))}';
  document.head.appendChild(s);
}
// Engraved botanical GOAL ICONS — matching site-wide icon style.
// Replaces thick-white-line studio-*.webp assets (which looked foreign).
// Each goal gets its own archetype color: CALM=green, FOCUS=gold, CREATIVE=yellow, SLEEP=purple, SOCIAL=blue.
const GOAL_ICONS = {
  // Gold #d9b75d. Single-direction hatching per shape (clipPath). Nothing extra.
  // CALM — circle w/ HORIZONTAL wave hatching inside, clipped
  calm: '<svg viewBox="0 0 96 96" class="studio-art studio-art--svg" aria-hidden="true"><defs><filter id="gif-calm-paint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="41" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" result="d"/><feGaussianBlur in="d" stdDeviation="0.32"/></filter><clipPath id="gi-cp-ca"><circle cx="48" cy="48" r="33"/></clipPath><linearGradient id="gi-g-ca" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#9aa05c" stop-opacity="0.4"/><stop offset="100%" stop-color="#565e32" stop-opacity="0.45"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#gif-calm-paint)"><circle cx="48" cy="48" r="33" fill="url(#gi-g-ca)"/><g clip-path="url(#gi-cp-ca)"><line x1="10" y1="13.9" x2="86" y2="13.9" stroke="#7a8349" stroke-width="0.78" opacity="0.55"/><line x1="10" y1="16.7" x2="86" y2="16.7" stroke="#7a8349" stroke-width="0.96" opacity="0.57"/><line x1="10" y1="19.2" x2="86" y2="19.2" stroke="#7a8349" stroke-width="0.67" opacity="0.59"/><line x1="10" y1="21.9" x2="86" y2="21.9" stroke="#7a8349" stroke-width="0.85" opacity="0.60"/><line x1="10" y1="24.4" x2="86" y2="24.4" stroke="#7a8349" stroke-width="1.26" opacity="0.62"/><line x1="10" y1="27.5" x2="86" y2="27.5" stroke="#7a8349" stroke-width="0.74" opacity="0.64"/><line x1="10" y1="30.5" x2="86" y2="30.5" stroke="#7a8349" stroke-width="1.15" opacity="0.66"/><line x1="10" y1="32.9" x2="86" y2="32.9" stroke="#7a8349" stroke-width="0.62" opacity="0.68"/><line x1="10" y1="36.3" x2="86" y2="36.3" stroke="#7a8349" stroke-width="1.04" opacity="0.70"/><line x1="10" y1="39.3" x2="86" y2="39.3" stroke="#7a8349" stroke-width="1.21" opacity="0.72"/><line x1="10" y1="42.0" x2="86" y2="42.0" stroke="#7a8349" stroke-width="0.93" opacity="0.73"/><line x1="10" y1="44.9" x2="86" y2="44.9" stroke="#7a8349" stroke-width="1.10" opacity="0.75"/><line x1="10" y1="47.5" x2="86" y2="47.5" stroke="#7a8349" stroke-width="0.82" opacity="0.77"/><line x1="10" y1="50.3" x2="86" y2="50.3" stroke="#7a8349" stroke-width="0.99" opacity="0.79"/><line x1="10" y1="52.9" x2="86" y2="52.9" stroke="#7a8349" stroke-width="0.71" opacity="0.81"/><line x1="10" y1="55.6" x2="86" y2="55.6" stroke="#7a8349" stroke-width="0.88" opacity="0.83"/><line x1="10" y1="58.1" x2="86" y2="58.1" stroke="#7a8349" stroke-width="0.60" opacity="0.84"/><line x1="10" y1="61.2" x2="86" y2="61.2" stroke="#7a8349" stroke-width="0.77" opacity="0.86"/><line x1="10" y1="64.2" x2="86" y2="64.2" stroke="#7a8349" stroke-width="1.19" opacity="0.88"/><line x1="10" y1="66.7" x2="86" y2="66.7" stroke="#7a8349" stroke-width="0.66" opacity="0.90"/><line x1="10" y1="69.6" x2="86" y2="69.6" stroke="#7a8349" stroke-width="1.08" opacity="0.92"/><line x1="10" y1="72.0" x2="86" y2="72.0" stroke="#7a8349" stroke-width="1.25" opacity="0.94"/><line x1="10" y1="75.3" x2="86" y2="75.3" stroke="#7a8349" stroke-width="0.97" opacity="0.96"/><line x1="10" y1="78.3" x2="86" y2="78.3" stroke="#7a8349" stroke-width="1.14" opacity="0.97"/><line x1="10" y1="80.9" x2="86" y2="80.9" stroke="#7a8349" stroke-width="0.86" opacity="0.99"/></g><circle cx="48" cy="48" r="33" stroke="#d9b75d" stroke-width="2"/></g></svg>'
    + '<defs><clipPath id="gi-cp-ca"><circle cx="48" cy="48" r="33"/></clipPath></defs>'
    + '<g fill="none" stroke="#d9b75d" stroke-linecap="round" stroke-linejoin="round">'
    + '<g clip-path="url(#gi-cp-ca)" stroke-width="1.2">'
    + '<path d="M10 26 Q20 20 30 26 T50 26 T70 26 T90 26"/>'
    + '<path d="M10 36 Q20 30 30 36 T50 36 T70 36 T90 36"/>'
    + '<path d="M10 46 Q20 40 30 46 T50 46 T70 46 T90 46"/>'
    + '<path d="M10 56 Q20 50 30 56 T50 56 T70 56 T90 56"/>'
    + '<path d="M10 66 Q20 60 30 66 T50 66 T70 66 T90 66"/>'
    + '</g>'
    + '<circle cx="48" cy="48" r="33" stroke-width="1.9"/>'
    + '</g></svg>',

  // FOCUS — circle w/ RADIAL hatching (lines radiating from center), clipped
  focus: '<svg viewBox="0 0 96 96" class="studio-art studio-art--svg" aria-hidden="true"><defs><filter id="gif-focus-paint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="48" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" result="d"/><feGaussianBlur in="d" stdDeviation="0.32"/></filter><clipPath id="gi-cp-fc"><circle cx="48" cy="48" r="33"/></clipPath><linearGradient id="gi-g-fc" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f0d989" stop-opacity="0.4"/><stop offset="100%" stop-color="#a07d2c" stop-opacity="0.45"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#gif-focus-paint)"><circle cx="48" cy="48" r="33" fill="url(#gi-g-fc)"/><g clip-path="url(#gi-cp-fc)"><line x1="10.0" y1="-66.1" x2="86.0" y2="9.9" stroke="#d9b75d" stroke-width="0.78" opacity="0.45"/><line x1="10.0" y1="-62.1" x2="86.0" y2="13.9" stroke="#d9b75d" stroke-width="0.96" opacity="0.46"/><line x1="10.0" y1="-58.5" x2="86.0" y2="17.5" stroke="#d9b75d" stroke-width="0.67" opacity="0.48"/><line x1="10.0" y1="-54.6" x2="86.0" y2="21.4" stroke="#d9b75d" stroke-width="0.85" opacity="0.49"/><line x1="10.0" y1="-51.0" x2="86.0" y2="25.0" stroke="#d9b75d" stroke-width="1.26" opacity="0.51"/><line x1="10.0" y1="-46.7" x2="86.0" y2="29.3" stroke="#d9b75d" stroke-width="0.74" opacity="0.52"/><line x1="10.0" y1="-42.5" x2="86.0" y2="33.5" stroke="#d9b75d" stroke-width="1.15" opacity="0.53"/><line x1="10.0" y1="-39.0" x2="86.0" y2="37.0" stroke="#d9b75d" stroke-width="0.62" opacity="0.55"/><line x1="10.0" y1="-34.4" x2="86.0" y2="41.6" stroke="#d9b75d" stroke-width="1.04" opacity="0.56"/><line x1="10.0" y1="-30.2" x2="86.0" y2="45.8" stroke="#d9b75d" stroke-width="1.21" opacity="0.58"/><line x1="10.0" y1="-26.4" x2="86.0" y2="49.6" stroke="#d9b75d" stroke-width="0.93" opacity="0.59"/><line x1="10.0" y1="-22.3" x2="86.0" y2="53.7" stroke="#d9b75d" stroke-width="1.10" opacity="0.61"/><line x1="10.0" y1="-18.6" x2="86.0" y2="57.4" stroke="#d9b75d" stroke-width="0.82" opacity="0.62"/><line x1="10.0" y1="-14.6" x2="86.0" y2="61.4" stroke="#d9b75d" stroke-width="0.99" opacity="0.64"/><line x1="10.0" y1="-10.9" x2="86.0" y2="65.1" stroke="#d9b75d" stroke-width="0.71" opacity="0.65"/><line x1="10.0" y1="-7.0" x2="86.0" y2="69.0" stroke="#d9b75d" stroke-width="0.88" opacity="0.66"/><line x1="10.0" y1="-3.4" x2="86.0" y2="72.6" stroke="#d9b75d" stroke-width="0.60" opacity="0.68"/><line x1="10.0" y1="0.9" x2="86.0" y2="76.9" stroke="#d9b75d" stroke-width="0.77" opacity="0.69"/><line x1="10.0" y1="5.1" x2="86.0" y2="81.1" stroke="#d9b75d" stroke-width="1.19" opacity="0.71"/><line x1="10.0" y1="8.7" x2="86.0" y2="84.7" stroke="#d9b75d" stroke-width="0.66" opacity="0.72"/><line x1="10.0" y1="12.8" x2="86.0" y2="88.8" stroke="#d9b75d" stroke-width="1.08" opacity="0.73"/><line x1="10.0" y1="16.3" x2="86.0" y2="92.3" stroke="#d9b75d" stroke-width="1.25" opacity="0.75"/><line x1="10.0" y1="20.9" x2="86.0" y2="96.9" stroke="#d9b75d" stroke-width="0.97" opacity="0.76"/><line x1="10.0" y1="25.0" x2="86.0" y2="101.0" stroke="#d9b75d" stroke-width="1.14" opacity="0.78"/><line x1="10.0" y1="28.7" x2="86.0" y2="104.7" stroke="#d9b75d" stroke-width="0.86" opacity="0.79"/><line x1="10.0" y1="32.8" x2="86.0" y2="108.8" stroke="#d9b75d" stroke-width="1.03" opacity="0.81"/><line x1="10.0" y1="36.5" x2="86.0" y2="112.5" stroke="#d9b75d" stroke-width="0.75" opacity="0.82"/><line x1="10.0" y1="40.4" x2="86.0" y2="116.4" stroke="#d9b75d" stroke-width="0.92" opacity="0.83"/><line x1="10.0" y1="44.0" x2="86.0" y2="120.0" stroke="#d9b75d" stroke-width="0.64" opacity="0.85"/><line x1="10.0" y1="48.4" x2="86.0" y2="124.4" stroke="#d9b75d" stroke-width="0.81" opacity="0.86"/><line x1="10.0" y1="52.6" x2="86.0" y2="128.6" stroke="#d9b75d" stroke-width="1.23" opacity="0.88"/><line x1="10.0" y1="56.2" x2="86.0" y2="132.2" stroke="#d9b75d" stroke-width="0.70" opacity="0.89"/><line x1="10.0" y1="60.4" x2="86.0" y2="136.4" stroke="#d9b75d" stroke-width="1.12" opacity="0.91"/><line x1="10.0" y1="63.9" x2="86.0" y2="139.9" stroke="#d9b75d" stroke-width="1.29" opacity="0.92"/><line x1="10.0" y1="68.4" x2="86.0" y2="144.4" stroke="#d9b75d" stroke-width="1.00" opacity="0.94"/><line x1="10.0" y1="72.6" x2="86.0" y2="148.6" stroke="#d9b75d" stroke-width="1.18" opacity="0.95"/><line x1="10.0" y1="76.4" x2="86.0" y2="152.4" stroke="#d9b75d" stroke-width="0.89" opacity="0.97"/><line x1="10.0" y1="80.0" x2="86.0" y2="156.0" stroke="#d9b75d" stroke-width="0.61" opacity="0.98"/><line x1="10.0" y1="84.3" x2="86.0" y2="160.3" stroke="#d9b75d" stroke-width="0.78" opacity="0.99"/></g><circle cx="48" cy="48" r="33" stroke="#d9b75d" stroke-width="2"/><circle cx="48" cy="48" r="6" fill="#b876a0" stroke="none"/></g></svg>'
    + '<defs><clipPath id="gi-cp-fc"><circle cx="48" cy="48" r="33"/></clipPath></defs>'
    + '<g fill="none" stroke="#d9b75d" stroke-linecap="round" stroke-linejoin="round">'
    + '<g clip-path="url(#gi-cp-fc)" stroke-width="0.8">'
    + '<line x1="48" y1="48" x2="48" y2="10"/>'
    + '<line x1="48" y1="48" x2="60" y2="12"/>'
    + '<line x1="48" y1="48" x2="72" y2="20"/>'
    + '<line x1="48" y1="48" x2="82" y2="34"/>'
    + '<line x1="48" y1="48" x2="86" y2="48"/>'
    + '<line x1="48" y1="48" x2="82" y2="62"/>'
    + '<line x1="48" y1="48" x2="72" y2="76"/>'
    + '<line x1="48" y1="48" x2="60" y2="84"/>'
    + '<line x1="48" y1="48" x2="48" y2="86"/>'
    + '<line x1="48" y1="48" x2="36" y2="84"/>'
    + '<line x1="48" y1="48" x2="24" y2="76"/>'
    + '<line x1="48" y1="48" x2="14" y2="62"/>'
    + '<line x1="48" y1="48" x2="10" y2="48"/>'
    + '<line x1="48" y1="48" x2="14" y2="34"/>'
    + '<line x1="48" y1="48" x2="24" y2="20"/>'
    + '<line x1="48" y1="48" x2="36" y2="12"/>'
    + '</g>'
    + '<circle cx="48" cy="48" r="33" stroke-width="1.9"/>'
    + '<circle cx="48" cy="48" r="5" fill="#d9b75d" stroke="none"/>'
    + '</g></svg>',

  // CREATIVE — 8-point star w/ DIAGONAL hatching inside, clipped
  creative: '<svg viewBox="0 0 96 96" class="studio-art studio-art--svg" aria-hidden="true"><defs><filter id="gif-creative-paint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="55" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" result="d"/><feGaussianBlur in="d" stdDeviation="0.32"/></filter><clipPath id="gi-cp-cr"><path d="M48 8 L55 41 L88 48 L55 55 L48 88 L41 55 L8 48 L41 41 Z"/></clipPath><linearGradient id="gi-g-cr" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#d49bbf" stop-opacity="0.4"/><stop offset="100%" stop-color="#8a4e75" stop-opacity="0.45"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#gif-creative-paint)"><path d="M48 8 L55 41 L88 48 L55 55 L48 88 L41 55 L8 48 L41 41 Z" fill="url(#gi-g-cr)"/><g clip-path="url(#gi-cp-cr)"><line x1="4.0" y1="1.9" x2="92.0" y2="-86.1" stroke="#b876a0" stroke-width="0.78" opacity="0.45"/><line x1="4.0" y1="5.9" x2="92.0" y2="-82.1" stroke="#b876a0" stroke-width="0.96" opacity="0.46"/><line x1="4.0" y1="9.5" x2="92.0" y2="-78.5" stroke="#b876a0" stroke-width="0.67" opacity="0.47"/><line x1="4.0" y1="13.4" x2="92.0" y2="-74.6" stroke="#b876a0" stroke-width="0.85" opacity="0.49"/><line x1="4.0" y1="17.0" x2="92.0" y2="-71.0" stroke="#b876a0" stroke-width="1.26" opacity="0.50"/><line x1="4.0" y1="21.3" x2="92.0" y2="-66.7" stroke="#b876a0" stroke-width="0.74" opacity="0.51"/><line x1="4.0" y1="25.5" x2="92.0" y2="-62.5" stroke="#b876a0" stroke-width="1.15" opacity="0.52"/><line x1="4.0" y1="29.0" x2="92.0" y2="-59.0" stroke="#b876a0" stroke-width="0.62" opacity="0.53"/><line x1="4.0" y1="33.6" x2="92.0" y2="-54.4" stroke="#b876a0" stroke-width="1.04" opacity="0.55"/><line x1="4.0" y1="37.8" x2="92.0" y2="-50.2" stroke="#b876a0" stroke-width="1.21" opacity="0.56"/><line x1="4.0" y1="41.6" x2="92.0" y2="-46.4" stroke="#b876a0" stroke-width="0.93" opacity="0.57"/><line x1="4.0" y1="45.7" x2="92.0" y2="-42.3" stroke="#b876a0" stroke-width="1.10" opacity="0.58"/><line x1="4.0" y1="49.4" x2="92.0" y2="-38.6" stroke="#b876a0" stroke-width="0.82" opacity="0.60"/><line x1="4.0" y1="53.4" x2="92.0" y2="-34.6" stroke="#b876a0" stroke-width="0.99" opacity="0.61"/><line x1="4.0" y1="57.1" x2="92.0" y2="-30.9" stroke="#b876a0" stroke-width="0.71" opacity="0.62"/><line x1="4.0" y1="61.0" x2="92.0" y2="-27.0" stroke="#b876a0" stroke-width="0.88" opacity="0.63"/><line x1="4.0" y1="64.6" x2="92.0" y2="-23.4" stroke="#b876a0" stroke-width="0.60" opacity="0.64"/><line x1="4.0" y1="68.9" x2="92.0" y2="-19.1" stroke="#b876a0" stroke-width="0.77" opacity="0.66"/><line x1="4.0" y1="73.1" x2="92.0" y2="-14.9" stroke="#b876a0" stroke-width="1.19" opacity="0.67"/><line x1="4.0" y1="76.7" x2="92.0" y2="-11.3" stroke="#b876a0" stroke-width="0.66" opacity="0.68"/><line x1="4.0" y1="80.8" x2="92.0" y2="-7.2" stroke="#b876a0" stroke-width="1.08" opacity="0.69"/><line x1="4.0" y1="84.3" x2="92.0" y2="-3.7" stroke="#b876a0" stroke-width="1.25" opacity="0.71"/><line x1="4.0" y1="88.9" x2="92.0" y2="0.9" stroke="#b876a0" stroke-width="0.97" opacity="0.72"/><line x1="4.0" y1="93.0" x2="92.0" y2="5.0" stroke="#b876a0" stroke-width="1.14" opacity="0.73"/><line x1="4.0" y1="96.7" x2="92.0" y2="8.7" stroke="#b876a0" stroke-width="0.86" opacity="0.74"/><line x1="4.0" y1="100.8" x2="92.0" y2="12.8" stroke="#b876a0" stroke-width="1.03" opacity="0.75"/><line x1="4.0" y1="104.5" x2="92.0" y2="16.5" stroke="#b876a0" stroke-width="0.75" opacity="0.77"/><line x1="4.0" y1="108.4" x2="92.0" y2="20.4" stroke="#b876a0" stroke-width="0.92" opacity="0.78"/><line x1="4.0" y1="112.0" x2="92.0" y2="24.0" stroke="#b876a0" stroke-width="0.64" opacity="0.79"/><line x1="4.0" y1="116.4" x2="92.0" y2="28.4" stroke="#b876a0" stroke-width="0.81" opacity="0.80"/><line x1="4.0" y1="120.6" x2="92.0" y2="32.6" stroke="#b876a0" stroke-width="1.23" opacity="0.82"/><line x1="4.0" y1="124.2" x2="92.0" y2="36.2" stroke="#b876a0" stroke-width="0.70" opacity="0.83"/><line x1="4.0" y1="128.4" x2="92.0" y2="40.4" stroke="#b876a0" stroke-width="1.12" opacity="0.84"/><line x1="4.0" y1="131.9" x2="92.0" y2="43.9" stroke="#b876a0" stroke-width="1.29" opacity="0.85"/><line x1="4.0" y1="136.4" x2="92.0" y2="48.4" stroke="#b876a0" stroke-width="1.00" opacity="0.87"/><line x1="4.0" y1="140.6" x2="92.0" y2="52.6" stroke="#b876a0" stroke-width="1.18" opacity="0.88"/><line x1="4.0" y1="144.4" x2="92.0" y2="56.4" stroke="#b876a0" stroke-width="0.89" opacity="0.89"/><line x1="4.0" y1="148.0" x2="92.0" y2="60.0" stroke="#b876a0" stroke-width="0.61" opacity="0.90"/><line x1="4.0" y1="152.3" x2="92.0" y2="64.3" stroke="#b876a0" stroke-width="0.78" opacity="0.91"/><line x1="4.0" y1="156.5" x2="92.0" y2="68.5" stroke="#b876a0" stroke-width="1.20" opacity="0.93"/><line x1="4.0" y1="160.1" x2="92.0" y2="72.1" stroke="#b876a0" stroke-width="0.67" opacity="0.94"/><line x1="4.0" y1="164.3" x2="92.0" y2="76.3" stroke="#b876a0" stroke-width="1.09" opacity="0.95"/><line x1="4.0" y1="167.7" x2="92.0" y2="79.7" stroke="#b876a0" stroke-width="1.26" opacity="0.96"/><line x1="4.0" y1="172.3" x2="92.0" y2="84.3" stroke="#b876a0" stroke-width="0.98" opacity="0.98"/><line x1="4.0" y1="176.4" x2="92.0" y2="88.4" stroke="#b876a0" stroke-width="1.15" opacity="0.99"/></g><path d="M48 8 L55 41 L88 48 L55 55 L48 88 L41 55 L8 48 L41 41 Z" stroke="#d9b75d" stroke-width="2"/><circle cx="48" cy="8" r="2.5" fill="#d9b75d"/><circle cx="88" cy="48" r="2.5" fill="#7a8349"/><circle cx="48" cy="88" r="2.5" fill="#d9b75d"/><circle cx="8" cy="48" r="2.5" fill="#7a8349"/></g></svg>'
    + '<defs><clipPath id="gi-cp-cr"><path d="M48 8 L55 41 L88 48 L55 55 L48 88 L41 55 L8 48 L41 41 Z"/></clipPath></defs>'
    + '<g fill="none" stroke="#d9b75d" stroke-linecap="round" stroke-linejoin="round">'
    + '<g clip-path="url(#gi-cp-cr)" stroke-width="0.8">'
    + '<line x1="4" y1="20" x2="60" y2="-36"/>'
    + '<line x1="4" y1="28" x2="68" y2="-36"/>'
    + '<line x1="4" y1="36" x2="76" y2="-36"/>'
    + '<line x1="4" y1="44" x2="84" y2="-36"/>'
    + '<line x1="4" y1="52" x2="92" y2="-36"/>'
    + '<line x1="4" y1="60" x2="92" y2="-28"/>'
    + '<line x1="4" y1="68" x2="92" y2="-20"/>'
    + '<line x1="4" y1="76" x2="92" y2="-12"/>'
    + '<line x1="4" y1="84" x2="92" y2="-4"/>'
    + '<line x1="4" y1="92" x2="92" y2="4"/>'
    + '<line x1="12" y1="92" x2="92" y2="12"/>'
    + '<line x1="20" y1="92" x2="92" y2="20"/>'
    + '<line x1="28" y1="92" x2="92" y2="28"/>'
    + '<line x1="36" y1="92" x2="92" y2="36"/>'
    + '<line x1="44" y1="92" x2="92" y2="44"/>'
    + '<line x1="52" y1="92" x2="92" y2="52"/>'
    + '<line x1="60" y1="92" x2="92" y2="60"/>'
    + '</g>'
    + '<path d="M48 8 L55 41 L88 48 L55 55 L48 88 L41 55 L8 48 L41 41 Z" stroke-width="1.9"/>'
    + '</g></svg>',

  // SLEEP — crescent moon w/ DIAGONAL hatching inside crescent, clipped
  sleep: '<svg viewBox="0 0 96 96" class="studio-art studio-art--svg" aria-hidden="true"><defs><filter id="gif-sleep-paint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="62" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" result="d"/><feGaussianBlur in="d" stdDeviation="0.32"/></filter><clipPath id="gi-cp-sl"><path d="M66 14 A34 34 0 1 0 66 82 A26 26 0 1 1 66 14 Z"/></clipPath><linearGradient id="gi-g-sl" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#d49bbf" stop-opacity="0.4"/><stop offset="100%" stop-color="#8a4e75" stop-opacity="0.45"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#gif-sleep-paint)"><path d="M66 14 A34 34 0 1 0 66 82 A26 26 0 1 1 66 14 Z" fill="url(#gi-g-sl)"/><g clip-path="url(#gi-cp-sl)"><line x1="6.0" y1="-78.1" x2="94.0" y2="9.9" stroke="#b876a0" stroke-width="0.78" opacity="0.45"/><line x1="6.0" y1="-74.1" x2="94.0" y2="13.9" stroke="#b876a0" stroke-width="0.96" opacity="0.46"/><line x1="6.0" y1="-70.5" x2="94.0" y2="17.5" stroke="#b876a0" stroke-width="0.67" opacity="0.48"/><line x1="6.0" y1="-66.6" x2="94.0" y2="21.4" stroke="#b876a0" stroke-width="0.85" opacity="0.49"/><line x1="6.0" y1="-63.0" x2="94.0" y2="25.0" stroke="#b876a0" stroke-width="1.26" opacity="0.50"/><line x1="6.0" y1="-58.7" x2="94.0" y2="29.3" stroke="#b876a0" stroke-width="0.74" opacity="0.52"/><line x1="6.0" y1="-54.5" x2="94.0" y2="33.5" stroke="#b876a0" stroke-width="1.15" opacity="0.53"/><line x1="6.0" y1="-51.0" x2="94.0" y2="37.0" stroke="#b876a0" stroke-width="0.62" opacity="0.54"/><line x1="6.0" y1="-46.4" x2="94.0" y2="41.6" stroke="#b876a0" stroke-width="1.04" opacity="0.56"/><line x1="6.0" y1="-42.2" x2="94.0" y2="45.8" stroke="#b876a0" stroke-width="1.21" opacity="0.57"/><line x1="6.0" y1="-38.4" x2="94.0" y2="49.6" stroke="#b876a0" stroke-width="0.93" opacity="0.58"/><line x1="6.0" y1="-34.3" x2="94.0" y2="53.7" stroke="#b876a0" stroke-width="1.10" opacity="0.60"/><line x1="6.0" y1="-30.6" x2="94.0" y2="57.4" stroke="#b876a0" stroke-width="0.82" opacity="0.61"/><line x1="6.0" y1="-26.6" x2="94.0" y2="61.4" stroke="#b876a0" stroke-width="0.99" opacity="0.62"/><line x1="6.0" y1="-22.9" x2="94.0" y2="65.1" stroke="#b876a0" stroke-width="0.71" opacity="0.64"/><line x1="6.0" y1="-19.0" x2="94.0" y2="69.0" stroke="#b876a0" stroke-width="0.88" opacity="0.65"/><line x1="6.0" y1="-15.4" x2="94.0" y2="72.6" stroke="#b876a0" stroke-width="0.60" opacity="0.66"/><line x1="6.0" y1="-11.1" x2="94.0" y2="76.9" stroke="#b876a0" stroke-width="0.77" opacity="0.67"/><line x1="6.0" y1="-6.9" x2="94.0" y2="81.1" stroke="#b876a0" stroke-width="1.19" opacity="0.69"/><line x1="6.0" y1="-3.3" x2="94.0" y2="84.7" stroke="#b876a0" stroke-width="0.66" opacity="0.70"/><line x1="6.0" y1="0.8" x2="94.0" y2="88.8" stroke="#b876a0" stroke-width="1.08" opacity="0.71"/><line x1="6.0" y1="4.3" x2="94.0" y2="92.3" stroke="#b876a0" stroke-width="1.25" opacity="0.73"/><line x1="6.0" y1="8.9" x2="94.0" y2="96.9" stroke="#b876a0" stroke-width="0.97" opacity="0.74"/><line x1="6.0" y1="13.0" x2="94.0" y2="101.0" stroke="#b876a0" stroke-width="1.14" opacity="0.75"/><line x1="6.0" y1="16.7" x2="94.0" y2="104.7" stroke="#b876a0" stroke-width="0.86" opacity="0.77"/><line x1="6.0" y1="20.8" x2="94.0" y2="108.8" stroke="#b876a0" stroke-width="1.03" opacity="0.78"/><line x1="6.0" y1="24.5" x2="94.0" y2="112.5" stroke="#b876a0" stroke-width="0.75" opacity="0.79"/><line x1="6.0" y1="28.4" x2="94.0" y2="116.4" stroke="#b876a0" stroke-width="0.92" opacity="0.81"/><line x1="6.0" y1="32.0" x2="94.0" y2="120.0" stroke="#b876a0" stroke-width="0.64" opacity="0.82"/><line x1="6.0" y1="36.4" x2="94.0" y2="124.4" stroke="#b876a0" stroke-width="0.81" opacity="0.83"/><line x1="6.0" y1="40.6" x2="94.0" y2="128.6" stroke="#b876a0" stroke-width="1.23" opacity="0.85"/><line x1="6.0" y1="44.2" x2="94.0" y2="132.2" stroke="#b876a0" stroke-width="0.70" opacity="0.86"/><line x1="6.0" y1="48.4" x2="94.0" y2="136.4" stroke="#b876a0" stroke-width="1.12" opacity="0.87"/><line x1="6.0" y1="51.9" x2="94.0" y2="139.9" stroke="#b876a0" stroke-width="1.29" opacity="0.89"/><line x1="6.0" y1="56.4" x2="94.0" y2="144.4" stroke="#b876a0" stroke-width="1.00" opacity="0.90"/><line x1="6.0" y1="60.6" x2="94.0" y2="148.6" stroke="#b876a0" stroke-width="1.18" opacity="0.91"/><line x1="6.0" y1="64.4" x2="94.0" y2="152.4" stroke="#b876a0" stroke-width="0.89" opacity="0.93"/><line x1="6.0" y1="68.0" x2="94.0" y2="156.0" stroke="#b876a0" stroke-width="0.61" opacity="0.94"/><line x1="6.0" y1="72.3" x2="94.0" y2="160.3" stroke="#b876a0" stroke-width="0.78" opacity="0.95"/><line x1="6.0" y1="76.5" x2="94.0" y2="164.5" stroke="#b876a0" stroke-width="1.20" opacity="0.97"/><line x1="6.0" y1="80.1" x2="94.0" y2="168.1" stroke="#b876a0" stroke-width="0.67" opacity="0.98"/><line x1="6.0" y1="84.3" x2="94.0" y2="172.3" stroke="#b876a0" stroke-width="1.09" opacity="0.99"/></g><path d="M66 14 A34 34 0 1 0 66 82 A26 26 0 1 1 66 14 Z" stroke="#d9b75d" stroke-width="2"/></g></svg>'
    + '<defs><clipPath id="gi-cp-sl"><path d="M66 14 A34 34 0 1 0 66 82 A26 26 0 1 1 66 14 Z"/></clipPath></defs>'
    + '<g fill="none" stroke="#d9b75d" stroke-linecap="round" stroke-linejoin="round">'
    + '<g clip-path="url(#gi-cp-sl)" stroke-width="0.8">'
    + '<line x1="4" y1="20" x2="60" y2="-36"/>'
    + '<line x1="4" y1="30" x2="70" y2="-36"/>'
    + '<line x1="4" y1="40" x2="80" y2="-36"/>'
    + '<line x1="4" y1="50" x2="90" y2="-36"/>'
    + '<line x1="4" y1="60" x2="92" y2="-28"/>'
    + '<line x1="4" y1="70" x2="92" y2="-18"/>'
    + '<line x1="4" y1="80" x2="92" y2="-8"/>'
    + '<line x1="4" y1="90" x2="92" y2="2"/>'
    + '<line x1="14" y1="92" x2="92" y2="14"/>'
    + '<line x1="24" y1="92" x2="92" y2="24"/>'
    + '<line x1="34" y1="92" x2="92" y2="34"/>'
    + '<line x1="44" y1="92" x2="92" y2="44"/>'
    + '<line x1="54" y1="92" x2="92" y2="54"/>'
    + '</g>'
    + '<path d="M66 14 A34 34 0 1 0 66 82 A26 26 0 1 1 66 14 Z" stroke-width="1.9"/>'
    + '</g></svg>',

  // SOCIAL — two circles (heads) + two torsos. VERTICAL hatching inside each.
  social: '<svg viewBox="0 0 96 96" class="studio-art studio-art--svg" aria-hidden="true"><defs><filter id="gif-social-paint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="69" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" result="d"/><feGaussianBlur in="d" stdDeviation="0.32"/></filter><clipPath id="gi-cp-h1"><circle cx="32" cy="34" r="12"/></clipPath><clipPath id="gi-cp-h2"><circle cx="64" cy="34" r="12"/></clipPath><clipPath id="gi-cp-t1"><path d="M12 84 Q12 52 32 52 Q48 52 48 84 Z"/></clipPath><clipPath id="gi-cp-t2"><path d="M48 84 Q48 52 64 52 Q84 52 84 84 Z"/></clipPath><linearGradient id="gi-g-so-g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f0d989" stop-opacity="0.4"/><stop offset="100%" stop-color="#a07d2c" stop-opacity="0.45"/></linearGradient><linearGradient id="gi-g-so-m" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#d49bbf" stop-opacity="0.4"/><stop offset="100%" stop-color="#8a4e75" stop-opacity="0.45"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#gif-social-paint)"><circle cx="32" cy="34" r="12" fill="url(#gi-g-so-g)"/><g clip-path="url(#gi-cp-h1)"><line x1="19.9" y1="18" x2="19.9" y2="50" stroke="#d9b75d" stroke-width="0.78" opacity="0.55"/><line x1="22.4" y1="18" x2="22.4" y2="50" stroke="#d9b75d" stroke-width="0.96" opacity="0.59"/><line x1="24.6" y1="18" x2="24.6" y2="50" stroke="#d9b75d" stroke-width="0.67" opacity="0.64"/><line x1="27.0" y1="18" x2="27.0" y2="50" stroke="#d9b75d" stroke-width="0.85" opacity="0.68"/><line x1="29.2" y1="18" x2="29.2" y2="50" stroke="#d9b75d" stroke-width="1.26" opacity="0.73"/><line x1="32.0" y1="18" x2="32.0" y2="50" stroke="#d9b75d" stroke-width="0.74" opacity="0.78"/><line x1="34.7" y1="18" x2="34.7" y2="50" stroke="#d9b75d" stroke-width="1.15" opacity="0.82"/><line x1="36.8" y1="18" x2="36.8" y2="50" stroke="#d9b75d" stroke-width="0.62" opacity="0.87"/><line x1="39.9" y1="18" x2="39.9" y2="50" stroke="#d9b75d" stroke-width="1.04" opacity="0.92"/><line x1="42.6" y1="18" x2="42.6" y2="50" stroke="#d9b75d" stroke-width="1.21" opacity="0.97"/></g><circle cx="32" cy="34" r="12" stroke="#d9b75d" stroke-width="1.9"/><circle cx="64" cy="34" r="12" fill="url(#gi-g-so-m)"/><g clip-path="url(#gi-cp-h2)"><line x1="51.9" y1="18" x2="51.9" y2="50" stroke="#b876a0" stroke-width="0.78" opacity="0.55"/><line x1="54.4" y1="18" x2="54.4" y2="50" stroke="#b876a0" stroke-width="0.96" opacity="0.59"/><line x1="56.6" y1="18" x2="56.6" y2="50" stroke="#b876a0" stroke-width="0.67" opacity="0.64"/><line x1="59.0" y1="18" x2="59.0" y2="50" stroke="#b876a0" stroke-width="0.85" opacity="0.68"/><line x1="61.2" y1="18" x2="61.2" y2="50" stroke="#b876a0" stroke-width="1.26" opacity="0.73"/><line x1="64.0" y1="18" x2="64.0" y2="50" stroke="#b876a0" stroke-width="0.74" opacity="0.78"/><line x1="66.7" y1="18" x2="66.7" y2="50" stroke="#b876a0" stroke-width="1.15" opacity="0.82"/><line x1="68.8" y1="18" x2="68.8" y2="50" stroke="#b876a0" stroke-width="0.62" opacity="0.87"/><line x1="71.9" y1="18" x2="71.9" y2="50" stroke="#b876a0" stroke-width="1.04" opacity="0.92"/><line x1="74.6" y1="18" x2="74.6" y2="50" stroke="#b876a0" stroke-width="1.21" opacity="0.97"/></g><circle cx="64" cy="34" r="12" stroke="#b876a0" stroke-width="1.9"/><path d="M12 84 Q12 52 32 52 Q48 52 48 84 Z" fill="url(#gi-g-so-g)"/><g clip-path="url(#gi-cp-t1)"><line x1="11.9" y1="48" x2="11.9" y2="88" stroke="#d9b75d" stroke-width="0.78" opacity="0.55"/><line x1="14.4" y1="48" x2="14.4" y2="88" stroke="#d9b75d" stroke-width="0.96" opacity="0.58"/><line x1="16.6" y1="48" x2="16.6" y2="88" stroke="#d9b75d" stroke-width="0.67" opacity="0.61"/><line x1="19.0" y1="48" x2="19.0" y2="88" stroke="#d9b75d" stroke-width="0.85" opacity="0.64"/><line x1="21.2" y1="48" x2="21.2" y2="88" stroke="#d9b75d" stroke-width="1.26" opacity="0.67"/><line x1="24.0" y1="48" x2="24.0" y2="88" stroke="#d9b75d" stroke-width="0.74" opacity="0.70"/><line x1="26.7" y1="48" x2="26.7" y2="88" stroke="#d9b75d" stroke-width="1.15" opacity="0.73"/><line x1="28.8" y1="48" x2="28.8" y2="88" stroke="#d9b75d" stroke-width="0.62" opacity="0.76"/><line x1="31.9" y1="48" x2="31.9" y2="88" stroke="#d9b75d" stroke-width="1.04" opacity="0.80"/><line x1="34.6" y1="48" x2="34.6" y2="88" stroke="#d9b75d" stroke-width="1.21" opacity="0.83"/><line x1="37.0" y1="48" x2="37.0" y2="88" stroke="#d9b75d" stroke-width="0.93" opacity="0.86"/><line x1="39.6" y1="48" x2="39.6" y2="88" stroke="#d9b75d" stroke-width="1.10" opacity="0.89"/><line x1="41.9" y1="48" x2="41.9" y2="88" stroke="#d9b75d" stroke-width="0.82" opacity="0.92"/><line x1="44.4" y1="48" x2="44.4" y2="88" stroke="#d9b75d" stroke-width="0.99" opacity="0.95"/><line x1="46.7" y1="48" x2="46.7" y2="88" stroke="#d9b75d" stroke-width="0.71" opacity="0.99"/></g><path d="M12 84 Q12 52 32 52 Q48 52 48 84" stroke="#d9b75d" stroke-width="1.9"/><path d="M48 84 Q48 52 64 52 Q84 52 84 84 Z" fill="url(#gi-g-so-m)"/><g clip-path="url(#gi-cp-t2)"><line x1="47.9" y1="48" x2="47.9" y2="88" stroke="#b876a0" stroke-width="0.78" opacity="0.55"/><line x1="50.4" y1="48" x2="50.4" y2="88" stroke="#b876a0" stroke-width="0.96" opacity="0.58"/><line x1="52.6" y1="48" x2="52.6" y2="88" stroke="#b876a0" stroke-width="0.67" opacity="0.61"/><line x1="55.0" y1="48" x2="55.0" y2="88" stroke="#b876a0" stroke-width="0.85" opacity="0.64"/><line x1="57.2" y1="48" x2="57.2" y2="88" stroke="#b876a0" stroke-width="1.26" opacity="0.67"/><line x1="60.0" y1="48" x2="60.0" y2="88" stroke="#b876a0" stroke-width="0.74" opacity="0.70"/><line x1="62.7" y1="48" x2="62.7" y2="88" stroke="#b876a0" stroke-width="1.15" opacity="0.73"/><line x1="64.8" y1="48" x2="64.8" y2="88" stroke="#b876a0" stroke-width="0.62" opacity="0.76"/><line x1="67.9" y1="48" x2="67.9" y2="88" stroke="#b876a0" stroke-width="1.04" opacity="0.80"/><line x1="70.6" y1="48" x2="70.6" y2="88" stroke="#b876a0" stroke-width="1.21" opacity="0.83"/><line x1="73.0" y1="48" x2="73.0" y2="88" stroke="#b876a0" stroke-width="0.93" opacity="0.86"/><line x1="75.6" y1="48" x2="75.6" y2="88" stroke="#b876a0" stroke-width="1.10" opacity="0.89"/><line x1="77.9" y1="48" x2="77.9" y2="88" stroke="#b876a0" stroke-width="0.82" opacity="0.92"/><line x1="80.4" y1="48" x2="80.4" y2="88" stroke="#b876a0" stroke-width="0.99" opacity="0.95"/><line x1="82.7" y1="48" x2="82.7" y2="88" stroke="#b876a0" stroke-width="0.71" opacity="0.99"/></g><path d="M48 84 Q48 52 64 52 Q84 52 84 84" stroke="#b876a0" stroke-width="1.9"/></g></svg>'
    + '<defs>'
    + '<clipPath id="gi-cp-h1"><circle cx="32" cy="34" r="12"/></clipPath>'
    + '<clipPath id="gi-cp-h2"><circle cx="64" cy="34" r="12"/></clipPath>'
    + '<clipPath id="gi-cp-t1"><path d="M12 84 Q12 52 32 52 Q48 52 48 84 Z"/></clipPath>'
    + '<clipPath id="gi-cp-t2"><path d="M48 84 Q48 52 64 52 Q84 52 84 84 Z"/></clipPath>'
    + '</defs>'
    + '<g fill="none" stroke="#d9b75d" stroke-linecap="round" stroke-linejoin="round">'
    // Head 1
    + '<g clip-path="url(#gi-cp-h1)" stroke-width="0.8">'
    + '<line x1="22" y1="22" x2="22" y2="46"/>'
    + '<line x1="25" y1="22" x2="25" y2="46"/>'
    + '<line x1="28" y1="22" x2="28" y2="46"/>'
    + '<line x1="31" y1="22" x2="31" y2="46"/>'
    + '<line x1="34" y1="22" x2="34" y2="46"/>'
    + '<line x1="37" y1="22" x2="37" y2="46"/>'
    + '<line x1="40" y1="22" x2="40" y2="46"/>'
    + '</g>'
    + '<circle cx="32" cy="34" r="12" stroke-width="1.8"/>'
    // Head 2
    + '<g clip-path="url(#gi-cp-h2)" stroke-width="0.8">'
    + '<line x1="54" y1="22" x2="54" y2="46"/>'
    + '<line x1="57" y1="22" x2="57" y2="46"/>'
    + '<line x1="60" y1="22" x2="60" y2="46"/>'
    + '<line x1="63" y1="22" x2="63" y2="46"/>'
    + '<line x1="66" y1="22" x2="66" y2="46"/>'
    + '<line x1="69" y1="22" x2="69" y2="46"/>'
    + '<line x1="72" y1="22" x2="72" y2="46"/>'
    + '</g>'
    + '<circle cx="64" cy="34" r="12" stroke-width="1.8"/>'
    // Torso 1
    + '<g clip-path="url(#gi-cp-t1)" stroke-width="0.8">'
    + '<line x1="14" y1="52" x2="14" y2="84"/>'
    + '<line x1="18" y1="52" x2="18" y2="84"/>'
    + '<line x1="22" y1="52" x2="22" y2="84"/>'
    + '<line x1="26" y1="52" x2="26" y2="84"/>'
    + '<line x1="30" y1="52" x2="30" y2="84"/>'
    + '<line x1="34" y1="52" x2="34" y2="84"/>'
    + '<line x1="38" y1="52" x2="38" y2="84"/>'
    + '<line x1="42" y1="52" x2="42" y2="84"/>'
    + '<line x1="46" y1="52" x2="46" y2="84"/>'
    + '</g>'
    + '<path d="M12 84 Q12 52 32 52 Q48 52 48 84" stroke-width="1.8"/>'
    // Torso 2
    + '<g clip-path="url(#gi-cp-t2)" stroke-width="0.8">'
    + '<line x1="50" y1="52" x2="50" y2="84"/>'
    + '<line x1="54" y1="52" x2="54" y2="84"/>'
    + '<line x1="58" y1="52" x2="58" y2="84"/>'
    + '<line x1="62" y1="52" x2="62" y2="84"/>'
    + '<line x1="66" y1="52" x2="66" y2="84"/>'
    + '<line x1="70" y1="52" x2="70" y2="84"/>'
    + '<line x1="74" y1="52" x2="74" y2="84"/>'
    + '<line x1="78" y1="52" x2="78" y2="84"/>'
    + '<line x1="82" y1="52" x2="82" y2="84"/>'
    + '</g>'
    + '<path d="M48 84 Q48 52 64 52 Q84 52 84 84" stroke-width="1.8"/>'
    + '</g></svg>'
};
const art=(name)=>{
  if (GOAL_ICONS[name]){
    const span = document.createElement('span');
    span.className = 'studio-art-wrap';
    span.innerHTML = GOAL_ICONS[name];
    return span;
  }
  // Fallback for build/blend/journal/patterns — keep existing WebP
  const i=document.createElement('img');i.src='assets/studio-'+name+'.webp';i.alt='';i.className='studio-art';return i;
};
const goals=q('#pageAsk .guide-goals');if(goals){[...goals.children].forEach((b,i)=>{
  // Replace any existing studio-art (svg or img) with the fresh engraved SVG
  b.querySelectorAll('.studio-art, .studio-art-wrap').forEach(n=>n.remove());
  b.prepend(art(['calm','focus','creative','sleep','social'][i]));
});}
const blend=q('#pageBlend .card'),zone=blend.querySelector('.askBlendZone'),preview=blend.querySelector('.rc13-preview');const layout=document.createElement('div');layout.className='studio-blend-layout';blend.prepend(layout);layout.append(preview,zone);zone.querySelector('.rc9-blend-intro svg')?.replaceWith(art('build'));const note=blend.querySelector('.unknown-principle');if(note)layout.after(note);
const more=q('#pageAbout .card');more.querySelectorAll('.rc7-link,.home-secondary button').forEach(b=>{const t=b.textContent.toLowerCase();const k=t.includes('journal')?'journal':t.includes('patterns')?'patterns':t.includes('blend')?'blend':null;if(k){b.querySelector('.more-art')?.remove();b.prepend(art(k));}});
})();

/* Personal evidence surface: read-only, existing statistics and temporal results. */
(()=>{
 const page=document.getElementById('pageAsk'), surface=page.querySelector('.rc13-preview');if(!surface)return;
 const lanes={calm:['CALM / MELLOW','calm'],focus:['FOCUSED / CLEAR','focus'],creative:['CREATIVE','creative'],fun:['SOCIAL / MELLOW','fun']};
 let generation=0, selection='';
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 function start(title,example=false){surface.hidden=false;surface.replaceChildren(el('div',example?'ILLUSTRATIVE EXAMPLE · NOT YOUR DATA':'YOUR RECORDED OBSERVATIONS','rc13-tag'),el('h3',title));}
 function row(name,n,total){const box=el('div','','evidence-segment-row');box.append(el('strong',name),el('p',`${n} of ${total} logged sessions · ${Math.round(100*n/total)}%`));const bar=el('div','','evidence-segments');bar.setAttribute('aria-hidden','true');if(total<=40){for(let i=0;i<total;i++)bar.append(el('i','',i<n?'recorded':''));}else{const fill=el('i','','recorded');fill.style.flex=`0 0 ${100*n/total}%`;bar.append(fill);}box.append(bar);if(total<3)box.append(el('small','Limited history'));surface.append(box);}
 function demo(){start('EXAMPLE MOOD MATRIX',true);renderMoodMatrix(surface,[{name:'UNKNOWN 001',count:5,calm:4,focus:2,creative:1,fun:3},{name:'Example B',count:5,calm:2,focus:3,creative:0,fun:1}],Object.keys(lanes),lanes,[]);}
 async function refresh(){const token=++generation;try{const stats=await computePatternStats();if(token!==generation)return;const rows=stats.rows||[];const q=selection.toLowerCase();const lane=/\b(calm|chill)\b/.test(q)?'calm':/\b(focus|focused|clear)\b/.test(q)?'focus':/\b(creative|create)\b/.test(q)?'creative':/\b(social|fun|mellow)\b/.test(q)?'fun':'';
 if(!stats.sessions.length&&!q){demo();return;}
 if(/\bsleep\b/.test(q)){start('SLEEP · INSUFFICIENT OUTCOME EVIDENCE');surface.append(el('p','Post-session sleep outcomes are not recorded. Prior-night sleep is baseline context only.'));return;}
 if(q&&!lane&&!/all lanes/.test(q)){start('QUESTION-SPECIFIC EVIDENCE');surface.append(el('p','See the answer above for this question. No mood-frequency comparison is inferred.'));return;}
 const keys=lane?[lane]:Object.keys(lanes);start(lane?`HOW OFTEN WAS ${lanes[lane][0]} RECORDED?`:'YOUR RECORDED MOOD PATTERNS');
 if(!rows.length){surface.append(el('p','No specimen-linked sessions available for comparison.'));return;}
 renderMoodMatrix(surface,rows,keys,lanes,stats.sessions);

 }catch(e){if(token===generation){start('OBSERVATIONS UNAVAILABLE');surface.append(el('p','Unable to read your history. Reopen ASK to retry.'));}}}
 document.addEventListener('ls-ask-question',e=>{selection=String(e.detail.question||'');refresh();});
 document.addEventListener('ls-ask-temporal',e=>{++generation;const {period,rows}=e.detail;start(`${period} · RECORDED SESSION FREQUENCY`);const total=rows.reduce((a,r)=>a+r.count,0);if(!total)surface.append(el('p','No matching sessions recorded.'));else rows.forEach(r=>row(r.name,r.count,total));surface.append(el('p','Share of sessions recorded in this time context, not a measure of effectiveness.'));});
 new MutationObserver(()=>{if(!page.hidden){selection='';refresh();}}).observe(page,{attributes:true,attributeFilter:['hidden']});if(!page.hidden)refresh();
})();
/* Affinity v1 presentation: same comparison authority on all surfaces. */
(()=>{
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
async function library(){const sessions=await dbGetAll();return loadStash().map(s=>({id:String(s.id),name:s.name||'UNKNOWN',records:sessions.filter(r=>String(r.stashId||'')===String(s.id))}));}
function show(host,source,rows){host.replaceChildren(el('h3','OBSERVATIONAL AFFINITY'),el('p',source.name+' · '+source.records.length+' recorded sessions'));const results=rows.filter(r=>r.id!==source.id).map(r=>({...r,...LSAffinity.compare(source.records,r.records)})).filter(r=>r.similarity!==null).sort((a,b)=>Number(b.eligible)-Number(a.eligible)||b.similarity-a.similarity);if(!results.length)host.append(el('p','No comparable recorded profiles in matching consumption and time contexts yet.'));for(const r of results){const box=el('div','','affinity-row');box.append(el('strong',r.name),el('p',r.eligible?`${r.similarity}% observed similarity`:'Insufficient evidence for a similarity ranking'));if(r.eligible){const bar=el('progress');bar.max=100;bar.value=r.similarity;box.append(bar);}box.append(el('small',`${r.a} / ${r.b} contributing sessions · ${r.coverage}% weighted coverage · support ${r.support}/100 (heuristic)`));host.append(box);}host.append(el('p','Matching recorded method and time only. Untagged sessions and missing fields excluded. Dose and baseline are not controlled. Similarity is not strain identity or a prediction.'));}
function mount(parent){const p=el('section','','affinity-panel');parent.append(p);return p;}
const stash=document.getElementById('stashDetailBody');let gen=0;if(stash)new MutationObserver(async()=>{const id=String(selectedStashId||'');if(!id||stash.querySelector('.affinity-panel'))return;const token=++gen;const p=mount(stash);p.textContent='Reading comparable observations…';try{const rows=await library();if(token!==gen||!p.isConnected||id!==String(selectedStashId))return;const r=rows.find(x=>x.id===id);if(r)show(p,r,rows);}catch(e){p.textContent='Affinity unavailable.';}}).observe(stash,{childList:true});
const constellation=document.querySelector('.constellation-panel');if(constellation){
const LSAffinityStudio=(()=>{
const el=(t,s,c)=>{const n=document.createElement(t);if(s!==undefined)n.textContent=s;if(c)n.className=c;return n;};
const groups=['Experiential','Sensory','Physical'];
function mount(host,rows,demo){const old=host.querySelectorAll('select');const prev=[old[0]?.value,old[1]?.value];host.classList.add('af-studio');host.replaceChildren(el('h3','EXPLORE AFFINITY · PERSONAL COMPARISON STUDIO'),el('p',demo?'ILLUSTRATIVE EXAMPLE · NOT YOUR DATA':'Compare recorded profiles, not strain names.'));const controls=el('div',undefined,'af-controls'),a=el('select'),b=el('select'),out=el('div');for(const [label,select] of [['Reference specimen',a],['Compare with',b]]){const l=el('label',label);l.append(select);controls.append(l);}host.append(controls,out);out.setAttribute('aria-live','polite');for(const r of rows)a.add(new Option(r.name+' · '+r.records.length+' logs',r.id));if(rows.some(r=>r.id===prev[0]))a.value=prev[0];
function draw(){out.replaceChildren();const x=rows.find(r=>r.id===a.value),y=rows.find(r=>r.id===b.value);if(!x||!y){out.append(el('p','Two specimens are needed for comparison.'));return;}out.append(el('h4',x.name+' ↔ '+y.name));const ds=LSAffinity.dimensions(x.records,y.records);const metrics=el('div',undefined,'af-metrics');for(const g of [2,1,0]){const d=ds[g],m=el('div');m.append(el('small',groups[g]+' affinity'),el('strong',d.similarity===null?'UNKNOWN':d.similarity+'%'),el('small',`${d.axes.length}/${d.total} shared fields · ${d.a} / ${d.b} contributing logs`),el('small',d.similarity===null?'Need at least two shared fields':d.limited?'Preliminary · limited evidence':'Recorded comparison · not certainty'));metrics.append(m);}out.append(metrics);if(window.LSTerpExpression)window.LSTerpExpression.compare(out,x,y);const axes=ds.flatMap(d=>d.axes);if(axes.length>=3){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 340 300');svg.setAttribute('role','img');svg.setAttribute('aria-label','Overlaid shared recorded fields, numbered below');const point=(i,v)=>[170+Math.sin(i*2*Math.PI/axes.length)*105*v/100,150-Math.cos(i*2*Math.PI/axes.length)*105*v/100];const shape=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);svg.append(n);return n;};for(const v of [25,50,75,100])shape('polygon',{points:axes.map((_,i)=>point(i,v).join(',')).join(' '),fill:'none',stroke:'#526274'});axes.forEach((d,i)=>{const [x,y]=point(i,100);shape('line',{x1:170,y1:150,x2:x,y2:y,stroke:'#526274'});const [tx,ty]=point(i,119);shape('text',{x:tx,y:ty,fill:'#ddd','font-size':11,'text-anchor':'middle'}).textContent=i+1;});for(const [key,color] of [['reference','#919e6e'],['comparison','#a87a96']])shape('polygon',{points:axes.map((d,i)=>point(i,d[key]).join(',')).join(' '),fill:color,'fill-opacity':'.2',stroke:color,'stroke-width':2});out.append(svg,el('p','Mint: '+x.name+' · Violet: '+y.name,'af-legend'));}for(const g of [2,1,0]){const d=ds[g],fold=el('details');fold.append(el('summary',groups[g]+' · inspect shared observations'));for(const v of d.axes){const line=el('div',undefined,'af-axis');line.append(el('span',(axes.indexOf(v)+1)+'. '+v.key),el('span',Math.round(v.reference)+' / '+Math.round(v.comparison)));fold.append(line);}if(!d.axes.length)fold.append(el('p','No comparable fields recorded.'));out.append(fold);}out.append(el('small','Each score is 100 minus the mean absolute difference on shared normalized fields. Physical and sensory compare across recorded contexts; experiential requires matching method and time. Missing fields excluded. Not identity or predicted effects.'));}
function neighbors(){const x=rows.find(r=>r.id===a.value);b.replaceChildren();if(!x){draw();return;}const ranked=rows.filter(r=>r.id!==x.id).map(r=>({...r,c:LSAffinity.compare(x.records,r.records)})).sort((u,v)=>Number(v.c.eligible)-Number(u.c.eligible)||(v.c.eligible&&u.c.eligible?v.c.similarity-u.c.similarity:0));for(const r of ranked)b.add(new Option(r.name,r.id));if(ranked.some(r=>r.id===prev[1]))b.value=prev[1];draw();}a.onchange=neighbors;b.onchange=draw;neighbors();}
function example(){return ['UNKNOWN 001','Example A','Example B'].map((name,i)=>({id:String(i),name,records:Array.from({length:6},(_,j)=>({consumptionMode:'FLOWER',timeContext:'AM',mood:i===2?['CREATIVE']:j<i?['CALM']:['CALM','CLEAR'],terpenes:{MYRCENE:i===2?'BACKGROUND':'DOMINANT',PINENE:'NOTICEABLE'},visualGaugeFrost:i===2?'LIGHT':'STRONG',passiveSmellIntensity:'NOTICEABLE'}))}));}return {mount,example};})();

const style=el('style');style.textContent='.af-studio .af-controls,.af-studio .af-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.af-studio .af-controls label{display:grid;gap:6px;min-width:0}.af-studio .af-controls select{width:100%;min-width:0}.af-studio .af-metrics>div{background:#202822;border:1px solid #58634b;border-radius:10px;padding:12px;display:grid;gap:4px}.af-studio .af-metrics strong{font-size:1.6rem;color:#c79654}.af-studio svg{display:block;width:100%;max-width:480px;margin:auto;background:radial-gradient(ellipse,#3d3b33,#11151e);border-radius:14px}.af-studio .af-axis{display:flex;justify-content:space-between;gap:8px;padding:5px;border-bottom:1px solid #ffffff18}.af-studio .af-legend{text-align:center}.af-studio h4{margin:14px 0 6px;color:#c79654}@media(max-width:480px){.af-studio .af-controls{grid-template-columns:1fr}}\n';constellation.append(style);style.textContent+='.af-studio .af-controls select{font-size:16px;padding:10px;background:#202822;color:#eee;border:1px solid #58634b;border-radius:8px}.af-studio details{margin:8px 0}.af-studio .af-metrics{grid-template-columns:repeat(auto-fit,minmax(145px,1fr))}';
const p=mount(constellation);let generation=0;async function refresh(){const n=++generation;try{const rows=await library();if(n===generation)LSAffinityStudio.mount(p,rows,false);}catch(e){if(n===generation)p.textContent='Affinity unavailable.';}}const page=document.getElementById('pagePatterns');new MutationObserver(()=>{if(!page.hidden)refresh();}).observe(page,{attributes:true,attributeFilter:['hidden']});constellation.querySelector('.constellation-refresh')?.addEventListener('click',refresh);refresh();
const demo=mount(constellation);const fold=el('details');fold.append(el('summary','Explore affinity example'));const example=el('div');fold.append(example);demo.append(fold);LSAffinityStudio.mount(example,LSAffinityStudio.example(),true);
}
const ask=document.getElementById('pageAsk');if(ask){const p=mount(ask.querySelector('.card')||ask);p.hidden=true;let token=0;document.addEventListener('ls-ask-question',async e=>{const n=++token,q=String(e.detail.question||'').toLowerCase();p.hidden=true;if(!/similar|resemble|affinity|acts like|closest/.test(q))return;try{const rows=await library();if(n!==token)return;p.hidden=false;const matches=rows.filter(r=>q.includes(r.name.toLowerCase()));p.replaceChildren(el('h3','OBSERVATIONAL AFFINITY'));if(matches.length===1)show(p,matches[0],rows);else p.append(el('p','Include one exact specimen name in your similarity question.'));p.scrollIntoView({block:'nearest'});}catch(e){p.hidden=false;p.textContent='Affinity unavailable.';}});}
const about=[...document.querySelectorAll('#aboutShowcase .ex-card')].find(x=>x.querySelector('h3')?.textContent.startsWith('UNKNOWN'));if(about){const p=mount(about);p.append(el('h3','EXAMPLE · RELATIONSHIPS EMERGE'));const a=Array.from({length:6},()=>({mood:['CALM','CLEAR'],consumptionMode:'FLOWER',timeContext:'AM'}));const b=Array.from({length:8},()=>({...a[0]}));b[0]={...b[0],mood:['CALM']};show(p,{id:'a',name:'UNKNOWN 001',records:a},[{id:'b',name:'Example known specimen',records:b}]);p.prepend(el('small','ILLUSTRATIVE EXAMPLE · NOT YOUR DATA'));}
})();
/* Compact evidence matrix; counts retain existing denominator. */
function renderMoodMatrix(host,rows,keys,lanes,sessions){
 const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n;};
 const totals=keys.map(k=>[k,rows.reduce((a,r)=>a+(r[k]||0),0)]).sort((a,b)=>b[1]-a[1]);const count=rows.reduce((a,r)=>a+r.count,0);
 host.append(el('p',`${rows.length} profiles · ${count} linked logs. ${totals[0][1]?lanes[totals[0][0]][0]+' is '+(totals.filter(x=>x[1]===totals[0][1]).length>1?'joint most':'most')+' frequently tagged ('+totals[0][1]+' logs).':'No matching tags recorded.'} ${rows.filter(r=>r.count<3).length} profiles have fewer than 3 logs.`,'matrix-summary'));
 const wrap=el('div',undefined,'matrix-wrap'),table=el('table',undefined,'mood-matrix'),head=el('tr');['Specimen',...keys.map(k=>({calm:'Calm',focus:'Focus',creative:'Create',fun:'Social'}[k])),'Logs'].forEach(t=>head.append(el('th',t)));const thead=el('thead');thead.append(head);table.append(thead);const body=el('tbody');table.append(body);wrap.append(table);host.append(wrap);
 const detail=el('div','Select a specimen to inspect its evidence.','matrix-detail');host.append(detail);detail.setAttribute('aria-live','polite');
 for(const r of rows){const tr=el('tr'),td=el('td'),button=el('button',r.name||'UNKNOWN','matrix-name');button.type='button';td.append(button);tr.append(td);for(const k of keys){const n=r[k]||0;const cell=el('td',n?`${n}/${r.count}`:'—',n?'matrix-hit matrix-'+k:'matrix-empty');tr.append(cell);}tr.append(el('td',String(r.count)));body.append(tr);button.onclick=()=>{detail.replaceChildren(el('strong',r.name||'UNKNOWN'),el('p',r.count<3?'Limited history · fewer than 3 logs':'Recorded history · not a reliability estimate'));const stash=r.stashId?loadStash().find(s=>String(s.id)===String(r.stashId)):null;const photo=stash&&getStashPhoto(stash);if(photo&&/^data:image\//i.test(photo)){const img=el('img');img.src=photo;img.alt='Recorded specimen photograph';detail.append(img);}keys.forEach(k=>{const n=r[k]||0;detail.append(el('p',`${lanes[k][0]}: ${n} of ${r.count} logs (${Math.round(100*n/r.count)}%)`));});};}
 host.append(el('small','Counts are matching tags / all logged sessions. — means not recorded, not absent. Named and UNKNOWN specimens have equal standing. Frequency is not effectiveness.'));
}

/* PANORAMA02: presentation only; existing navigation and records untouched. */
(()=>{
 const shell=document.querySelector('.shell');
 const mast=document.createElement('div');mast.className='panorama02-mast';
 const img=document.createElement('img');img.src='assets/home-panorama05.webp';img.alt='LIFTED STATES — Personal Cannabis Observation System';mast.append(img);shell.prepend(mast);
 for(const [id,title,subtitle,file] of [['pageEdible','EDIBLES','PERSONAL EXPERIENCE TIMELINE','session-edible-r06.webp'],['pageJournal','JOURNAL','PERSONAL OBSERVATION ARCHIVE','studio-journal.webp']]){
  const page=document.getElementById(id),banner=page.querySelector('.ls-section-banner');
  const art=document.createElement('img');art.src='assets/'+file;art.alt='';art.className='panorama02-dept-art';
  const copy=document.createElement('div');const heading=document.createElement('h2');heading.textContent=title;const sub=document.createElement('small');sub.textContent=subtitle;copy.append(heading,sub);
  banner.classList.add('panorama02-dept');banner.replaceChildren(art,copy);
 }
})();
;(()=>{const hero=document.querySelector('#pageHome .lshero');if(hero){const art=document.createElement('img');art.className='botanical-main-art';art.src='assets/botanical-hero.webp';art.alt='Engraved rooted cannabis leaf with lunar phases';hero.append(art);}})();

;(()=>{const hero=document.querySelector('#pageHome .lshero');if(!hero)return;const title=document.createElement('h2');title.className='botanical-title';title.textContent='LIFTED STATES';const sub=document.createElement('p');sub.className='botanical-subtitle';sub.textContent='PERSONAL OBSERVATION JOURNAL';const rule=document.createElement('div');rule.className='botanical-rule';rule.setAttribute('aria-hidden','true');rule.textContent='◆';hero.prepend(title,sub,rule);})();

;(()=>{const names=new Set(["track_icon-alpha02.png", "track_instrument-alpha02.png", "tune_icon-alpha02.png", "blend_icon-alpha02.png", "blend_instrument-alpha02.png", "learn_icon-alpha02.png", "session-flower-r06.webp", "session-flower-r07.webp", "session-vape-r06.webp", "session-edible-r06.webp", "nav-home-alpha01.webp", "nav-stash-alpha01.webp", "nav-session-alpha01.webp", "nav-ask-alpha01.webp", "nav-more-alpha01.webp", "ask-guide-r04.webp", "ask-sleep-r04.webp", "ask-steady-r04.webp", "ask-different-r04.webp", "ask-all-r04.webp", "studio-calm.webp", "studio-focus.webp", "studio-creative.webp", "studio-sleep.webp", "studio-social.webp", "studio-blend.webp", "studio-build.webp", "studio-journal.webp", "studio-patterns.webp"]);for(const img of document.querySelectorAll('img[src]')){const src=img.getAttribute('src');if(src.startsWith('assets/')&&names.has(src.slice(7)))img.src=src+'?v=uda05';} })();
;(()=>{const hero=document.querySelector('#pageHome .lshero');if(!hero)return;const copy=document.createElement('div');copy.className='engraved-heading';for(const el of hero.querySelectorAll('.botanical-title,.botanical-subtitle,.botanical-rule'))copy.append(el);hero.prepend(copy);const about=[...document.querySelectorAll('.nav .tab')].find(b=>b.textContent.trim().toUpperCase().endsWith('ABOUT'));if(about){const slot=about.querySelector('.ls-nav-icon');if(slot){const img=new Image();img.src='assets/engraved-about.webp';img.alt='';slot.replaceChildren(img);}}})();
/* Universal design authority */
(()=>{const assets={stash:'nav-stash-alpha01.webp',mic:'track_icon-alpha02.png',ask:'nav-ask-alpha01.webp',more:'nav-more-alpha01.webp',blend:'blend_icon-alpha02.png',book:'learn_icon-alpha02.png',tune:'tune_icon-alpha02.png',patterns:'studio-patterns.webp',edible:'session-edible-r06.webp',about:'botanical-hero-clear.webp'};const image=k=>{const i=new Image();i.src='assets/'+assets[k]+'?v=uda04';i.alt='';i.className='uda-icon';return i;};const rows=[['Stash','MY STASH','PERSONAL SPECIMEN LIBRARY','Your recorded specimens and profiles.','stash'],['Sessions','NEW SESSION','PERSONAL OBSERVATION STUDIO','Record an experience.','mic'],['Ask','ASK','PERSONAL INTELLIGENCE STUDIO','Explore your recorded observations.','ask'],['About','MORE','SETTINGS & DATA','Manage your journal and local records.','more'],['Details','SESSION DETAILS','PERSONAL SENSORY STUDIO','Record the details of your experience.','tune'],['Edible','EDIBLES','PERSONAL EXPERIENCE TIMELINE','Record your edible experience.','edible'],['Blend','BLEND','PERSONAL PAIRING STUDIO','Explore a pairing from your recorded stash.','blend'],['Patterns','MY PATTERNS','PERSONAL EXPERIENCE PROFILE','Review your recorded patterns and relationships.','patterns'],['Journal','JOURNAL','PERSONAL OBSERVATION ARCHIVE','Review your session records.','book'],['Showcase','ABOUT','PERSONAL OBSERVATION JOURNAL','Discover LIFTED STATES.','about']];for(const [id,title,sub,desc,k] of rows){const p=document.getElementById('page'+id);if(!p)continue;let h=p.querySelector(':scope > .ls-section-banner')||p.querySelector('.ab-banner');if(!h){h=document.createElement('div');p.prepend(h);}h.className='uda-header';const c=document.createElement('div');c.className='uda-copy';for(const [tag,cls,txt] of [['h2','uda-title',title],['div','uda-sub',sub],['p','uda-description',desc]]){const n=document.createElement(tag);n.className=cls;n.textContent=txt;c.append(n);}h.replaceChildren(c,image(k));}const aliases={'studio-blend.webp':'blend','studio-build.webp':'blend','ask-different-r04.webp':'blend','studio-journal.webp':'book','nav-session-alpha01.webp':'mic'};function sync(){for(const i of document.querySelectorAll('img.studio-art,img.more-art,img.ask02-art,.ls-nav-icon img,img.ns2-mic')){const f=i.getAttribute('src').split('?')[0].split('/').pop(),k=aliases[f];if(k&&f!==assets[k])i.src='assets/'+assets[k]+'?v=uda04';}for(const s of document.querySelectorAll('.rc8-icon')){if(s.querySelector('img'))continue;const t=s.parentElement.textContent.toLowerCase(),k=/blend|different/.test(t)?'blend':/journal|note|history/.test(t)?'book':/pattern|trend/.test(t)?'patterns':/record|audio|voice/.test(t)?'mic':/stash|specimen/.test(t)?'stash':/detail|sensory|context|intensity/.test(t)?'tune':null;if(k)s.replaceChildren(image(k));}for(const s of document.querySelectorAll('svg.ns3-rec-icon')){const i=image('mic');i.classList.add('ns3-rec-icon');s.replaceWith(i);}}sync();let pending=false;new MutationObserver(()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;sync();});}}).observe(document.body,{childList:true,subtree:true});})();
/* UDA05: instrument tour, read-only presentation */
(()=>{const root=document.getElementById('aboutShowcase');if(!root)return;const copy=[['Every specimen tells a story.','Record frost, density, hairs, aroma and personal rating. Compare your descriptive profiles over time; they do not establish chemical identity.'],['Describe what you perceive.','Explore recorded sensory impressions. Repeated observations can make your profile more informative. These are not laboratory concentrations.'],['Explore relationships within your collection.','BLEND explores pairings using recorded profiles. More observations can provide a richer basis for comparison, not a guarantee of effects.'],['Discover your relationship with time.','Review which specimens appear in morning, mid-day, evening and night records. Recurring routines may become clearer. Frequency is not effectiveness.'],['Capture the experience while it is happening.','Speak naturally and preserve what you notice for later review. No specialized terminology is required. Every saved session adds to your history.'],['Go beyond liking or disliking a specimen.','Explore calm or wired, clear or foggy, and social or solo observations. These distinctions help organize your own experiences.'],['Ask your own history.','Type or speak a question, review the transcript when available, and explore saved observations. More relevant records can make answers more informative.'],['One observation is a beginning. Many may reveal a pattern.','Review recurring characteristics and changes across your history. Consistent observations provide more evidence, not guaranteed future outcomes.'],['Observe an experience as it develops.','Record observations at different moments and revisit the progression rather than reducing it to one rating. The timeline is not a prediction.'],['What if you did not know the name?','Names can shape expectations. UNKNOWN specimens have equal standing. Record characteristics and experiences, then explore relationships. Let the plant and the user decide together.']];root.querySelectorAll('.ex-card').forEach((a,i)=>{if(!copy[i])return;const d=document.createElement('div');d.className='uda-tour-copy';const h=document.createElement('strong');h.textContent=copy[i][0];const p=document.createElement('p');p.textContent=copy[i][1];d.append(h,p);a.querySelector('.ex-stage').after(d);});const growth=document.createElement('section');growth.className='uda-growth';growth.innerHTML='<h2>YOUR JOURNAL GROWS WITH YOU</h2><p>Your first observation is the beginning, not the finished picture. As you record more specimens, sessions and experiences, your fingerprints can become more detailed, your constellation more populated and your comparisons more informative.</p><p>Consistent, relevant observations can improve the depth and reliability of personal patterns. More records alone do not guarantee accuracy. Some instruments need enough comparable observations before meaningful results emerge.</p><strong>Observation before classification. Experience before expectation.</strong>';root.querySelector('.ab-intro').after(growth);const mature=document.createElement('section');mature.className='uda-growth';mature.innerHTML='<h2>MATURE JOURNAL SHOWCASE</h2><p>Explore fictional examples of developed profiles. These are not your records or promised outcomes.</p><div class="uda-mature-grid"></div><p>STASH COVERAGE summarizes the range of recorded experience lanes in your collection, not effectiveness.</p>';growth.after(mature);const grid=mature.querySelector('.uda-mature-grid');for(const [title,src,desc] of [['MY CONSTELLATION','uda05-constellation.webp','Nearby specimens share similar recorded calm and focus frequencies, not necessarily identity.'],['EXPLORE AFFINITY','uda05-affinity.webp','Compare shared physical, sensory and experiential fields. Missing fields remain unknown.']]){const a=document.createElement('article');a.innerHTML=`<h3>${title}</h3><div class="uda-example-slot"></div><p>${desc}</p><small>ILLUSTRATIVE EXAMPLE · NOT YOUR DATA</small>`;grid.append(a);const source=title==='MY CONSTELLATION'?document.querySelector('.atlas-example'):[...document.querySelectorAll('.constellation-panel .af-studio')].find(n=>n.querySelector('p')?.textContent==='ILLUSTRATIVE EXAMPLE · NOT YOUR DATA');const slot=a.querySelector('.uda-example-slot');if(source){const clone=source.cloneNode(true);clone.querySelectorAll('select,button,details').forEach(n=>n.remove());clone.querySelectorAll('[tabindex]').forEach(n=>{n.removeAttribute('tabindex');n.removeAttribute('role');});slot.append(clone);}else{slot.textContent='See the fictional example in MY PATTERNS.';}}})();

// UDA07: read-only personal terpene expression; no new storage or inferred chemistry.
(()=>{
const levels=['NOT_PRESENT','BACKGROUND','NOTICEABLE','DOMINANT'];
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function profile(records){return TERPENES.map(t=>{const counts=levels.map(v=>records.filter(s=>s.terpenes?.[t.key]===v).length);const n=counts.reduce((a,b)=>a+b,0);return {...t,counts,n,missing:records.length-n,mean:n?counts.reduce((a,b,i)=>a+b*i,0)/(3*n):null};});}
function compare(host,x,y){const fold=el('details',undefined,'te-fold');fold.append(el('summary','Perceived terpene comparison'),el('p','Mean recorded intensity, not chemical concentration. Each value includes its observation count.'));const a=profile(x.records),b=profile(y.records);a.forEach((t,i)=>{const r=el('div',undefined,'te-compare');r.append(el('strong',t.name),el('span',t.mean===null?'UNKNOWN':Math.round(t.mean*100)+'% · '+t.n+'/'+x.records.length),el('span',b[i].mean===null?'UNKNOWN':Math.round(b[i].mean*100)+'% · '+b[i].n+'/'+y.records.length));fold.append(r);});fold.append(el('small','Left: '+x.name+' · Right: '+y.name+'. Unequal coverage limits interpretation.'));host.append(fold);}
window.LSTerpExpression={profile,compare};
const page=document.getElementById('pagePatterns');if(!page)return;
const panel=el('section',undefined,'constellation-panel te-panel');const heading=el('h2','TERPENE EXPRESSION');const img=el('img');img.src='assets/learn_icon-alpha02.png';img.alt='';heading.prepend(img);panel.append(heading,el('p','Learn the aromas. Explore what you have actually recorded.'));
const guide=el('details',undefined,'te-fold');guide.append(el('summary','Terpene field guide'),el('p','Terpenes are aromatic compounds found in many plants. Familiar aromas are reference points, not proof that a compound is present.'));TERPENES.forEach(t=>{const r=el('div',undefined,'te-guide');const name=el('strong',t.name);name.style.borderLeft='3px solid rgb('+t.hue+')';r.append(name,el('p',t.hint));guide.append(r);});guide.append(el('p','Your experience comes first. No aroma establishes a chemical concentration or predicts an effect.'));panel.append(guide);
const fold=el('details',undefined,'te-fold');fold.append(el('summary','My recorded expression'));const body=el('div');fold.append(body);panel.append(fold);const anchor=page.querySelector('.patternGrid');if(anchor)anchor.before(panel);else page.querySelector('.card').append(panel);
let generation=0;async function refresh(){const token=++generation;try{const records=await dbGetAll();if(token!==generation)return;const rows=profile(records),n=rows.reduce((a,r)=>a+r.n,0);body.replaceChildren(el('p',records.length+' sessions · '+n+'/'+(records.length*6)+' recorded observations'));if(!n){body.append(el('p','UNKNOWN · No terpene observations yet. Recording is optional.'));return;}body.append(el('small','Not perceived / Background / Noticeable / Dominant / Unrecorded'));for(const t of rows){const row=el('div',undefined,'te-row');row.append(el('strong',t.name),el('small',t.n+'/'+records.length+' recorded'));const bar=el('div',undefined,'te-bar');bar.setAttribute('aria-hidden','true');[...t.counts,t.missing].forEach((v,i)=>{if(!v)return;const seg=el('span');seg.style.flexGrow=v;seg.style.background=i===4?'#77777722':i===0?'#77777788':'rgba('+t.hue+','+[0,.35,.65,1][i]+')';bar.append(seg);});row.append(bar,el('small',[...t.counts,t.missing].join(' / ')));body.append(row);}body.append(el('p','Blank entries are excluded from intensity calculations. Not perceived is an explicit zero. These are personal observations, not laboratory measurements.'));}catch(e){if(token===generation)body.textContent='Observation history unavailable. Your records have not changed.';}}
fold.addEventListener('toggle',()=>{if(fold.open)refresh();});new MutationObserver(()=>{if(!page.hidden&&fold.open)refresh();}).observe(page,{attributes:true,attributeFilter:['hidden']});refresh();
// Refresh the already-mounted affinity studio when its selectors are used.
})();

/* ============================================================
 * STAR MAP enhancements (UDA14)
 * - MST connections draw a constellation shape between stars
 * - Label collision avoidance pushes overlapping names apart
 * - Lines render BEHIND stars, gold with glow
 * ============================================================ */
;(()=>{
  const NS = 'http://www.w3.org/2000/svg';

  function enhanceStarMap(svg){
    if (!svg) return;
    const stars = [...svg.querySelectorAll('.starmap-star')];
    if (stars.length < 2) return;

    // 1) Remove any previously drawn MST lines or old faint connections
    svg.querySelectorAll('.starmap-mst').forEach(l => l.remove());
    // Also kill the baked-in muted-pink lines (they used stroke="#a87a96")
    svg.querySelectorAll('line').forEach(l => {
      const s = (l.getAttribute('stroke')||'').toLowerCase();
      if (s === '#a87a96') l.remove();
    });

    const pts = stars.map(s => ({
      cx: +s.getAttribute('cx'),
      cy: +s.getAttribute('cy'),
      r:  +s.getAttribute('r') || 6,
      el: s
    }));

    // 1b) CLUSTER SPREAD — when multiple stars land at the same mood coord,
    // detect their cluster and rearrange them in a ring around the centroid.
    // Each star carries its matched name/desc labels along via nearest-neighbor matching.
    const CLUSTER_RADIUS = 60; // wider — was 28; many strains share identical mood profiles
    const nameLabels0 = [...svg.querySelectorAll('.starmap-name-label')];
    const descLabels0 = [...svg.querySelectorAll('.starmap-desc-label')];
    function matchLabel(labels, x, y){
      // Find the closest label to this star position (name labels sit above star, desc below)
      let best = null;
      labels.forEach(l => {
        const lx = +l.getAttribute('x');
        const ly = +l.getAttribute('y');
        const d = Math.hypot(lx - x, ly - y);
        if (!best || d < best.d) best = { l, d };
      });
      return best ? best.l : null;
    }
    pts.forEach(p => {
      p.nameLabel = matchLabel(nameLabels0, p.cx, p.cy - p.r - 7);
      p.descLabel = matchLabel(descLabels0, p.cx, p.cy + p.r + 14);
    });
    const clusters = [];
    pts.forEach(p => {
      const c = clusters.find(cl =>
        Math.hypot(cl.x - p.cx, cl.y - p.cy) < CLUSTER_RADIUS
      );
      if (c){
        c.members.push(p);
        c.x = (c.x * (c.members.length-1) + p.cx) / c.members.length;
        c.y = (c.y * (c.members.length-1) + p.cy) / c.members.length;
      } else {
        clusters.push({ x: p.cx, y: p.cy, members: [p] });
      }
    });
    const vb = (svg.getAttribute('viewBox') || '0 0 400 300').split(' ').map(Number);
    const fcx = vb[0] + vb[2]/2, fcy = vb[1] + vb[3]/2;
    clusters.forEach(cl => {
      if (cl.members.length < 2) return;
      const ringR = 52 + cl.members.length * 10; // bigger — was 32 + Nx8
      const step = (2 * Math.PI) / cl.members.length;
      const start = Math.atan2(cl.y - fcy, cl.x - fcx);
      cl.members.forEach((m, i) => {
        const a = start + i * step;
        const nx = cl.x + Math.cos(a) * ringR;
        const ny = cl.y + Math.sin(a) * ringR;
        m.el.setAttribute('cx', nx);
        m.el.setAttribute('cy', ny);
        if (m.nameLabel){
          m.nameLabel.setAttribute('x', nx);
          m.nameLabel.setAttribute('y', ny - m.r - 7);
        }
        if (m.descLabel){
          m.descLabel.setAttribute('x', nx);
          m.descLabel.setAttribute('y', ny + m.r + 14);
        }
        m.cx = nx; m.cy = ny;
      });
    });

    // 2) Minimum Spanning Tree via Prim's — forms the constellation shape
    const n = pts.length;
    const inTree = new Array(n).fill(false);
    inTree[0] = true;
    const edges = [];
    while (edges.length < n - 1){
      let best = null;
      for (let i = 0; i < n; i++){
        if (!inTree[i]) continue;
        for (let j = 0; j < n; j++){
          if (inTree[j]) continue;
          const d = Math.hypot(pts[i].cx - pts[j].cx, pts[i].cy - pts[j].cy);
          if (!best || d < best.d) best = { i, j, d };
        }
      }
      if (!best) break;
      inTree[best.j] = true;
      edges.push(best);
    }

    // 3) Ensure a <defs> with a gold-glow filter exists once
    let defs = svg.querySelector('defs.starmap-defs');
    if (!defs){
      defs = document.createElementNS(NS, 'defs');
      defs.setAttribute('class', 'starmap-defs');
      defs.innerHTML = `
        <filter id="starmapGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.2" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <linearGradient id="starmapLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#d9b75d" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#8aa37a" stop-opacity="0.55"/>
        </linearGradient>`;
      svg.insertBefore(defs, svg.firstChild);
    }

    // 4) Draw MST lines BEHIND stars
    const firstStar = svg.querySelector('.starmap-star');
    edges.forEach(e => {
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', pts[e.i].cx);
      line.setAttribute('y1', pts[e.i].cy);
      line.setAttribute('x2', pts[e.j].cx);
      line.setAttribute('y2', pts[e.j].cy);
      line.setAttribute('stroke', '#d9b75d');
      line.setAttribute('stroke-width', '1.1');
      line.setAttribute('opacity', '0.55');
      line.setAttribute('filter', 'url(#starmapGlow)');
      line.setAttribute('class', 'starmap-mst');
      if (firstStar) svg.insertBefore(line, firstStar);
      else svg.appendChild(line);
    });

    // 5) Label collision avoidance — name labels above, desc labels below
    const nameLabels = [...svg.querySelectorAll('.starmap-name-label')];
    const descLabels = [...svg.querySelectorAll('.starmap-desc-label')];

    function fixCollisions(labels, direction, dedupe){
      // direction: -1 push up, +1 push down
      // dedupe: if true, hide labels whose exact text already appears nearby
      const placed = [];
      labels.sort((a,b) => (+a.getAttribute('y')) - (+b.getAttribute('y')));
      labels.forEach(lbl => {
        const x = +lbl.getAttribute('x');
        let y = +lbl.getAttribute('y');
        const txt = (lbl.textContent || '').trim();
        const fontSize = +lbl.getAttribute('font-size') || 11;
        const w = txt.length * fontSize * 0.5 + 4;
        const h = fontSize + 2;
        // DEDUPE: If this same text is already shown within ~90px, hide this one
        if (dedupe && txt){
          const dup = placed.find(p => p.txt === txt && Math.abs(p.x - x) < 90 && Math.abs(p.y - y) < 60);
          if (dup){ lbl.setAttribute('opacity', '0'); lbl.setAttribute('aria-hidden', 'true'); return; }
        }
        let attempts = 0;
        while (attempts < 10 && placed.some(p =>
          Math.abs(p.x - x) < (p.w + w)/2 && Math.abs(p.y - y) < h
        )){
          y += direction * (h + 1);
          attempts++;
        }
        lbl.setAttribute('y', y);
        placed.push({ x, y, w, h, txt });
      });
    }
    fixCollisions(nameLabels, -1, false);  // push names UP; never dedupe (names are unique IDs)
    fixCollisions(descLabels, +1, true);   // push descriptors DOWN + dedupe (CALM CALM CALM -> CALM)
  }

  function sweep(){
    document.querySelectorAll('.starmap-panel svg').forEach(enhanceStarMap);
  }

  // Initial attempt + periodic re-scans while the panel is populating
  setTimeout(sweep, 400);
  setTimeout(sweep, 1000);
  setTimeout(sweep, 2500);

  // Re-run when the panel's subtree changes (refresh clears + redraws)
  const mo = new MutationObserver((muts) => {
    for (const m of muts){
      if (m.target && m.target.closest && m.target.closest('.starmap-panel')){
        clearTimeout(sweep._t);
        sweep._t = setTimeout(sweep, 120);
        return;
      }
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });

  // Refresh button
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('.constellation-refresh')){
      setTimeout(sweep, 350);
    }
  });
})();
