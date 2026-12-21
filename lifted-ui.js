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
(()=>{const paths={home:'M3 10l9-7 9 7v11h-6v-7H9v7H3z',stash:'M4 7h16v14H4z M8 7V3h8v4 M8 12h8 M8 16h8',mic:'M9 3h6v12H9z M5 11v2a7 7 0 0014 0v-2 M12 20v3 M8 23h8',ask:'M3 4h18v13H9l-6 4z M8 9h8 M8 13h5',menu:'M3 6h18 M3 12h18 M3 18h18',leaf:'M12 21V4 M12 16Q2 15 3 6Q12 7 12 16 M12 16Q22 15 21 6Q12 7 12 16',chart:'M4 20V13h4v7 M10 20V8h4v12 M16 20V3h4v17',blend:'M12 3a6 6 0 100 12 6 6 0 000-12 M7 10a6 6 0 100 12 6 6 0 000-12 M17 10a6 6 0 100 12 6 6 0 000-12',trend:'M3 19l6-7 5 3 7-10 M15 5h6v6',timer:'M9 2h6 M12 6a8 8 0 100 16 8 8 0 000-16 M12 9v5l3 2',book:'M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3z',eye:'M2 12Q12 1 22 12Q12 23 2 12 M12 8a4 4 0 100 8 4 4 0 000-8',flask:'M9 3h6 M10 3v7L4 20h16l-6-10V3 M7 15h10',target:'M12 3a9 9 0 100 18 9 9 0 000-18 M12 8a4 4 0 100 8 4 4 0 000-8',vape:'M5 19l12-12 3 3L8 22z M17 4l2-2 M21 6l2-2'};const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;const add=(e,k)=>{const s=document.createElement('span');s.className='rc8-icon';s.setAttribute('aria-hidden','true');s.innerHTML=svg(k);e.prepend(s)};document.querySelectorAll('.ls-nav-icon').forEach((e,i)=>{const k=['home','stash','session','ask','more'][i];if(!k)return;const img=document.createElement('img');img.src='assets/nav-'+k+'-alpha01.webp';img.alt='';img.onerror=()=>{e.innerHTML=svg(['home','stash','mic','ask','menu'][i]);};e.replaceChildren(img);});document.querySelectorAll('.ls-action-icon').forEach((e,i)=>e.innerHTML=svg(['leaf','chart','blend','trend','timer','book'][i]));document.querySelectorAll('#pageDetails .sessionFold>summary').forEach((e,i)=>add(e,['target','eye','flask','book'][i]));(()=>{const map={askPromptGuide:'navigate',askPromptSleep:'sleep',askPromptConsistent:'steady',askPromptWeird:'blend',askPromptTranscript:'all-lanes',askPromptBlend:'blend'};document.querySelectorAll('.askPromptGrid .askQuick').forEach(e=>{const k=map[e.id];if(!k)return;const s=document.createElement('span');s.className='rc8-icon rc8-icon--engraved';s.setAttribute('aria-hidden','true');const img=document.createElement('img');img.src='assets/engraved/'+k+'.png';img.alt='';img.style.cssText='width:28px;height:28px;object-fit:contain;display:block';s.append(img);e.prepend(s);});})();document.querySelectorAll('.rc7-modes button').forEach(e=>add(e,({FLOWER:'leaf',VAPE:'vape',EDIBLE:'timer'})[e.dataset.mode]||'target'));})();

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
const ask=q('#pageAsk .card'),prompt=q('.askPromptGrid'),input=by('askInput').closest('.row'),askExamples=q('.askExamples');const intro=el('div','rc11-ask-intro');intro.append(el('div','rc11-bubble','◯'),el('h3','','Ask your data'),el('p','','Explore your saved stash and session observations.'));ask.prepend(intro);prompt.after(input);input.classList.add('rc11-question');by('askInput').placeholder='Type any question about your own history — in plain English';if(askExamples)input.after(askExamples);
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
 // Terpene metadata — matches app.html TERPENES constant (keep in sync).
 const TERP_META={MYRCENE:{name:'Myrcene',hue:'168,112,255',hint:'Earthy, musky · hops'},CARYOPHYLLENE:{name:'Caryophyllene',hue:'255,124,58',hint:'Peppery · black pepper'},LIMONENE:{name:'Limonene',hue:'255,214,74',hint:'Citrus · citrus peel'},PINENE:{name:'Pinene',hue:'78,214,120',hint:'Pine · pine needles'},LINALOOL:{name:'Linalool',hue:'124,196,255',hint:'Floral · lavender'},TERPINOLENE:{name:'Terpinolene',hue:'84,234,186',hint:'Herbal, floral, pine'}};
 const LEVELS=[{v:'NOT_PRESENT',label:'NP',title:'Not present'},{v:'BACKGROUND',label:'BG',title:'Background'},{v:'NOTICEABLE',label:'N',title:'Noticeable'},{v:'DOMINANT',label:'D',title:'Dominant'}];
 const loadStash=()=>{try{return JSON.parse(localStorage.getItem('sv_stash_v1')||'[]');}catch(e){return [];}};
 const saveStash=(arr)=>localStorage.setItem('sv_stash_v1',JSON.stringify(arr));

 // Build the DIRECT IMPRESSION chips row for a strain's terpenes object (or empty string).
 const buildChips=(directTerp)=>{
  if(!directTerp||!Object.keys(directTerp).length)return '';
  const parts=Object.keys(TERP_META).map(k=>{
   const v=String(directTerp[k]||'').toUpperCase();
   if(!v)return '';
   const lvl=v==='DOMINANT'?'D':v==='NOTICEABLE'?'N':v==='BACKGROUND'?'BG':v==='NOT_PRESENT'?'NP':'';
   const m=TERP_META[k];
   return '<span class="stash-direct-chip stash-direct-'+v+'" title="'+m.name+': '+v.replace('_',' ').toLowerCase()+'"><i style="background:rgb('+m.hue+')"></i>'+m.name.slice(0,4)+' '+lvl+'</span>';
  }).filter(Boolean).join('');
  return '<div class="stash-direct-row"><em>DIRECT IMPRESSION</em><div class="stash-direct-terp">'+parts+'</div></div>';
 };

 // Build the inline capture form (initially hidden). Current = starting values from strain.terpenes.
 const buildCaptureForm=(current)=>{
  const legend='<div class="stash-terp-legend">'+LEVELS.map(l=>'<span><b>'+l.label+'</b> '+l.title+'</span>').join('')+'</div>';
  const rows=Object.keys(TERP_META).map(k=>{
   const m=TERP_META[k];
   const picked=String(current[k]||'').toUpperCase();
   return '<div class="stash-terp-row"><span class="stash-terp-name"><i style="background:rgb('+m.hue+')"></i><b>'+m.name+'</b><em>'+m.hint+'</em></span><div class="stash-terp-levels" data-terp="'+k+'">'+LEVELS.map(l=>'<button type="button" class="stash-terp-lvl'+(picked===l.v?' is-active stash-terp-lvl-'+l.v:'')+'" data-level="'+l.v+'" title="'+l.title+'">'+l.label+'</button>').join('')+'</div></div>';
  }).join('');
  return '<div class="stash-terp-capture-form" hidden><p class="stash-terp-capture-note">Pick what you perceive for each terpene. Tap an active level again to clear it. Saves right here.</p>'+legend+'<div class="stash-terp-rows">'+rows+'</div><div class="stash-terp-actions"><button type="button" class="stash-terp-save">Save impression</button><button type="button" class="stash-terp-clear">Clear all</button><button type="button" class="stash-terp-cancel">Cancel</button><span class="stash-terp-status"></span></div></div>';
 };

 // Re-render the chips row + capture toggle text after save, no full re-render needed.
 const refreshChips=(box,id)=>{
  const strain=loadStash().find(s=>String(s.id)===String(id));
  const directTerp=strain&&strain.terpenes&&Object.keys(strain.terpenes).length?strain.terpenes:null;
  const old=box.querySelector('.stash-direct-row');
  if(old)old.remove();
  if(directTerp){
   // Insert chips right before the session-averaged readout table, matching initial build order
   const chipsHtml=buildChips(directTerp);
   const marker=box.querySelector('.terp-readout');
   const temp=document.createElement('div');temp.innerHTML=chipsHtml;
   if(marker)marker.before(temp.firstElementChild);
  }
  const toggle=box.querySelector('.stash-terp-capture-toggle');
  if(toggle){
   const main=toggle.querySelector('.stash-terp-toggle-main');
   if(main)main.textContent=(directTerp?'Update what you smell':'What do you smell?')+' \u2192';
  }
 };

 const decorate=async()=>{const card=detail.querySelector('.stashDetailCard');if(!card||card.querySelector('.stash-perceived-disc'))return;const id=selectedStashId;try{const stats=await computePatternStats();if(id!==selectedStashId||!card.isConnected||card.querySelector('.stash-perceived-disc'))return;const row=stats.rows.find(r=>r.stashId===String(id));if(!row)return;
  const strain=loadStash().find(s=>String(s.id)===String(id));
  const directTerp=strain&&strain.terpenes&&Object.keys(strain.terpenes).length?strain.terpenes:null;
  const captureToggle='<button type="button" class="stash-terp-capture-toggle" aria-expanded="false"><span class="stash-terp-toggle-kicker">EXPLORE TERPENES</span><span class="stash-terp-toggle-main">'+(directTerp?'Update what you smell':'What do you smell?')+' \u2192</span></button>';
  const box=document.createElement('section');
  box.className='stash-perceived-disc';
  const coa=strain&&strain.coa&&strain.coa.terps?strain.coa:null;
  // Source line tells the user which inputs are feeding the dial.
  const hasCoaForLine=coa&&coa.terps&&Object.keys(coa.terps).some(k=>Number(coa.terps[k])>0);
  const sourceLineParts=[];
  if(hasCoaForLine)sourceLineParts.push('lab-verified COA');
  if(directTerp)sourceLineParts.push('your direct impression');
  if(row.count>0)sourceLineParts.push(row.count+' linked session'+(row.count===1?'':'s'));
  const sourceLine = sourceLineParts.length
    ? 'Blends '+sourceLineParts.join(' + ')+'.'
    : 'No observations recorded yet.';
  const coaTerps=coa?coa.terps:{};
  const coaTerpKeys=['myrcene','caryophyllene','limonene','pinene_alpha','pinene_beta','linalool','terpinolene','humulene'];
  const coaTerpLabels={myrcene:'Myrcene',caryophyllene:'β-Caryophyllene',limonene:'Limonene',pinene_alpha:'α-Pinene',pinene_beta:'β-Pinene',linalool:'Linalool',terpinolene:'Terpinolene',humulene:'Humulene'};
  const coaHasData=coa&&coaTerpKeys.some(k=>Number(coaTerps[k])>0);
  const coaKnownCount=coaHasData?coaTerpKeys.filter(k=>Number(coaTerps[k])>0).length:0;
  const coaToggle='<button type="button" class="stash-coa-toggle" aria-expanded="false"><span class="stash-coa-toggle-kicker">LAB-VERIFIED DATA</span><span class="stash-coa-toggle-main">'+(coaHasData?'Edit COA ('+coaKnownCount+'/'+coaTerpKeys.length+' terpenes)':'Add COA data')+' \u2192</span></button>';
  const coaRow=(k)=>'<div class="stash-coa-row"><label class="stash-coa-label" for="coa-'+k+'">'+coaTerpLabels[k]+'</label><div class="stash-coa-input-wrap"><input id="coa-'+k+'" type="number" step="0.01" min="0" max="10" placeholder="0.00" value="'+(Number(coaTerps[k])>0?Number(coaTerps[k]):'')+'" data-coa-terp="'+k+'" class="stash-coa-input"/><span class="stash-coa-unit">%</span></div></div>';
  const totalTerpValue=coa&&Number(coa.terps.total_terpenes)>0?Number(coa.terps.total_terpenes):'';
  const totalTerpRow='<div class="stash-coa-row stash-coa-row-total"><label class="stash-coa-label" for="coa-total">Total terpenes</label><div class="stash-coa-input-wrap"><input id="coa-total" type="number" step="0.01" min="0" max="20" placeholder="auto" value="'+totalTerpValue+'" data-coa-terp="total_terpenes" class="stash-coa-input"/><span class="stash-coa-unit">%</span></div></div>';
  const coaForm='<div class="stash-coa-form" hidden>'+
    '<p class="stash-coa-note">Enter terpene percentages from your Certificate of Analysis. Promotes this strain to the highest evidence tier. Numbers only — blanks ignored. α-Pinene and β-Pinene listed separately when your COA splits them.</p>'+
    '<div class="stash-coa-rows">'+coaTerpKeys.map(coaRow).join('')+totalTerpRow+'</div>'+
    '<details class="stash-coa-meta-fold"><summary>Batch metadata (optional)</summary>'+
      '<div class="stash-coa-meta-grid">'+
        '<label class="stash-coa-metalabel">Product type<select class="stash-coa-metainput" data-coa-meta="productType"><option value="">—</option><option value="FLOWER"'+(coa&&coa.productType==='FLOWER'?' selected':'')+'>Flower</option><option value="CONCENTRATE"'+(coa&&coa.productType==='CONCENTRATE'?' selected':'')+'>Concentrate</option><option value="VAPE"'+(coa&&coa.productType==='VAPE'?' selected':'')+'>Vape</option><option value="EDIBLE"'+(coa&&coa.productType==='EDIBLE'?' selected':'')+'>Edible</option></select></label>'+
        '<label class="stash-coa-metalabel">Lab name<input type="text" class="stash-coa-metainput" data-coa-meta="labName" placeholder="e.g., SC Labs" value="'+(coa&&coa.labName?String(coa.labName).replace(/"/g,'&quot;'):'')+'"/></label>'+
        '<label class="stash-coa-metalabel">Batch date<input type="date" class="stash-coa-metainput" data-coa-meta="batchDate" value="'+(coa&&coa.batchDate?String(coa.batchDate).replace(/"/g,'&quot;'):'')+'"/></label>'+
        '<label class="stash-coa-metalabel">Batch name / ID<input type="text" class="stash-coa-metainput" data-coa-meta="batchName" placeholder="e.g., KM Nov-24" value="'+(coa&&coa.batchName?String(coa.batchName).replace(/"/g,'&quot;'):'')+'"/></label>'+
      '</div>'+
    '</details>'+
    '<div class="stash-coa-actions"><button type="button" class="stash-coa-save">Save COA</button><button type="button" class="stash-coa-delete">Remove COA</button><button type="button" class="stash-coa-cancel">Cancel</button><span class="stash-coa-status"></span></div>'+
  '</div>';
  // Readout — raw values + computed axes when present.
  const computed=coa&&coa.computed?coa.computed:null;
  const computedRow=computed?'<div class="stash-coa-computed">'+
    '<div class="stash-coa-computed-head">Model read</div>'+
    '<div class="stash-coa-computed-grid">'+
      '<span class="stash-coa-metric"><em>Direction</em><b>'+(computed.D>=0?'+':'')+Number(computed.D).toFixed(2)+'</b></span>'+
      '<span class="stash-coa-metric"><em>Edge</em><b>'+Number(computed.E).toFixed(2)+'</b></span>'+
      '<span class="stash-coa-metric"><em>Clarity</em><b>'+(computed.Q>=0?'+':'')+Number(computed.Q).toFixed(2)+'</b></span>'+
      '<span class="stash-coa-metric"><em>Signal</em><b>'+Number(computed.I).toFixed(2)+'</b></span>'+
      '<span class="stash-coa-metric"><em>Volatility</em><b>'+Number(computed.V).toFixed(2)+'</b></span>'+
    '</div>'+
  '</div>':'';
  const coaReadout=coaHasData?'<div class="stash-coa-readout"><div class="stash-coa-readout-kicker">COA · '+coaKnownCount+'/'+coaTerpKeys.length+' terpenes'+(coa.labName?' · '+String(coa.labName).replace(/</g,'&lt;'):'')+(coa.batchDate?' · '+String(coa.batchDate).replace(/</g,'&lt;'):'')+'</div><div class="stash-coa-readout-values">'+coaTerpKeys.filter(k=>Number(coaTerps[k])>0).map(k=>'<span class="stash-coa-chip"><em>'+coaTerpLabels[k]+'</em><b>'+Number(coaTerps[k]).toFixed(2)+'%</b></span>').join('')+'</div>'+computedRow+'</div>':'';

  box.innerHTML='<div class="stash-perceived-disc-head"><strong>Perceived terpene profile</strong><p>'+sourceLine+'</p></div>'+captureToggle+buildCaptureForm(directTerp||{})+coaToggle+coaForm+coaReadout+buildChips(directTerp)+terpReadout(row.terpEvidence,100);
  card.querySelector('.detailBody').prepend(box);

  // Wire COA form: toggle open, save, delete, cancel.
  const coaFormEl=box.querySelector('.stash-coa-form');
  const coaToggleBtn=box.querySelector('.stash-coa-toggle');
  const coaStatusEl=box.querySelector('.stash-coa-status');
  if(coaToggleBtn && coaFormEl){
   coaToggleBtn.addEventListener('click',()=>{
    const open=coaFormEl.hasAttribute('hidden');
    if(open){coaFormEl.removeAttribute('hidden');coaToggleBtn.setAttribute('aria-expanded','true');}
    else{coaFormEl.setAttribute('hidden','');coaToggleBtn.setAttribute('aria-expanded','false');coaStatusEl.textContent='';}
   });
   coaFormEl.querySelector('.stash-coa-save').addEventListener('click',()=>{
    const list=loadStash();const idx=list.findIndex(s=>String(s.id)===String(id));
    if(idx<0){coaStatusEl.textContent='Strain not found';return;}
    const nextTerps={};
    coaFormEl.querySelectorAll('[data-coa-terp]').forEach(inp=>{const k=inp.getAttribute('data-coa-terp');const v=Number(inp.value);if(Number.isFinite(v)&&v>0)nextTerps[k]=v;});
    const nextMeta={};
    coaFormEl.querySelectorAll('[data-coa-meta]').forEach(inp=>{const k=inp.getAttribute('data-coa-meta');const v=String(inp.value||'').trim();if(v)nextMeta[k]=v;});
    const terpKeyCount=Object.keys(nextTerps).filter(k=>k!=='total_terpenes').length;
    if(terpKeyCount===0){coaStatusEl.textContent='Enter at least one terpene percentage';return;}
    // Preserve any previously-computed fields so a private computation layer can set them without this handler.
    const prior=list[idx].coa||{};
    list[idx].coa={terps:nextTerps, labName:nextMeta.labName||null, batchDate:nextMeta.batchDate||null, batchName:nextMeta.batchName||null, productType:nextMeta.productType||null, computed:prior.computed||null, source:'COA', updatedAt:Date.now()};
    saveStash(list);
    coaStatusEl.textContent='Saved · '+terpKeyCount+' terpenes';
    setTimeout(()=>{box.remove();decorate();},700);
   });
   coaFormEl.querySelector('.stash-coa-delete').addEventListener('click',()=>{
    if(!confirm('Remove COA data from this strain? Returns it to the catalog-estimate tier.'))return;
    const list=loadStash();const idx=list.findIndex(s=>String(s.id)===String(id));
    if(idx<0)return;
    delete list[idx].coa;
    saveStash(list);
    coaStatusEl.textContent='COA removed';
    setTimeout(()=>{box.remove();decorate();},600);
   });
   coaFormEl.querySelector('.stash-coa-cancel').addEventListener('click',()=>{
    coaFormEl.setAttribute('hidden','');coaToggleBtn.setAttribute('aria-expanded','false');coaStatusEl.textContent='';
   });
  }

  // Q3 A3 · SIMILAR ON YOUR SHELF — top 3 neighbors by cosine similarity on state coverage vector.
  // Injected under PATTERN SUMMARY so it reads as 'this is what else works the same way for you'.
  (async()=>{
   try{
    if(!window.LS_SIMILAR||typeof window.LS_SIMILAR.findSimilar!=='function')return;
    const neighbors=await window.LS_SIMILAR.findSimilar(id,3);
    if(!neighbors||!neighbors.length)return;
    if(card.querySelector('.stash-similar'))return;
    const simBox=document.createElement('section');
    simBox.className='stash-similar';
    const STATE_COLOR={SLEEP:'#9b6cd6',BODY:'#d6946e',CALM:'#8acf6a',SOCIAL:'#7ec8e8',CREATIVE:'#e8c547'};
    const chip=n=>{const pct=Math.round(n.similarity*100);const col=STATE_COLOR[n.leading]||'#c79654';return '<button type="button" class="stash-similar-card" data-sim-open="'+n.id+'" title="Open '+String(n.name).replace(/"/g,'&quot;')+'"><span class="stash-similar-name">'+String(n.name).replace(/</g,'&lt;')+'</span><span class="stash-similar-meta"><em style="color:'+col+'">'+n.leading+'</em><b>'+pct+'% match</b></span></button>';};
    const lowSignalNote=neighbors[0]&&neighbors[0].lowSignal?'<p class="stash-similar-note">These matches are clustering tightly — log a few more sessions with terpene notes to sharpen the read.</p>':'';
    simBox.innerHTML='<div class="stash-similar-head"><strong>Similar on your shelf</strong><p>Closest matches by how they land in your state field. Based on your own data.</p>'+lowSignalNote+'</div><div class="stash-similar-grid">'+neighbors.map(chip).join('')+'</div>';
    // Insert after PATTERN SUMMARY if present, else at bottom of detailBody.
    const detailBody=card.querySelector('.detailBody');
    const patternHead=Array.from(detailBody.querySelectorAll('h2')).find(h=>h.textContent.trim().toUpperCase().includes('PATTERN SUMMARY'));
    if(patternHead){
     // Find the end of the PATTERN SUMMARY block — next divider or next h2.
     let cur=patternHead.nextElementSibling;
     while(cur && !(cur.tagName==='DIV' && cur.classList.contains('divider')) && !(cur.tagName==='H2')) cur=cur.nextElementSibling;
     if(cur)cur.before(simBox); else detailBody.append(simBox);
    } else {
     detailBody.append(simBox);
    }
    simBox.querySelectorAll('[data-sim-open]').forEach(btn=>{btn.addEventListener('click',()=>{const nid=btn.getAttribute('data-sim-open');if(typeof openStashDetail==='function')openStashDetail(nid);});});
   }catch(e){console.warn('SIMILAR panel failed',e);}
  })();

  // Q3 #6 · CHRONICLE — longitudinal read on THIS strain. 3+ sessions required.
  // Splits sessions early vs recent, compares avg rating, dominant mood lane, dominant time-of-day.
  // Narrates in 2-4 plain lines — no raw numbers unless a number tells the story.
  (async()=>{
   try{
    if(card.querySelector('.stash-chronicle'))return;
    const sessions=await (typeof dbGetAll==='function'?dbGetAll():Promise.resolve([]));
    const linked=sessions.filter(s=>String(s.stashId||'')===String(id)).sort((a,b)=>(a.createdAt||0)-(b.createdAt||0));
    if(linked.length<3)return;
    // Split early (first third, min 2) vs recent (last third, min 2). If n=3, early=[0,1], recent=[2] — too lopsided, skip.
    const n=linked.length;
    const split=Math.max(2,Math.floor(n/3));
    const early=linked.slice(0,split);
    const recent=linked.slice(-split);
    if(early===recent||early.length<2||recent.length<2)return;
    const avg=(arr,fn)=>{const vs=arr.map(fn).filter(v=>Number.isFinite(v));return vs.length?vs.reduce((a,b)=>a+b,0)/vs.length:null;};
    const earlyRate=avg(early,s=>Number(s.rate));
    const recentRate=avg(recent,s=>Number(s.rate));
    // Dominant lane by mood counts.
    const laneOf=s=>{const m=(s.mood||[]).map(x=>String(x).toUpperCase());if(m.includes('CALM')||m.includes('MELLOW'))return'CALM';if(m.includes('CREATIVE'))return'CREATIVE';if(m.includes('FOCUSED')||m.includes('CLEAR'))return'FOCUS';if(m.includes('SOCIAL'))return'SOCIAL';if(m.includes('WIRED')||m.includes('PISSED')||m.includes('NOT_GREAT'))return'WEIRD';return null;};
    const topLane=arr=>{const c={};arr.forEach(s=>{const l=laneOf(s);if(l)c[l]=(c[l]||0)+1;});const keys=Object.keys(c);if(!keys.length)return null;return keys.sort((a,b)=>c[b]-c[a])[0];};
    const earlyLane=topLane(early);
    const recentLane=topLane(recent);
    // Dominant time-of-day — reuse app logic shape, map hour to AM/MID-DAY/PM/NIGHT.
    const periodOf=s=>{const h=new Date(s.createdAt||0).getHours();if(h<5||h>=21)return'NIGHT';if(h<12)return'AM';if(h<17)return'MID-DAY';return'PM';};
    const topPeriod=arr=>{const c={};arr.forEach(s=>{const p=periodOf(s);c[p]=(c[p]||0)+1;});const keys=Object.keys(c);if(!keys.length)return null;return keys.sort((a,b)=>c[b]-c[a])[0];};
    const earlyPeriod=topPeriod(early);
    const recentPeriod=topPeriod(recent);
    // Build narrative lines. Only include a line when the comparison tells something.
    const lines=[];
    const spanDays=Math.round(((linked[linked.length-1].createdAt||0)-(linked[0].createdAt||0))/(24*3600*1000));
    lines.push('<li><em>Over '+spanDays+' day'+(spanDays===1?'':'s')+'</em>, you&rsquo;ve logged '+n+' session'+(n===1?'':'s')+' on this strain.</li>');
    if(earlyRate!==null&&recentRate!==null){
     const d=recentRate-earlyRate;
     if(Math.abs(d)>=0.5){
      const dir=d>0?'climbing':'slipping';
      const arrow=d>0?'\u2191':'\u2193';
      lines.push('<li>Your ratings are <strong class="trend-'+(d>0?'up':'down')+'">'+dir+' '+arrow+'</strong> ('+earlyRate.toFixed(1)+' early \u2192 '+recentRate.toFixed(1)+' recent).</li>');
     } else {
      lines.push('<li>Your ratings are <strong class="trend-flat">holding steady</strong> around '+recentRate.toFixed(1)+'.</li>');
     }
    }
    if(earlyLane&&recentLane){
     if(earlyLane===recentLane){
      lines.push('<li>Most sessions land in <strong>'+recentLane+'</strong>. Consistent read.</li>');
     } else {
      lines.push('<li>Early sessions leaned <strong>'+earlyLane+'</strong>; recent ones lean <strong>'+recentLane+'</strong>. You&rsquo;re using it differently now.</li>');
     }
    } else if(recentLane){
     lines.push('<li>Recent lane: <strong>'+recentLane+'</strong>.</li>');
    }
    if(earlyPeriod&&recentPeriod&&earlyPeriod!==recentPeriod){
     lines.push('<li>You&rsquo;ve shifted from <strong>'+earlyPeriod+'</strong> to <strong>'+recentPeriod+'</strong> sessions.</li>');
    } else if(recentPeriod){
     lines.push('<li>Mostly a <strong>'+recentPeriod+'</strong> strain for you.</li>');
    }
    const chronBox=document.createElement('section');
    chronBox.className='stash-chronicle';
    chronBox.innerHTML='<div class="stash-chronicle-head"><strong>Chronicle</strong><p>How your relationship with this strain has changed over time.</p></div><ul class="stash-chronicle-lines">'+lines.join('')+'</ul>';
    // Place right after .stash-similar if present, otherwise after PATTERN SUMMARY.
    const sim=card.querySelector('.stash-similar');
    if(sim){sim.after(chronBox);}else{
     const detailBody=card.querySelector('.detailBody');
     const patternHead=Array.from(detailBody.querySelectorAll('h2')).find(h=>h.textContent.trim().toUpperCase().includes('PATTERN SUMMARY'));
     if(patternHead){let cur=patternHead.nextElementSibling;while(cur&&!(cur.tagName==='DIV'&&cur.classList.contains('divider'))&&!(cur.tagName==='H2'))cur=cur.nextElementSibling;if(cur)cur.before(chronBox);else detailBody.append(chronBox);}else{detailBody.append(chronBox);}
    }
   }catch(e){console.warn('CHRONICLE failed',e);}
  })();

  // Wire inline capture: toggle open, click levels, save/clear/cancel.
  let draft=Object.assign({},directTerp||{});
  const form=box.querySelector('.stash-terp-capture-form');
  const toggleBtn=box.querySelector('.stash-terp-capture-toggle');
  const statusEl=box.querySelector('.stash-terp-status');
  const setLevelActive=(groupEl,level)=>{groupEl.querySelectorAll('.stash-terp-lvl').forEach(b=>{b.classList.remove('is-active','stash-terp-lvl-NOT_PRESENT','stash-terp-lvl-BACKGROUND','stash-terp-lvl-NOTICEABLE','stash-terp-lvl-DOMINANT');});if(level){const btn=groupEl.querySelector('.stash-terp-lvl[data-level="'+level+'"]');if(btn){btn.classList.add('is-active','stash-terp-lvl-'+level);}}};
  toggleBtn.addEventListener('click',()=>{const open=form.hasAttribute('hidden');if(open){form.removeAttribute('hidden');toggleBtn.setAttribute('aria-expanded','true');draft=Object.assign({},strain&&strain.terpenes?strain.terpenes:{});}else{form.setAttribute('hidden','');toggleBtn.setAttribute('aria-expanded','false');statusEl.textContent='';}});
  form.querySelectorAll('.stash-terp-levels').forEach(group=>{const key=group.getAttribute('data-terp');group.querySelectorAll('.stash-terp-lvl').forEach(btn=>{btn.addEventListener('click',()=>{const lvl=btn.getAttribute('data-level');if(draft[key]===lvl){delete draft[key];setLevelActive(group,null);}else{draft[key]=lvl;setLevelActive(group,lvl);}statusEl.textContent='Unsaved changes';});});});
  form.querySelector('.stash-terp-save').addEventListener('click',()=>{const list=loadStash();const idx=list.findIndex(s=>String(s.id)===String(id));if(idx<0){statusEl.textContent='Strain not found';return;}const clean={};Object.keys(draft).forEach(k=>{if(draft[k])clean[k]=draft[k];});if(Object.keys(clean).length){list[idx].terpenes=clean;}else{delete list[idx].terpenes;}list[idx].terpenesUpdatedAt=Date.now();saveStash(list);const n=Object.keys(clean).length;statusEl.textContent='Saved — '+n+' terpene'+(n===1?'':'s');
    // Full rebuild — readout math has to re-blend direct capture, not just repaint chips.
    setTimeout(()=>{box.remove();decorate();},600);});
  form.querySelector('.stash-terp-clear').addEventListener('click',()=>{draft={};form.querySelectorAll('.stash-terp-levels').forEach(g=>setLevelActive(g,null));statusEl.textContent='Unsaved changes';});
  form.querySelector('.stash-terp-cancel').addEventListener('click',()=>{draft=Object.assign({},strain&&strain.terpenes?strain.terpenes:{});form.querySelectorAll('.stash-terp-levels').forEach(g=>setLevelActive(g,draft[g.getAttribute('data-terp')]||null));form.setAttribute('hidden','');toggleBtn.setAttribute('aria-expanded','false');statusEl.textContent='';});
 }catch(e){console.warn('Stash profile unavailable',e);}};
 new MutationObserver(decorate).observe(document.getElementById('stashDetailBody'),{childList:true});
})();

// NEW SESSION REVIEW 01: presentation only; existing controls and handlers retained.
(()=>{
 const by=id=>document.getElementById(id), page=by('pageSessions'), card=page?.querySelector('.card'); if(!card)return;
 const link=by('sessionStashLink'), tag=by('sessionTag'), context=by('temporalContext'), status=by('statusText'), capture=page.querySelector('.sessionPrimaryCapture');
 const hero=document.createElement('div');hero.className='ns-specimen';hero.innerHTML='<div class="ns-photo"><img alt="Selected specimen photograph" hidden><span>No photograph</span></div><div class="ns-identity"><small>PERSONAL OBSERVATION</small><strong></strong><span class="ns-context"></span><span class="ns-source"></span></div>';
 link.closest('.row').before(hero);
 const img=hero.querySelector('img'), placeholder=hero.querySelector('.ns-photo span');
 const refresh=()=>{let item;try{item=loadStash().find(x=>String(x.id)===link.value)}catch{};let url='';try{url=item?getStashPhoto(item):''}catch{};hero.querySelector('strong').textContent=tag.value.trim()||item?.name||'New observation';hero.querySelector('.ns-source').textContent=item?'Linked stash specimen':'No stash specimen selected';const chosen=context.value==='AUTO'?LSContext.periodForHour(new Date().getHours()):LSContext.periods.includes(context.value)?context.value:'UNKNOWN';hero.querySelector('.ns-context').textContent=chosen+(context.value==='AUTO'?' · capture clock':chosen==='UNKNOWN'?' · not recorded':' · manual');hero.dataset.period=chosen;url=by('photoDataUrl').value||url;if(url&&/^data:image\//i.test(url)){if(img.getAttribute('src')!==url){img.hidden=false;placeholder.hidden=true;img.src=url}}else{img.removeAttribute('src');img.hidden=true;placeholder.hidden=false}};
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
 page.querySelectorAll('.rc7-modes button').forEach(b=>{const i=b.querySelector('.rc8-icon');if(i&&b.dataset.mode==='UNKNOWN'){i.textContent='?';return;}if(i)i.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[b.dataset.mode]}"/></svg>`;});
})();
// SESSION 03: approved artwork and temporal shortcuts; native controls remain authoritative.
(()=>{const page=document.getElementById('pageSessions'), select=document.getElementById('temporalContext');
for(const b of page.querySelectorAll('.rc7-modes button')){const slot=b.querySelector('.rc8-icon');if(!slot||b.dataset.mode==='UNKNOWN')continue;const img=document.createElement('img');img.alt='';const m=b.dataset.mode.toLowerCase();img.src='assets/engraved/'+({flower:'flower',vape:'vape',edible:'edible'})[m]+'.png';img.onload=()=>slot.replaceChildren(img);}
const row=document.createElement('div');row.className='ns3-time';row.setAttribute('role','group');row.setAttribute('aria-label','Session time context');const icons={UNKNOWN:'?',AUTO:'◷',AM:'☀','MID-DAY':'☼',PM:'◒','NIGHT/SLEEP':'☾'},labels={UNKNOWN:'Unknown',AUTO:'Clock',AM:'AM','MID-DAY':'Mid-day',PM:'PM','NIGHT/SLEEP':'Night'};[...select.options].forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.period=o.value;b.textContent=icons[o.value]+' '+labels[o.value];b.setAttribute('aria-label',o.textContent);b.onclick=()=>{select.value=o.value;select.dispatchEvent(new Event('change',{bubbles:true}));};row.append(b)});select.after(row);select.classList.add('ns3-native-time');const sync=()=>[...row.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period===select.value)));select.addEventListener('change',sync);new MutationObserver(sync).observe(page,{attributes:true,attributeFilter:['hidden','class']});sync();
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
const intro=card.querySelector('.rc11-ask-intro');if(intro)intro.remove();const consoleBox=document.createElement('div');consoleBox.className='ask01-console';const title=document.createElement('h2');title.textContent='ASK YOUR DATA';consoleBox.append(title,question,actions);card.prepend(consoleBox);const voice=by('askVoiceStart');voice.replaceChildren();const mic=document.createElement('img');mic.src='assets/engraved/track.png';mic.alt='';voice.append(mic,document.createTextNode('Speak question'));const heading=document.createElement('div');heading.className='ask01-ack';heading.setAttribute('role','status');result.prepend(heading);const evidence=document.createElement('div');evidence.className='ask01-evidence';by('askReply').after(evidence);by('askReply').setAttribute('aria-live','polite');
const place=()=>{if(!page.hidden&&result.parentElement===card&&consoleBox.nextElementSibling!==result)consoleBox.after(result);};place();new MutationObserver(place).observe(card,{childList:true});new MutationObserver(place).observe(page,{attributes:true,attributeFilter:['hidden']});
let period='';const highlight=()=>profile.querySelectorAll('.temporalCard').forEach(c=>{c.classList.toggle('ask01-match',!!period&&c.dataset.period===period);});new MutationObserver(highlight).observe(profile,{childList:true});document.addEventListener('ls-ask-question',e=>{period=e.detail.period;heading.textContent='QUESTION RECEIVED · '+e.detail.question;evidence.replaceChildren();highlight();if(!page.hidden){place();result.scrollIntoView({block:'nearest',behavior:'auto'});}});document.addEventListener('ls-ask-temporal',e=>{if(e.detail.period!==period)return;const rows=e.detail.rows;if(!rows.length)return;for(const r of rows){const panel=document.createElement('div');panel.className='ask01-row';const photo=r.item&&getStashPhoto(r.item);if(photo){const img=document.createElement('img');img.src=photo;img.alt=r.name;panel.append(img);}const text=document.createElement('div');const name=document.createElement('strong');name.textContent=r.name;const count=document.createElement('p');count.textContent=r.count+' recorded session(s)'+(r.count===1?' · limited history':'');const bar=document.createElement('div');bar.className='ask01-bar';const fill=document.createElement('i');fill.style.width=(100*r.count/rows.reduce((a,b)=>a+b.count,0))+'%';bar.append(fill);text.append(name,count,bar);panel.append(text);evidence.append(panel);}});
const art=['<circle cx="24" cy="24" r="17"/><path d="m18 30 5-13 8-3-5 13z"/>','<path d="M33 6a19 19 0 1 0 9 29A19 19 0 0 1 33 6Z"/>','<path d="M4 24h8l5-12 8 24 6-12h13"/>','<path d="M5 12h9l20 24h9m-9-24h9v9m-38 15h9l20-24m0 24h9v-9"/>','<path d="m4 15 20-10 20 10-20 10zM4 24l20 10 20-10M4 33l20 10 20-10"/>'];quick.querySelectorAll('button').forEach((b,i)=>{const label=b.textContent.trim();b.innerHTML=`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[i]}</svg>`;b.append(document.createTextNode(label));});card.querySelectorAll('.rc7-link').forEach((b,i)=>{const img=document.createElement('img');img.src='assets/'+(b.textContent.includes('Blend')?'blend':'learn')+'_icon-alpha02.png';img.alt='';b.prepend(img);});if(example)card.append(example);card.append(profile);card.querySelectorAll(':scope > .rc7-link').forEach(b=>card.append(b));card.querySelectorAll(':scope > .divider').forEach(d=>d.hidden=true);})();

/* ASK R02: approved artwork; retain button nodes and handlers. */
(()=>{const names=['guide','sleep','steady','different','all'];document.querySelectorAll('#pageAsk .askPromptGrid .askQuick').forEach((b,i)=>{if(!names[i])return;const old=b.querySelector('svg');if(!old)return;const img=document.createElement('img');img.className='ask02-art';img.alt='';img.src='assets/ask-'+names[i]+'-r04.webp';img.onerror=()=>img.replaceWith(old);old.replaceWith(img);});})();

// MORE presentation: reuse approved artwork, preserve original controls and handlers.
(()=>{const page=document.getElementById('pageAbout');const card=page.querySelector('.card');const art=(parent,file)=>{const img=document.createElement('img');img.className='more-art';img.src='assets/'+file;img.alt='';img.setAttribute('aria-hidden','true');parent.prepend(img);};const tiles=card.querySelectorAll('.home-secondary button');tiles.forEach((b,i)=>{b.querySelector('.ls-action-icon')?.remove();const copy=document.createElement('span');copy.className='more-copy';while(b.firstChild)copy.append(b.firstChild);b.append(copy);art(b,i===0?'engraved/edible.png':'engraved/journal.png');});card.querySelectorAll(':scope > .rc7-link').forEach(b=>{const t=b.textContent.toLowerCase();art(b,t.includes('blend')?'engraved/blend.png':'engraved/journal.png');});const heading=card.querySelector(':scope > h2');if(heading)heading.textContent='DATA & BACKUP';const label=card.querySelector('label:has(#importJsonInput)');if(label){const span=document.createElement('span');span.className='rc10-data-icon';span.setAttribute('aria-hidden','true');span.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/></svg>';label.prepend(span);}})();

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
card('BLEND PROFILE',art('engraved/blend.png')+tri+'<div class="ex-read">Example A + Example B</div>','Illustrative profile convergence, not a calculated blend.',(a,t)=>{let k=Math.min(1,t*1.8),v=Math.sin(t*Math.PI*2)*12;let A=[160,25+v,75,115,220,100],B=[160,65,100,125,265,125-v];for(const [c,p] of [['a',A],['b',B],['mix',A.map((x,i)=>x+(B[i]-x)*k*.5)]])a.querySelector('.ex-'+c).setAttribute('points',p.join(' '));a.querySelector('.ex-read').textContent=`Example profile convergence · ${Math.round(k*100)}% of demonstration`;});
card('MY DAILY PROFILE','<div class="ex-periods">'+['☀ AM','☼ MID-DAY','◒ PM','☾ NIGHT/SLEEP'].map((x,i)=>`<div style="--accent:${['#c79654','#919e6e','#c79654','#a87a96'][i]}"><b>${x}</b><strong>UNKNOWN 00${i+1}</strong><small>${i+1} example sessions</small></div>`).join('')+'</div>','Frequency of recorded specimens, not effectiveness.',(a,t)=>a.querySelectorAll('.ex-periods>div').forEach((e,i)=>e.classList.toggle('lit',i===Math.min(3,Math.floor(t*4)))));
card('TRACK · VOICE CAPTURE',art('engraved/track.png')+svg(Array.from({length:55},(_,i)=>`<rect x="${8+i*5.5}" y="70" width="3" height="10" rx="1.5" fill="${i%3?'#919e6e':'#c79654'}"/>`).join(''))+'<div class="ex-read"></div>','Simulated recording. Microphone is not active.',(a,t)=>{a.querySelectorAll('rect').forEach((e,i)=>{let h=5+70*Math.abs(Math.sin(i*.47+t*40)*Math.cos(i*.19-t*20));e.setAttribute('height',h);e.setAttribute('y',75-h/2);});a.querySelector('.ex-read').textContent='00:'+String(Math.floor(t*12)).padStart(2,'0')+' · Example voice observation';});
card('TUNE · PERSONAL OBSERVATIONS','<div class="ex-dial">'+art('engraved/compass.png')+'<i></i></div><div class="ex-bars">'+['Calm / Wired','Clear / Foggy','Social / Solo'].map(x=>`<label>${x}<span><i></i></span></label>`).join('')+'</div>','Illustrative movement through observation dimensions.',(a,t)=>{a.querySelector('.ex-dial i').style.transform=`rotate(${Math.sin(t*6.28)*85}deg)`;a.querySelectorAll('.ex-bars i').forEach((e,i)=>e.style.width=(50+35*Math.sin(t*6.28+i))+'%');});
card('ASK · QUESTION TO ANSWER',art('engraved/ask.webp')+'<div class="ex-steps"><div>What have I logged at night?</div><div>Example transcript accepted</div><div>UNKNOWN 001 · 3 example sessions</div></div>','Simulated question and historical answer.',(a,t)=>a.querySelectorAll('.ex-steps>div').forEach((e,i)=>e.classList.toggle('lit',t>i*.18)));
const pts=[[15,110],[65,85],[115,96],[165,48],[215,65],[265,25],[305,42]];
card('LEARN · PERSONAL PATTERNS',art('engraved/journal.png')+svg('<path d="M15 25H305M15 65H305M15 105H305" stroke="#53604d" stroke-dasharray="4 5"/><polyline fill="none" stroke="#919e6e" stroke-width="3"/>'+pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#c79654"/>`).join(''))+'<div class="ex-read"></div>','Example observations accumulate into a history.',(a,t)=>{let n=Math.min(7,1+Math.floor(t*10));a.querySelector('polyline').setAttribute('points',pts.slice(0,n).map(p=>p.join(',')).join(' '));a.querySelectorAll('circle').forEach((e,i)=>e.style.opacity=i<n?1:.15);a.querySelector('.ex-read').textContent=n+' example observations';});
card('EDIBLES · OBSERVATION TIMELINE',art('engraved/edible.png')+'<div class="ex-timeline"><i></i>'+['Start','Note 1','Note 2','Note 3'].map(x=>`<span>${x}</span>`).join('')+'</div><div class="ex-read"></div>','Recorded observation points, not predicted onset or duration.',(a,t)=>{a.querySelector('.ex-timeline i').style.width=Math.min(100,t*140)+'%';let n=Math.min(3,Math.floor(t*5));a.querySelectorAll('.ex-timeline span').forEach((e,i)=>e.classList.toggle('lit',i<=n));a.querySelector('.ex-read').textContent=['Example session started','First observation recorded','Second observation recorded','Third observation recorded'][n];});
card('UNKNOWN · OBSERVATIONAL IDENTITY',art('engraved/stash.webp')+'<div class="ex-steps"><div>UNKNOWN 001 · no strain name</div><div>Frost · Density · Aroma</div><div>'+buildFingerprintMarkup({visualGaugeFrost:'HEAVY',visualGaugeDensity:'STRONG',visualGaugeHairs:'NOTICEABLE',rate:4})+'</div><div>Identity through observation</div></div>','Let the plant and the user decide together.',(a,t)=>a.querySelectorAll('.ex-steps>div').forEach((e,i)=>e.classList.toggle('lit',t>i*.16)));
const control=document.createElement('button');control.className='btn ex-control';control.type='button';grid.before(control);const motion=matchMedia('(prefers-reduced-motion: reduce)');let playing=!motion.matches;const visible=new Set();const sync=()=>{control.textContent=playing?'R05 · Pause exhibition':'R05 · Play exhibition';control.setAttribute('aria-pressed',String(playing));};control.onclick=()=>{playing=!playing;sync();};sync();
const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);}),{threshold:0});cards.forEach(c=>{observer.observe(c.a);c.update(c.a,.85);});let last=0;function tick(now){requestAnimationFrame(tick);if(!playing||document.hidden||now-last<65)return;last=now;for(const c of cards){if(!visible.has(c.a))continue;const t=(now%12000)/12000;c.update(c.a,t);c.a.style.setProperty('--pulse',String(.5+.5*Math.sin(t*6.28)));}}requestAnimationFrame(tick);
})();

// CHEEBS EVIDENCE TOPOLOGY + graphical expressions — commercial research candidate panel. Mounts above existing starmap on pagePatterns.
(()=>{
const page=document.getElementById('pagePatterns');if(!page||typeof LSGraphical==='undefined')return;
const evidencePanel=LSGraphical.mount(page);
const anchor=document.createElement('section');anchor.className='constellation-panel ls-affinity-existing';
const banner=document.createElement('p');banner.textContent='SEPARATE LOCAL JOURNAL · Existing Affinity instruments and their own labeled examples.';
anchor.append(banner);evidencePanel.after(anchor);
})();

// Constellation R01: read-only map of recorded mood-tag frequencies.
(()=>{
const page=document.getElementById('pagePatterns');if(!page)return;
/* CONSTELLATION v3 — 5-state field view + legacy Calm/Focus toggle. Ported from LIFTED_STATES_CONSTELLATION_INSTRUMENT_v1 engine.js. */
const CS_STATES=[['CREATIVE',['CREATIVE'],'#dfbb68'],['SOCIAL',['SOCIAL'],'#a4c5d9'],['SLEEP',['SLEEP'],'#c49bcb'],['BODY',['BODY'],'#ce9f79'],['CALM',['CALM','MELLOW'],'#a4c684']];
if(!document.getElementById('cs-v3-style')){const st=document.createElement('style');st.id='cs-v3-style';st.textContent='.constellation-modes{display:flex;gap:8px;margin:12px 0}.constellation-modes .btn[aria-pressed="true"]{background:#d4b879;color:#111810;border-color:#d4b879}.constellation-callouts{display:flex;flex-wrap:wrap;gap:10px;font:12px system-ui;color:#a9b1a0;margin:8px 0;padding:8px 10px;background:#101710;border:1px solid #37422f;border-radius:6px}.constellation-callouts:empty{display:none}.cs-callout-intro{color:#d9b75d;font-style:italic;letter-spacing:.06em}.cs-callout-item{color:#eee5ce}.cs-callout-item b{color:#d9b75d;margin-right:3px}.constellation-legend{display:flex;flex-wrap:wrap;gap:16px;font:12px system-ui;color:#a9b1a0;margin:8px 0;padding:8px 0;border-top:1px solid #37422f;border-bottom:1px solid #37422f}.cs-leg-item{display:inline-flex;align-items:center;gap:6px}.cs-leg-dot{display:inline-block;width:10px;height:10px;border-radius:50%}.cs-leg-edge{display:inline-block;width:18px;height:2px;background:#e0bc6b}.cs-frequencies{display:grid;gap:6px;margin:10px 0;padding:10px;background:#101710;border:1px solid #37422f;border-radius:6px}.cs-freq-row{display:grid;grid-template-columns:90px 1fr 48px;align-items:center;gap:8px;font:12px system-ui}.cs-freq-label{letter-spacing:.12em;font-weight:600}.cs-freq-bar{height:8px;background:#1c2217;border-radius:2px;overflow:hidden;display:block}.cs-freq-fill{display:block;height:100%}.cs-freq-pct{text-align:right;color:#b1b39e;font-variant-numeric:tabular-nums}.cs-concentration{padding:8px 10px;background:rgba(217,183,93,0.06);border-left:3px solid #d9b75d;margin:8px 0;font-size:13px}.cs-concentration b{color:#d9b75d;font-variant-numeric:tabular-nums}.constellation-star{cursor:pointer}.constellation-star:hover .halo,.constellation-star:focus .halo,.constellation-star.selected .halo{stroke-width:2.5;opacity:1}';document.head.append(st);}
const panel=document.createElement('section');panel.className='constellation-panel starmap-panel';panel.innerHTML='<h2>MY CONSTELLATION</h2><p class="constellation-key">Your stash in five-state space. Each strain is a star; its color is the state it leans into most.</p><div class="constellation-modes"><button type="button" class="btn btnTiny cs-field-btn" aria-pressed="true">State field</button><button type="button" class="btn btnTiny cs-legacy-btn" aria-pressed="false">Calm / Focus (legacy)</button></div><div class="constellation-sky"></div><div class="constellation-callouts"></div><div class="constellation-legend"></div><div class="constellation-detail" aria-live="polite">Tap a star to see its recorded sessions.</div><div class="constellation-list"></div><button type="button" class="btn constellation-refresh">Refresh map</button>';
page.querySelector('.card').prepend(panel);
/* STATE-SPACE COMPASS — collection-level overview, mounted above constellation. Ported from LIFTED_STATES_STATE_SPACE_COMPASS_v1 engine.js. */
const compass=document.createElement('section');compass.className='compass-panel';compass.innerHTML='<h2>STATE-SPACE COMPASS</h2><p class="compass-key">Where your stash lands across the five states. Collection-level view; constellation below shows individual specimens.</p><div class="compass-modes"><button type="button" class="btn btnTiny cp-dominant-btn" aria-pressed="true">Dominant state</button><button type="button" class="btn btnTiny cp-observed-btn" aria-pressed="false">Recorded coverage</button></div><div class="compass-plot"></div><div class="compass-stats"></div><div class="compass-rows"></div><p class="compass-note"></p><div class="compass-drill" aria-live="polite"></div>';
page.querySelector('.card').prepend(compass);
let cpMode='dominant',cpSelected=null,lastCompassRows=[];
if(!document.getElementById('cp-v1-style')){const st=document.createElement('style');st.id='cp-v1-style';st.textContent='.compass-panel{border:1px solid #37422f;background:#182016;border-radius:10px;padding:14px;margin-bottom:16px}.compass-panel h2{letter-spacing:.14em}.compass-key{color:#a9b1a0;font-size:14px;margin:0 0 10px}.compass-modes{display:flex;gap:8px;margin:12px 0}.compass-modes .btn[aria-pressed="true"]{background:#d4b879;color:#111810;border-color:#d4b879}.compass-plot{background:radial-gradient(ellipse at center,#202b22,#101710 75%);border:1px solid #625a40;border-radius:8px;overflow:hidden;margin:10px 0}.compass-plot svg{display:block;width:100%;height:auto;max-height:66vh}.compass-target{cursor:pointer;outline:none}.compass-target:focus .anchor,.compass-target:hover .anchor,.compass-target.active .anchor{stroke:#fff2c4;stroke-width:2.5}.compass-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0;padding:10px;background:#101710;border:1px solid #37422f;border-radius:6px}.cp-stat{text-align:left}.cp-stat b{display:block;font:24px system-ui;color:#d9b75d;font-variant-numeric:tabular-nums}.cp-stat small{color:#a9b1a0;font:12px system-ui}.compass-rows{display:grid;gap:5px;margin:10px 0}.cp-state-row{display:grid;grid-template-columns:90px 1fr 110px;gap:8px;align-items:center;text-align:left;width:100%;padding:8px 10px;font:13px system-ui;border:1px solid #4c583c;background:#161e15;color:#e7dfc4;border-radius:5px;cursor:pointer}.cp-state-row[aria-pressed=true]{background:#433e2a;border-color:#c8a964}.cp-state-row:hover{border-color:#d4b879}.cp-state-name{letter-spacing:.14em;font-weight:600;font-family:Georgia,serif}.cp-state-track{height:8px;background:#0e160f;overflow:hidden;border-radius:1px}.cp-state-fill{display:block;height:100%}.cp-state-val{text-align:right;color:#b1b39e;font-variant-numeric:tabular-nums}.compass-note{font:13px/1.5 system-ui;color:#a9b1a0;margin:8px 0}.compass-drill{border-left:2px solid #d9b75d;background:#101710;padding:10px;margin-top:10px}.compass-drill:empty{display:none}.compass-drill h3{color:#d9b75d;margin:0 0 6px;font-weight:400}.cp-drill-stat{color:#a9b1a0;font:12px system-ui;margin:0 0 8px}.cp-drill-list{display:grid;gap:4px}.cp-drill-item{display:flex;justify-content:space-between;gap:12px;font:13px system-ui;padding:4px 0;border-bottom:1px solid #2a332a}.cp-drill-item small{color:#a9b1a0}';document.head.append(st);}
function renderCompass(rows){
  const classified=rows.map(r=>({...r,...csClassify(r,1)}));const total=classified.length;
  const axes=CS_STATES.map(([state,_,color],i)=>{const dominant=classified.filter(r=>r.state===state);const observed=classified.filter(r=>r.n>0&&r.counts[i]>0);const matching=classified.reduce((s,r)=>s+(r.counts[i]||0),0);return {state,color,i,dominant,observed,matching,dominantShare:total?dominant.length/total:null,observedShare:total?observed.length/total:null};});
  const unclassifiedRows=classified.filter(r=>!r.state);const share=a=>cpMode==='dominant'?a.dominantShare:a.observedShare;const count=a=>cpMode==='dominant'?a.dominant.length:a.observed.length;
  const plot=compass.querySelector('.compass-plot');plot.replaceChildren();
  const g=svg('svg',{viewBox:'0 0 700 560',role:'img','aria-label':'State-space compass showing '+cpMode+' share across five states'});plot.append(g);
  const cx=350,cy=271,R=188,polar=(i,r)=>[cx+r*Math.cos(-Math.PI/2+i*2*Math.PI/5),cy+r*Math.sin(-Math.PI/2+i*2*Math.PI/5)];
  /* Frame + corner ticks */g.append(svg('rect',{x:'11',y:'11',width:'678',height:'538',rx:'4',stroke:'#7d6b44','stroke-width':'.8',fill:'none'}));
  for(const [x,y,a,b] of [[19,19,1,1],[681,19,-1,1],[19,541,1,-1],[681,541,-1,-1]])g.append(svg('path',{d:'M'+(x+13*a)+' '+y+'H'+x+'V'+(y+13*b),stroke:'#c8b078','stroke-width':'1',fill:'none'}));
  /* Concentric rings 25/50/75/100 */for(let k=1;k<=4;k++){const r=k*R/4;g.append(svg('circle',{cx:String(cx),cy:String(cy),r:String(r),stroke:'#80724c','stroke-width':'.65',fill:'none',opacity:'.75'}));const t=svg('text',{x:String(cx+7),y:String(cy-r+13),fill:'#a69a77','font-size':'12','font-family':'system-ui'});t.textContent=(k*25)+'%';g.append(t);}
  /* Tick marks around outer circle */for(let i=0;i<100;i++){const a=i*2*Math.PI/100,inner=R+5,outer=R+(i%5===0?15:9);g.append(svg('line',{x1:String(cx+inner*Math.cos(a)),y1:String(cy+inner*Math.sin(a)),x2:String(cx+outer*Math.cos(a)),y2:String(cy+outer*Math.sin(a)),stroke:'#9c8955','stroke-width':i%5===0?'1.1':'.65'}));}
  /* Share spokes + anchors */axes.forEach((a,i)=>{const [x,y]=polar(i,R),[tx,ty]=polar(i,R+36),v=share(a);g.append(svg('line',{x1:String(cx),y1:String(cy),x2:String(x),y2:String(y),stroke:a.color,'stroke-opacity':'.4','stroke-dasharray':'2 5'}));if(v!==null&&v>0){const [qx,qy]=polar(i,R*v);g.append(svg('line',{x1:String(cx),y1:String(cy),x2:String(qx),y2:String(qy),stroke:a.color,'stroke-width':'5','stroke-linecap':'round'}));g.append(svg('circle',{cx:String(qx),cy:String(qy),r:'5.2',fill:a.color,stroke:'#111810','stroke-width':'1'}));}
  const node=svg('g',{class:'compass-target'+(cpSelected===a.state?' active':''),tabindex:'0',role:'button','aria-pressed':String(cpSelected===a.state),'aria-label':a.state+' '+count(a)+' of '+total+' specimens'});node.append(svg('circle',{cx:String(x),cy:String(y),r:'20',fill:'transparent',stroke:'transparent',class:'focus'}));node.append(svg('circle',{cx:String(x),cy:String(y),r:'9',fill:'#152017',stroke:a.color,'stroke-width':'1.2',class:'anchor'}));node.append(svg('circle',{cx:String(x),cy:String(y),r:'4',fill:a.color}));const nT=svg('text',{x:String(tx),y:String(ty+4),fill:a.color,'font-size':'16','text-anchor':'middle','font-weight':'bold','font-family':'Georgia,serif','letter-spacing':'.14em'});nT.textContent=a.state;node.append(nT);const vT=svg('text',{x:String(tx),y:String(ty+22),fill:'#e8dfc4','text-anchor':'middle','font-size':'14','font-family':'Georgia,serif','font-variant-numeric':'tabular-nums'});vT.textContent=total?count(a)+' / '+total+' · '+(v!==null?Math.round(v*100)+'%':'—'):'—';node.append(vT);
  node.addEventListener('click',()=>{cpSelected=cpSelected===a.state?null:a.state;renderCompass(rows);});node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cpSelected=cpSelected===a.state?null:a.state;renderCompass(rows);}});g.append(node);});
  /* Center + footer */g.append(svg('circle',{cx:String(cx),cy:String(cy),r:'2.5',fill:'#111810',stroke:'#bd9e5e','stroke-width':'1'}));const foot=svg('text',{x:'350',y:'520',fill:'#b5ad90','font-size':'13','text-anchor':'middle','font-family':'system-ui'});foot.textContent=total+' eligible · '+unclassifiedRows.length+' unclassified';g.append(foot);
  /* Stats row */const stats=compass.querySelector('.compass-stats');stats.replaceChildren();[[total,'Eligible specimens'],[total-unclassifiedRows.length,'Dominant classified'],[unclassifiedRows.length,'Unclassified']].forEach(([n,t])=>{const d=el('div',null,'cp-stat');d.append(el('b',String(n)),el('small',t));stats.append(d);});
  /* State rows list */const rowsBox=compass.querySelector('.compass-rows');rowsBox.replaceChildren();axes.forEach(a=>{const btn=el('button',null,'cp-state-row');btn.type='button';btn.setAttribute('aria-pressed',String(cpSelected===a.state));const nm=el('span',a.state,'cp-state-name');nm.style.color=a.color;const tr=el('div',null,'cp-state-track');const fill=el('div',null,'cp-state-fill');const v=share(a);fill.style.width=((v||0)*100)+'%';fill.style.background=a.color;tr.append(fill);btn.append(nm,tr,el('span',count(a)+'/'+total+' · '+(v!==null?Math.round(v*100)+'%':'—'),'cp-state-val'));btn.onclick=()=>{cpSelected=cpSelected===a.state?null:a.state;renderCompass(rows);};rowsBox.append(btn);});
  /* Mode note */compass.querySelector('.compass-note').textContent=cpMode==='dominant'?'Exclusive state assignment: each specimen counts once, or remains unclassified. Shares + unclassified share sum to 100% before display rounding.':'Overlapping recorded coverage: a specimen may count in several states if it has a tag in each. Shares can exceed 100%. No recorded tag does not establish absence.';
  /* Drill-in */const drill=compass.querySelector('.compass-drill');drill.replaceChildren();if(cpSelected){const axis=axes.find(a=>a.state===cpSelected);const specimens=cpMode==='dominant'?axis.dominant:axis.observed;drill.append(el('h3',cpSelected+' evidence'));drill.append(el('p',specimens.length+' / '+total+' specimens · '+axis.matching+' matching sessions','cp-drill-stat'));if(specimens.length){const list=el('div',null,'cp-drill-list');specimens.forEach(r=>{const row=el('div',null,'cp-drill-item');row.append(el('span',r.name),el('small',r.n+' tagged · '+Math.round((r.values?.[axis.i]||0)*100)+'%'));list.append(row);});drill.append(list);}else drill.append(el('p','No specimens classify to '+cpSelected+' under '+cpMode+' rule.','cp-drill-stat'));}
  lastCompassRows=rows;
}
compass.querySelector('.cp-dominant-btn').onclick=()=>{cpMode='dominant';compass.querySelector('.cp-dominant-btn').setAttribute('aria-pressed','true');compass.querySelector('.cp-observed-btn').setAttribute('aria-pressed','false');renderCompass(lastCompassRows);};
compass.querySelector('.cp-observed-btn').onclick=()=>{cpMode='observed';compass.querySelector('.cp-dominant-btn').setAttribute('aria-pressed','false');compass.querySelector('.cp-observed-btn').setAttribute('aria-pressed','true');renderCompass(lastCompassRows);};
/* CLASSIFICATION MAP — five-lane view of classified specimens. Ported from LIFTED_STATES_CLASSIFICATION_MAP_v1 classification.js. */
const classmap=document.createElement('section');classmap.className='classmap-panel';classmap.innerHTML='<h2>CLASSIFICATION MAP</h2><p class="classmap-key">Each classified specimen on its state&rsquo;s lane. Horizontal position = % of that specimen&rsquo;s tagged sessions that lean into its leading state. Unclassified specimens aren&rsquo;t placed — they don&rsquo;t have a leading state to score against.</p><div class="classmap-plot"></div><p class="classmap-legend"></p>';
compass.after(classmap);
let lastClassmapRows=[],cmSelectedId=null;
if(!document.getElementById('cm-v1-style')){const st=document.createElement('style');st.id='cm-v1-style';st.textContent='.classmap-panel{border:1px solid #37422f;background:#182016;border-radius:10px;padding:14px;margin-bottom:16px}.classmap-panel h2{letter-spacing:.14em}.classmap-key{color:#9ca99b;font-size:14px;margin:0 0 10px}.classmap-plot{background:radial-gradient(ellipse at center,#202b22,#101710 75%);border:1px solid #625a40;border-radius:8px;overflow-x:auto;overflow-y:hidden;margin:10px 0}.classmap-plot svg{display:block;min-width:620px;width:100%;height:auto}.classmap-legend{color:#9ca99b;font:12px system-ui;margin:0}.classmap-mark{cursor:pointer}.classmap-mark:hover circle,.classmap-mark:focus circle,.classmap-mark.selected circle{stroke:#fff;stroke-width:2}';document.head.append(st);}
function renderClassmap(rows,onSelect){const classified=rows.map(r=>({...r,...csClassify(r,1)})).filter(r=>r.state&&r.values);if(!classified.length){classmap.querySelector('.classmap-plot').innerHTML='<p style="padding:30px;text-align:center;color:#9ca99b;font-size:14px">No classified specimens yet. Record mood-tagged sessions and a leading state will emerge.</p>';classmap.querySelector('.classmap-legend').textContent='';return;}
const scored=classified.map(r=>{const i=CS_STATES.findIndex(s=>s[0]===r.state);return {...r,stateIndex:i,score100:100*r.values[i]};});
const lanes=CS_STATES.map(([state,_,color],i)=>({state,color,i,rows:scored.filter(r=>r.state===state).sort((a,b)=>b.score100-a.score100||a.name.localeCompare(b.name))}));
const L=166,W=510,viewW=730;let y=53;const layouts=lanes.map(l=>{const h=Math.max(58,36+l.rows.length*29);const out={...l,y,h};y+=h+7;return out;});const viewH=y+20;
const plot=classmap.querySelector('.classmap-plot');plot.replaceChildren();
const g=svg('svg',{viewBox:'0 0 '+viewW+' '+viewH,role:'group','aria-label':'Classification map: five state lanes with per-specimen score markers'});plot.append(g);
/* Score axis ticks */for(let t=0;t<=100;t+=20){const x=L+W*t/100;g.append(svg('line',{x1:String(x),y1:'39',x2:String(x),y2:String(y-8),stroke:'#455447','stroke-opacity':t===0||t===100?'.8':'.4','stroke-dasharray':t===0||t===100?'0':'3 5'}));const tx=svg('text',{x:String(x),y:'26','text-anchor':'middle','font-size':'11','font-family':'Georgia,serif',fill:'#9ca99b'});tx.textContent=String(t);g.append(tx);}
const axL=svg('text',{x:'12',y:'26','font-size':'11','font-family':'Georgia,serif',fill:'#9ca99b','letter-spacing':'.15em'});axL.textContent='SCORE / 100';g.append(axL);
/* Lanes */layouts.forEach(l=>{g.append(svg('rect',{x:'3',y:String(l.y),width:'720',height:String(l.h),rx:'4',fill:l.color,'fill-opacity':'.045',stroke:l.color,'stroke-opacity':'.33'}));const lab=svg('text',{x:'12',y:String(l.y+17),'font-size':'12','font-family':'Georgia,serif','letter-spacing':'.14em',fill:l.color});lab.textContent=l.state+' · '+l.rows.length;g.append(lab);
if(!l.rows.length){const none=svg('text',{x:String(L+8),y:String(l.y+40),'font-size':'12','font-family':'Georgia,serif',fill:'#6a7768'});none.textContent='No classified specimens';g.append(none);return;}
l.rows.forEach((r,idx)=>{const yy=l.y+34+idx*29,xx=L+W*r.score100/100;const active=cmSelectedId===r.id;const mark=svg('g',{class:'classmap-mark'+(active?' selected':''),role:'button',tabindex:'0','aria-label':r.name+' · '+r.state+' · '+r.score100.toFixed(1)+' of 100'});const title=svg('title',{});title.textContent=r.name+' · '+r.score100.toFixed(1)+'/100';mark.append(title);
const nm=svg('text',{x:'12',y:String(yy+4),'font-size':'13','font-family':'Georgia,serif',fill:'#e7e4d5'});nm.textContent=r.name.length>19?r.name.slice(0,18)+'…':r.name;mark.append(nm);
mark.append(svg('line',{x1:String(L),y1:String(yy),x2:String(L+W),y2:String(yy),stroke:'#425044','stroke-opacity':'.55'}));
mark.append(svg('line',{x1:String(L),y1:String(yy),x2:String(xx),y2:String(yy),stroke:l.color,'stroke-opacity':'.65','stroke-width':active?'3':'1.5'}));
mark.append(svg('circle',{cx:String(xx),cy:String(yy),r:active?'7':'5',fill:l.color,stroke:active?'#fff':l.color,'stroke-width':active?'2':'1'}));
const scoreT=svg('text',{x:String(xx>L+W-44?xx-10:xx+10),y:String(yy+4),'text-anchor':xx>L+W-44?'end':'start','font-size':'12','font-family':'Georgia,serif,font-variant-numeric:tabular-nums',fill:l.color});scoreT.textContent=r.score100.toFixed(1);mark.append(scoreT);
mark.addEventListener('click',()=>{cmSelectedId=r.id;renderClassmap(rows,onSelect);if(onSelect)onSelect(r);});
mark.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cmSelectedId=r.id;renderClassmap(rows,onSelect);if(onSelect)onSelect(r);}});
g.append(mark);});
});
const unclassified=rows.map(r=>({...r,...csClassify(r,1)})).filter(r=>!r.state&&r.n>0).length;
classmap.querySelector('.classmap-legend').textContent='Horizontal position = 100 × matching tagged sessions ÷ all tagged sessions for the leading state. Vertical offsets are readability only. '+classified.length+' classified · '+unclassified+' with evidence but no unique lead (ties).';
lastClassmapRows=rows;}
const sky=panel.querySelector('.constellation-sky'),detail=panel.querySelector('.constellation-detail'),list=panel.querySelector('.constellation-list'),legend=panel.querySelector('.constellation-legend');let generation=0,exampleMode=false,csMode='field';
const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text||'';if(cls)n.className=cls;return n;};
const svg=(tag,attrs)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
/* Pure math — profile, projection, relation, classification — adapted from Constellation + Compass engines */
function csProfile(records){const observed=records.filter(s=>Array.isArray(s.mood)&&s.mood.length);const n=observed.length;const counts=CS_STATES.map(([_,tags])=>observed.filter(s=>tags.some(t=>s.mood.includes(t))).length);if(!n)return {n:0,counts,values:null,calm:null,focus:null};const values=counts.map(c=>c/n);const calm=observed.filter(s=>s.mood.includes('CALM')||s.mood.includes('MELLOW')).length/n;const focus=observed.filter(s=>s.mood.includes('FOCUSED')||s.mood.includes('CLEAR')).length/n;return {n,counts,values,calm,focus};}
function csClassify(r,min){if(!r.n)return {state:null,reason:'No mood tags'};if(r.n<min)return {state:null,reason:'Below evidence minimum'};const m=Math.max(...r.counts);if(!m)return {state:null,reason:'No recorded state tags'};if(r.counts.filter(c=>c===m).length!==1)return {state:null,reason:'Tied lead'};return {state:CS_STATES[r.counts.indexOf(m)][0],reason:null};}
function csProject(v){if(!v||!v.some(x=>x>0))return null;const total=v.reduce((a,b)=>a+b,0);let x=0,y=0;v.forEach((z,i)=>{const a=-Math.PI/2+i*Math.PI*2/v.length;x+=z*Math.cos(a)/total;y+=z*Math.sin(a)/total;});const max=Math.max(...v),hits=v.filter(z=>z===max).length;return {x,y,concentration:Math.hypot(x,y),dominant:hits===1?v.indexOf(max):-1};}
function csRelate(a,b){if(a.n<2||b.n<2||!a.values||!b.values)return null;if(csMode==='field'){if(!a.values.some(Boolean)||!b.values.some(Boolean))return null;const d=Math.hypot(...a.values.map((x,i)=>x-b.values[i]));const normalized=d/Math.sqrt(5);return {similarity:1-normalized,edge:normalized<=.25};}else{const d=Math.hypot(a.calm-b.calm,a.focus-b.focus);return {similarity:1-d/Math.SQRT2,edge:d<=.25};}}
function csPosition(r){if(csMode==='field'&&r.position)return [350+r.position.x*235,290+r.position.y*235];if(csMode==='legacy')return [90+(r.calm||0)*520,490-(r.focus||0)*400];return null;}
async function refresh(){const token=++generation;sky.textContent='Loading recorded observations…';list.replaceChildren();detail.textContent='Select a specimen to explore its observations.';try{
const sessions=exampleMode?csDemoSessions:(await computePatternStats()).sessions;if(token!==generation)return;
const stash=exampleMode?csDemoStash:loadStash(),groups=new Map(stash.map(s=>[String(s.id),{name:s.name||'UNKNOWN',specimen:s,records:[]} ]));
for(const s of sessions){const id=String(s.stashId||'');const tag=String(s.tag||'').trim();const key=id|| (tag?'tag:'+tag.toUpperCase():'unlinked:'+String(s.id));if(!groups.has(key))groups.set(key,{name:stashLabelForSession(s)||'UNKNOWN',records:[]});groups.get(key).records.push(s);}
const rows=[...groups.values()].map(r=>{const p=csProfile(r.records);return {...r,...p,position:csMode==='field'&&p.values?csProject(p.values):null};});
renderCompass(rows);
renderClassmap(rows,r=>{const match=rows.find(x=>x.name===r.name);if(match&&typeof select==='function')select(match);});
try{renderCalibration(sessions);}catch(ee){}
const mapped=rows.filter(r=>r.n&&(csMode==='field'?r.position:(r.calm!==null&&r.focus!==null)));
sky.replaceChildren();
const graph=svg('svg',{viewBox:'0 0 700 580',role:'img','aria-label':csMode==='field'?'Specimens projected onto five-state field':'Specimens plotted on recorded calm and focus frequencies'});sky.append(graph);
/* Frame */graph.append(svg('rect',{x:'12',y:'12',width:'676',height:'556',rx:'6',fill:'none',stroke:'#63593b','stroke-width':'.7'}));
/* Decorative background stars */for(let i=0;i<110;i++){const x=(i*137.51)%700,y=(i*97.31)%580;graph.append(svg('circle',{cx:String(x),cy:String(y),r:String(i%11===0?1.6:.65),fill:'#85a19c',opacity:String(.14+(i%5)*.07)}));}
if(csMode==='field'){
  const C=[350,290],R=235;const polar=(i,r)=>[C[0]+r*Math.cos(-Math.PI/2+i*2*Math.PI/5),C[1]+r*Math.sin(-Math.PI/2+i*2*Math.PI/5)];
  for(let j=1;j<=4;j++)graph.append(svg('polygon',{points:CS_STATES.map((_,i)=>polar(i,R*j/4).join(',')).join(' '),fill:'none',stroke:'#91825b','stroke-width':'.75',opacity:'.4'}));
  CS_STATES.forEach((a,i)=>{const [x,y]=polar(i,R),[tx,ty]=polar(i,R+28);graph.append(svg('line',{x1:String(C[0]),y1:String(C[1]),x2:String(x),y2:String(y),stroke:a[2],opacity:'.4','stroke-dasharray':'3 5'}));graph.append(svg('circle',{cx:String(x),cy:String(y),r:'5',fill:a[2]}));const t=svg('text',{x:String(tx),y:String(ty+5),'text-anchor':'middle','font-size':'15','font-family':'Georgia,serif','letter-spacing':'.18em',style:'fill:'+a[2]});t.textContent=a[0];graph.append(t);});
  graph.append(svg('circle',{cx:'350',cy:'290',r:'3',fill:'#dcbf77'}));
}else{
  for(let i=0;i<=4;i++){const x=90+130*i,y=490-100*i;graph.append(svg('path',{d:`M${x} 90V490 M90 ${y}H610`,stroke:'#797759',fill:'none',opacity:'.3'}));const tx=svg('text',{x:String(x),y:'510','text-anchor':'middle','font-size':'11','font-family':'Georgia,serif',fill:'#b1b39e'});tx.textContent=(i*25)+'%';graph.append(tx);const ty=svg('text',{x:'77',y:String(y+4),'text-anchor':'end','font-size':'11','font-family':'Georgia,serif',fill:'#b1b39e'});ty.textContent=(i*25)+'%';graph.append(ty);}
  const cx=svg('text',{x:'350',y:'547','text-anchor':'middle','font-size':'15','font-family':'Georgia,serif','letter-spacing':'.18em',fill:'#a4c684'});cx.textContent='CALM / MELLOW';graph.append(cx);
  const fy=svg('text',{x:'26',y:'290',transform:'rotate(-90 26 290)','text-anchor':'middle','font-size':'15','font-family':'Georgia,serif','letter-spacing':'.18em',fill:'#b9c5aa'});fy.textContent='FOCUSED / CLEAR';graph.append(fy);
}
/* Selected specimen connections only */
let selected=mapped[0];
function drawEdgesFor(sel){/* Clear old edges */[...graph.querySelectorAll('line.cs-edge')].forEach(e=>e.remove());if(!sel)return;for(const b of mapped){if(sel===b)continue;const rel=csRelate(sel,b);if(!rel?.edge)continue;const pa=csPosition(sel),pb=csPosition(b);if(!pa||!pb)continue;const ln=svg('line',{x1:String(pa[0]),y1:String(pa[1]),x2:String(pb[0]),y2:String(pb[1]),stroke:'#e0bc6b','stroke-width':'1.7',opacity:'.85',class:'cs-edge'});graph.insertBefore(ln,graph.firstChild.nextSibling);}}
/* Dot placement with co-location detection */
const groupsByPos=new Map();for(const r of mapped){const p=csPosition(r);if(!p)continue;const k=p.map(x=>x.toFixed(4)).join(',');if(!groupsByPos.has(k))groupsByPos.set(k,{p,rs:[]});groupsByPos.get(k).rs.push(r);}
const used=[];const starNodes=new Map();const calloutList=[];let calloutCount=0;
function select(r){detail.replaceChildren(el('h3',r.name),el('p',`${r.total||r.records.length} recorded sessions · ${r.n} with mood tags`));const photo=(!exampleMode&&getStashPhoto(r.specimen))||r.records.slice().reverse().find(s=>s.photoDataUrl)?.photoDataUrl;if(photo&&/^data:image\/(jpeg|png|webp|gif);base64,/i.test(photo)){const img=el('img');img.src=photo;img.alt='Recorded specimen photograph';detail.append(img);}if(r.values){const freq=el('div','','cs-frequencies');CS_STATES.forEach((s,i)=>{const row=el('div','','cs-freq-row');const lab=el('span',s[0],'cs-freq-label');lab.style.color=s[2];const bar=el('span','','cs-freq-bar');const fill=el('span','','cs-freq-fill');fill.style.width=(r.values[i]*100)+'%';fill.style.background=s[2];bar.append(fill);row.append(lab,bar,el('span',Math.round(r.values[i]*100)+'%','cs-freq-pct'));freq.append(row);});detail.append(freq);}/* Directional concentration readout per Directional Map v1 — how directionally the specimen leans. 0 = cancelling, 1 = pure one-state. */if(csMode==='field'&&r.position&&typeof r.position.concentration==='number'){const c=Math.round(r.position.concentration*100);const conc=el('p',null,'cs-concentration');conc.innerHTML=`<em>Directional concentration: <b>${c}%</b></em> · ${c>=75?'strongly committed to its leading state':c>=50?'leans but not exclusively':c>=25?'mixed across several states':'balanced / cancelling'}`;detail.append(conc);}const related=mapped.filter(x=>x!==r&&csRelate(r,x)?.edge);if(related.length){const rel=el('p');rel.textContent='Nearby recorded profiles: '+related.map(x=>`${x.name} (${Math.round(100*csRelate(r,x).similarity)}% similarity; ${x.n} tagged sessions)`).join(', ');detail.append(rel);}else detail.append(el('p','No qualifying connections.'));if(r.n===1)detail.append(el('p','One tagged session only; not an established pattern.'));if(!exampleMode&&r.records.length){const fp=el('div');fp.innerHTML=buildFingerprintMarkup(r.records[r.records.length-1]);detail.append(el('p','Recorded session fingerprint'),fp);}selected=r;drawEdgesFor(r);for(const [star,row] of starNodes)star.classList.toggle('selected',row===r);}
for(const {p:[x,y],rs} of groupsByPos.values()){const r=rs[0];const dominantColor=csMode==='field'&&r.position&&r.position.dominant>=0?CS_STATES[r.position.dominant][2]:'#d9b75d';const starRadius=Math.min(12,5+Math.sqrt(Math.max(...rs.map(z=>z.n)))*1.5);const g=svg('g',{class:'constellation-star starmap-star',tabindex:'0',role:'button','aria-label':rs.map(z=>z.name).join(', ')});const hollow=r.n===1;g.append(svg('circle',{cx:String(x),cy:String(y),r:String(starRadius+6),fill:'transparent',stroke:dominantColor,'stroke-width':'.7',opacity:'.55',class:'halo'}));g.append(svg('circle',{cx:String(x),cy:String(y),r:String(starRadius),fill:hollow?'#101710':dominantColor,stroke:dominantColor,'stroke-width':'1.4'}));if(rs.length>1){const badge=svg('text',{x:String(x),y:String(y+4),'text-anchor':'middle','font-size':'10','font-family':'Georgia,serif',style:'fill:#101710','font-weight':'600'});badge.textContent=String(rs.length);g.append(badge);}const title=svg('title',{});title.textContent=rs.map(z=>z.name).join(', ');g.append(title);g.onclick=()=>{select(r);if(rs.length>1){detail.append(el('p','Shared location: choose a specimen below.'));rs.forEach(z=>{const btn=el('button',z.name,'btn');btn.onclick=()=>select(z);detail.append(btn);});}};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick();}};graph.append(g);starNodes.set(g,r);
/* Smart label placement: 8 candidate positions (ported from Directional map v1), numbered-callout fallback */
const label=rs.length>1?rs[0].name+' +'+(rs.length-1):r.name;const text=label.length>22?label.slice(0,21)+'…':label;const w=text.length*7+6,h=19,o=10;const candidates=[[x+starRadius+o,y-h-2],[x+starRadius+o,y+2],[x-w-starRadius-o,y-h-2],[x-w-starRadius-o,y+2],[x-w/2,y-starRadius-h-o],[x-w/2,y+starRadius+o],[x+starRadius+o,y-h/2],[x-w-starRadius-o,y-h/2]];const pos=candidates.find(([lx,ly])=>lx>16&&lx+w<684&&ly>30&&ly+h<558&&!used.some(([a,b,c,d])=>lx<a+c&&lx+w>a&&ly<b+d&&ly+h>b));if(pos){const [lx,ly]=pos;used.push([lx,ly,w,h]);const t=svg('text',{x:String(lx),y:String(ly+13),'font-size':'12','font-family':'Georgia,serif','letter-spacing':'.06em',fill:'#eee5ce',class:'starmap-name-label'});t.textContent=text;graph.append(t);}else{/* Fallback: numbered callout */calloutCount++;calloutList.push({n:calloutCount,name:label});const nT=svg('text',{x:String(x+starRadius+3),y:String(y+4),'font-size':'10','font-family':'Georgia,serif','font-weight':'600',fill:'#eee5ce','pointer-events':'none'});nT.textContent='#'+calloutCount;graph.append(nT);}}
/* Build list including unplotted specimens */
for(let idx=0;idx<rows.length;idx++){const r=rows[idx];const b=el('button',`${r.name} · ${r.records.length} sessions${r.n?'':' · uncharted'}`,'btn');b.type='button';b.onclick=()=>{if(r.n)select(r);else{detail.replaceChildren(el('h3',r.name),el('p',`${r.records.length} recorded sessions · 0 with mood tags`,{class:'muted'}),el('p','Unplaced — no mood-tagged sessions yet. Record mood tags in TRACK to place this specimen.'));}};list.append(b);}
if(mapped.length){select(selected);}else if(exampleMode)sky.append(el('p','Example constellation unavailable.'));else sky.append(el('p','Your constellation will appear after you record mood-tagged sessions.'));if(!rows.length)list.append(el('p','No specimens recorded yet.'));
/* Numbered callout legend for labels that couldn't fit near their dots */
const callouts=panel.querySelector('.constellation-callouts');callouts.replaceChildren();if(calloutList.length){callouts.innerHTML='<span class="cs-callout-intro">Numbered labels (couldn&rsquo;t fit near dots):</span> '+calloutList.map(c=>`<span class="cs-callout-item"><b>#${c.n}</b> ${c.name.replace(/[<>&]/g,'')}</span>`).join(' ');}
legend.replaceChildren();legend.innerHTML='<span class="cs-leg-item"><i class="cs-leg-dot" style="background:#d9b75d"></i>Filled = multiple tagged sessions</span><span class="cs-leg-item"><i class="cs-leg-dot" style="background:transparent;border:1.4px solid #d9b75d"></i>Hollow = one tagged session</span><span class="cs-leg-item"><i class="cs-leg-edge"></i>Line = selected specimen&rsquo;s recorded neighbors</span>';
}catch(e){if(token===generation)sky.textContent='Recorded observations unavailable. Try Refresh constellation.';}}
/* Fictional example data in engine format */
const csDemoStash=[{id:'demo-0',name:'Amber Field'},{id:'demo-1',name:'Silver Fern'},{id:'demo-2',name:'UNKNOWN 001'},{id:'demo-3',name:'Cedar Vale'},{id:'demo-4',name:'Olive Ridge'},{id:'demo-5',name:'Evening Cloud'},{id:'demo-6',name:'Golden Hour'}];
const csDemoMoods=[[['CREATIVE','FOCUSED'],['CREATIVE','SOCIAL'],['CREATIVE','CALM'],['SOCIAL']],[['CREATIVE','SOCIAL'],['CREATIVE','SOCIAL'],['FOCUSED'],['CALM']],[['CALM','BODY'],['MELLOW','BODY'],['CALM'],['CALM']],[['BODY','CALM'],['BODY'],['CALM','BODY'],['CALM']],[['SLEEP'],['SLEEP','CALM'],['CALM'],['SLEEP']],[['SLEEP','BODY'],['BODY']],[['SOCIAL']]];
const csDemoSessions=csDemoMoods.flatMap((set,i)=>set.map((m,j)=>({id:'demo-s-'+i+'-'+j,stashId:'demo-'+i,mood:m,tag:csDemoStash[i].name,createdAt:Date.UTC(2026,11,1+j*4+i)})));
/* Mode toggle */
panel.querySelector('.cs-field-btn').onclick=()=>{csMode='field';panel.querySelector('.cs-field-btn').setAttribute('aria-pressed','true');panel.querySelector('.cs-legacy-btn').setAttribute('aria-pressed','false');refresh();};
panel.querySelector('.cs-legacy-btn').onclick=()=>{csMode='legacy';panel.querySelector('.cs-field-btn').setAttribute('aria-pressed','false');panel.querySelector('.cs-legacy-btn').setAttribute('aria-pressed','true');refresh();};
/* Atlas example panel — same engine */
const atlas=document.createElement('section');atlas.className='atlas-example';atlas.innerHTML='<h3>EXAMPLE CONSTELLATION</h3><p class="atlas-kicker">ILLUSTRATIVE HISTORY · NOT YOUR DATA · 7 specimens, 24 tagged sessions</p>';
const personal=el('div','','atlas-personal');const grid=el('div','','atlas-grid');panel.insertBefore(grid,panel.querySelector('.constellation-modes'));grid.append(personal,atlas);personal.append(el('h3','YOUR CONSTELLATION'),panel.querySelector('.constellation-modes'),sky,legend,detail,list,panel.querySelector('.constellation-refresh'));
/* Example mode button */const exBtn=el('button','Show example constellation','btn btnTiny');exBtn.onclick=()=>{exampleMode=!exampleMode;exBtn.textContent=exampleMode?'Show my constellation':'Show example constellation';refresh();};atlas.append(exBtn);
panel.querySelector('button.constellation-refresh').onclick=refresh;new MutationObserver(()=>{if(!page.hidden)refresh();}).observe(page,{attributes:true,attributeFilter:['hidden']});if(!page.hidden)refresh();
/* PERSONAL CALIBRATION #6 — Evidence counts + Observed Associations (descriptive phi). Ported from LIFTED_STATES_DIRECTIONAL_CALIBRATION_v2 association.js. Not a signed sensitivity coefficient. */
const CL_TERPS=['MYRCENE','CARYOPHYLLENE','LIMONENE','PINENE','LINALOOL','TERPINOLENE','HUMULENE'];
const CL_LEVELS=['NOT_PRESENT','BACKGROUND','NOTICEABLE','DOMINANT'];
const CL_MOODS=['CALM','CREATIVE','SOCIAL','SLEEP','BODY','FOCUSED','CLEAR','MELLOW','HEAVY','HAPPY'];
function clRead(s,key){const t=s.terpenes;if(!t||typeof t!=='object'||Array.isArray(t)||!Object.hasOwn(t,key))return {value:null,status:'missing'};const raw=t[key];if(raw==null||(typeof raw==='string'&&!raw.trim()))return {value:null,status:'missing'};const v=typeof raw==='string'?raw.trim().toUpperCase():null;return CL_LEVELS.includes(v)?{value:v,status:'recorded'}:{value:null,status:'invalid'};}
function clGroup(sessions,key,level){const counts=Object.fromEntries(CL_LEVELS.map(v=>[v,0]));let missing=0,invalid=0;for(const s of sessions){const p=clRead(s,key);if(p.status==='missing')missing++;else if(p.status==='invalid')invalid++;else counts[p.value]++;}const observed=sessions.length-missing-invalid;const matches=counts[level];return {total:sessions.length,observed,missing,invalid,matches,other:observed-matches,rate:observed?matches/observed:null,coverage:sessions.length?observed/sessions.length:null,counts};}
function clCompare(tagged,tag,key,level){const yes=clGroup(tagged.filter(s=>s.mood.includes(tag)),key,level),no=clGroup(tagged.filter(s=>!s.mood.includes(tag)),key,level);const a=yes.matches,b=yes.other,c=no.matches,d=no.other;const denom=Math.sqrt((a+b)*(c+d)*(a+c)*(b+d));return {key,level,tag,yes,no,deltaPP:yes.rate===null||no.rate===null?null:100*(yes.rate-no.rate),phi:denom?((a*d)-(b*c))/denom:null};}
const calPanel=document.createElement('section');calPanel.className='calibration-panel';calPanel.innerHTML='<h2>PERSONAL CALIBRATION</h2><p class="cl-key">What terpenes show up in your tagged sessions, and whether certain terpenes co-occur with certain moods. Descriptive co-occurrence from your own data &mdash; not a signed sensitivity coefficient, not causation.</p><div class="cl-modes"><button type="button" class="btn btnTiny cl-evidence-btn" aria-pressed="true">Evidence</button><button type="button" class="btn btnTiny cl-assoc-btn" aria-pressed="false">Observed associations</button></div><div class="cl-body"></div><p class="cl-note">Missing is not zero. A tag absent from a tagged session is not proof the mood was absent. Repeated specimens and changing context can confound the pattern; counts are sessions, not independent experiments.</p>';
page.querySelector('.card').append(calPanel);
let clMode='evidence',clMood='CALM',clLevel='DOMINANT',clSelectedKey=null,clLastSessions=[];
if(!document.getElementById('cl-v1-style')){const st=document.createElement('style');st.id='cl-v1-style';st.textContent='.calibration-panel{border:1px solid #37422f;background:#182016;border-radius:10px;padding:14px;margin-top:16px}.calibration-panel h2{letter-spacing:.14em}.cl-key{color:#a9b1a0;font-size:14px;margin:0 0 10px}.cl-modes{display:flex;gap:8px;margin:12px 0}.cl-modes .btn[aria-pressed="true"]{background:#d4b879;color:#111810;border-color:#d4b879}.cl-body{margin:12px 0}.cl-selectors{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin-bottom:14px;padding:10px;background:#101710;border:1px solid #37422f;border-radius:6px}.cl-selectors label{display:grid;gap:4px;font:12px system-ui;color:#a9b1a0}.cl-selectors select{font:13px system-ui;background:#202a20;color:#e7dfc4;border:1px solid #786a45;border-radius:5px;min-height:36px;padding:6px 8px}.cl-meta{font:12px system-ui;color:#d9b75d;margin:10px 0}.cl-row{display:grid;grid-template-columns:110px 1fr 80px;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #2a332a;font:13px system-ui}.cl-row:last-child{border-bottom:0}.cl-row-name{color:#e7dfc4;letter-spacing:.08em;font-weight:600;font-family:Georgia,serif}.cl-row-count{text-align:right;color:#a9b1a0;font-variant-numeric:tabular-nums}.cl-bars{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.cl-bars-cell{height:22px;background:#0e160f;border:1px solid #2a332a;border-radius:2px;position:relative;overflow:hidden}.cl-bars-fill{position:absolute;inset:0;background:#d9b75d;opacity:.8}.cl-bars-labels{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:3px;font:10px system-ui;color:#8a8f7e;text-align:center}.cl-assocrow{display:grid;grid-template-columns:110px 1fr 1fr 70px;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #2a332a;font:12px system-ui;cursor:pointer}.cl-assocrow:hover{background:rgba(217,183,93,0.04)}.cl-assocrow[aria-pressed="true"]{background:rgba(217,183,93,0.08)}.cl-assocrow-rate{display:flex;flex-direction:column;gap:3px}.cl-assocrow-rate strong{color:#d9b75d;font:16px system-ui;font-variant-numeric:tabular-nums}.cl-assocrow-rate small{color:#8a8f7e;font:11px system-ui}.cl-assocrow-bar{height:6px;background:#2b382c;border:1px solid #37422f;border-radius:2px;overflow:hidden}.cl-assocrow-bar span{display:block;height:100%;background:#cbb16f}.cl-assocrow-bar.other span{background:#92aeb9}.cl-assocrow-bar.unavailable{background:repeating-linear-gradient(135deg,#26352a 0,#26352a 4px,#1e2921 4px,#1e2921 8px)}.cl-assocrow-delta{text-align:right;color:#d9b75d;font-variant-numeric:tabular-nums;font-weight:600;font-size:14px}.cl-detail{margin-top:14px;padding:12px 14px;background:#101710;border-left:3px solid #d9b75d;border-radius:0 6px 6px 0}.cl-detail h3{margin:0 0 6px;color:#d9b75d;font-weight:400;font-size:15px}.cl-detail .cl-readout{font:16px Georgia,serif;color:#e7dfc4;margin:8px 0;line-height:1.4}.cl-detail .cl-phi{font:12px system-ui;color:#a9b1a0;margin-top:8px}.cl-note{font:12px system-ui;color:#8a8f7e;font-style:italic;margin:12px 0 0;line-height:1.5}.cl-empty{color:#8a8f7e;font-style:italic;text-align:center;padding:24px;font-size:13px}';document.head.append(st);}
function renderCalibration(sessions){clLastSessions=sessions||[];const body=calPanel.querySelector('.cl-body');body.replaceChildren();const tagged=clLastSessions.filter(s=>Array.isArray(s.mood)&&s.mood.length);if(!tagged.length){body.innerHTML='<p class="cl-empty">No mood-tagged sessions yet. Log sessions with mood tags and terpene observations to see calibration evidence.</p>';return;}
if(clMode==='evidence'){
  /* EVIDENCE MODE — per-terpene observation counts */
  const maxN=Math.max.apply(null,CL_TERPS.map(k=>clGroup(tagged,k,'DOMINANT').observed));
  body.insertAdjacentHTML('beforeend','<div class="cl-meta">'+tagged.length+' mood-tagged sessions &middot; counts show recorded observations per terpene (missing excluded)</div>');
  for(const key of CL_TERPS){
    const g=clGroup(tagged,key,'DOMINANT');
    const name=key[0]+key.slice(1).toLowerCase();
    const row=document.createElement('div');row.className='cl-row';
    const nameEl=document.createElement('div');nameEl.className='cl-row-name';nameEl.style.color='#d9b75d';nameEl.textContent=name;
    const barsWrap=document.createElement('div');
    const bars=document.createElement('div');bars.className='cl-bars';
    const labels=document.createElement('div');labels.className='cl-bars-labels';
    const peak=Math.max(1,...CL_LEVELS.map(l=>g.counts[l]));
    for(const lvl of CL_LEVELS){
      const cell=document.createElement('div');cell.className='cl-bars-cell';
      const pct=peak?(g.counts[lvl]/peak)*100:0;
      cell.innerHTML='<div class="cl-bars-fill" style="height:'+pct+'%;top:auto;bottom:0"></div><div style="position:absolute;bottom:3px;left:0;right:0;text-align:center;font:11px system-ui;color:'+(g.counts[lvl]>0?'#101710':'#5a6755')+';font-weight:600">'+g.counts[lvl]+'</div>';
      bars.append(cell);
      const lab=document.createElement('div');lab.textContent=lvl.replace('_',' ').toLowerCase();labels.append(lab);
    }
    barsWrap.append(bars,labels);
    const countEl=document.createElement('div');countEl.className='cl-row-count';countEl.innerHTML='<div><b style="color:#e7dfc4">'+g.observed+'</b></div><div style="font-size:10px">recorded</div>'+(g.missing?'<div style="font-size:10px">'+g.missing+' missing</div>':'');
    row.append(nameEl,barsWrap,countEl);
    body.append(row);
  }
}else{
  /* ASSOCIATIONS MODE — mood tag + category selectors */
  const availableTags=[...new Set(tagged.flatMap(s=>s.mood))].filter(t=>CL_MOODS.includes(t)).sort();
  if(!availableTags.includes(clMood))clMood=availableTags[0]||'CALM';
  const sel=document.createElement('div');sel.className='cl-selectors';sel.innerHTML='<label>Mood tag<select class="cl-mood-sel">'+availableTags.map(t=>'<option value="'+t+'"'+(t===clMood?' selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Recorded terpene level<select class="cl-level-sel">'+CL_LEVELS.map(l=>'<option value="'+l+'"'+(l===clLevel?' selected':'')+'>'+l.replace('_',' ').toLowerCase()+'</option>').join('')+'</select></label>';
  body.append(sel);
  const meta=document.createElement('p');meta.className='cl-meta';meta.textContent='Comparing sessions tagged '+clMood+' against other mood-tagged sessions, looking at terpenes recorded at '+clLevel.replace('_',' ').toLowerCase();body.append(meta);
  const rows=CL_TERPS.map(k=>clCompare(tagged,clMood,k,clLevel));
  if(!clSelectedKey||!CL_TERPS.includes(clSelectedKey))clSelectedKey=rows.find(r=>r.yes.observed>0)?.key||rows[0].key;
  for(const r of rows){
    const name=r.key[0]+r.key.slice(1).toLowerCase();
    const row=document.createElement('div');row.className='cl-assocrow';row.setAttribute('role','button');row.tabIndex=0;row.setAttribute('aria-pressed',String(r.key===clSelectedKey));
    const nameEl=document.createElement('div');nameEl.className='cl-row-name';nameEl.style.color='#d9b75d';nameEl.textContent=name;
    const yesCell=document.createElement('div');yesCell.className='cl-assocrow-rate';const yesPct=r.yes.rate===null?'&mdash;':(100*r.yes.rate).toFixed(0)+'%';yesCell.innerHTML='<strong>'+yesPct+'</strong><div class="cl-assocrow-bar'+(r.yes.rate===null?' unavailable':'')+'"><span style="width:'+(r.yes.rate===null?0:r.yes.rate*100)+'%"></span></div><small>'+r.yes.matches+' / '+r.yes.observed+' sessions</small>';
    const noCell=document.createElement('div');noCell.className='cl-assocrow-rate';const noPct=r.no.rate===null?'&mdash;':(100*r.no.rate).toFixed(0)+'%';noCell.innerHTML='<strong style="color:#92aeb9">'+noPct+'</strong><div class="cl-assocrow-bar other'+(r.no.rate===null?' unavailable':'')+'"><span style="width:'+(r.no.rate===null?0:r.no.rate*100)+'%"></span></div><small>'+r.no.matches+' / '+r.no.observed+' sessions</small>';
    const deltaCell=document.createElement('div');deltaCell.className='cl-assocrow-delta';deltaCell.textContent=r.deltaPP===null?'—':(r.deltaPP>0?'+':'')+r.deltaPP.toFixed(0)+' pp';
    row.append(nameEl,yesCell,noCell,deltaCell);
    row.onclick=()=>{clSelectedKey=r.key;renderCalibration(clLastSessions);};
    row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();clSelectedKey=r.key;renderCalibration(clLastSessions);}};
    body.append(row);
  }
  /* Header labels for columns */
  const header=document.createElement('div');header.style.cssText='display:grid;grid-template-columns:110px 1fr 1fr 70px;gap:10px;font:11px system-ui;color:#8a8f7e;letter-spacing:.06em;text-transform:uppercase;padding:0 0 6px;border-bottom:1px solid #2a332a';header.innerHTML='<div></div><div>With '+clMood+'</div><div>Other tagged</div><div style="text-align:right">Diff</div>';body.insertBefore(header,body.children[2]);
  /* Detail readout */
  const sel2=rows.find(r=>r.key===clSelectedKey);
  if(sel2){
    const detail=document.createElement('div');detail.className='cl-detail';const name=sel2.key[0]+sel2.key.slice(1).toLowerCase();
    const levelHuman=clLevel.replace('_',' ').toLowerCase();
    let statement;
    if(sel2.yes.rate===null)statement='No explicit '+name+' observations in sessions tagged '+clMood+'.';
    else statement='In sessions tagged '+clMood+' with a recorded '+name+' observation, '+name+' was '+levelHuman+' in '+sel2.yes.matches+' of '+sel2.yes.observed+' ('+(100*sel2.yes.rate).toFixed(0)+'%).';
    detail.innerHTML='<h3>'+name+' &middot; '+clMood+'</h3><p class="cl-readout">'+statement+'</p><p class="cl-phi">Descriptive co-occurrence phi: '+(sel2.phi===null?'unavailable (one or more margins zero)':sel2.phi.toFixed(2))+' &middot; percentage-point difference: '+(sel2.deltaPP===null?'unavailable':sel2.deltaPP.toFixed(1)+' pp')+'.<br>Phi is not a sensitivity coefficient. It is a descriptive co-occurrence measure in [&minus;1, +1] — not causation, not a recommendation.</p>';body.append(detail);
  }
}}
calPanel.querySelector('.cl-evidence-btn').onclick=()=>{clMode='evidence';calPanel.querySelector('.cl-evidence-btn').setAttribute('aria-pressed','true');calPanel.querySelector('.cl-assoc-btn').setAttribute('aria-pressed','false');renderCalibration(clLastSessions);};
calPanel.querySelector('.cl-assoc-btn').onclick=()=>{clMode='associations';calPanel.querySelector('.cl-evidence-btn').setAttribute('aria-pressed','false');calPanel.querySelector('.cl-assoc-btn').setAttribute('aria-pressed','true');renderCalibration(clLastSessions);};
calPanel.addEventListener('change',e=>{if(e.target.classList.contains('cl-mood-sel')){clMood=e.target.value;renderCalibration(clLastSessions);}else if(e.target.classList.contains('cl-level-sel')){clLevel=e.target.value;renderCalibration(clLastSessions);}});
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
  calm: '<svg viewBox="0 0 96 96" class="studio-art studio-art--svg" aria-hidden="true"><image href="assets/engraved/calm.png" x="4" y="4" width="88" height="88" preserveAspectRatio="xMidYMid meet"/></svg>',
  focus: '<svg viewBox="0 0 96 96" class="studio-art studio-art--svg" aria-hidden="true"><image href="assets/engraved/focus.png" x="4" y="4" width="88" height="88" preserveAspectRatio="xMidYMid meet"/></svg>',
  creative: '<svg viewBox="0 0 96 96" class="studio-art studio-art--svg" aria-hidden="true"><image href="assets/engraved/creative.png" x="4" y="4" width="88" height="88" preserveAspectRatio="xMidYMid meet"/></svg>',
  sleep: '<svg viewBox="0 0 96 96" class="studio-art studio-art--svg" aria-hidden="true"><image href="assets/engraved/sleep.png" x="4" y="4" width="88" height="88" preserveAspectRatio="xMidYMid meet"/></svg>',
  social: '<svg viewBox="0 0 96 96" class="studio-art studio-art--svg" aria-hidden="true"><image href="assets/engraved/social.png" x="4" y="4" width="88" height="88" preserveAspectRatio="xMidYMid meet"/></svg>'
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
 for(const [id,title,subtitle,file] of [['pageEdible','EDIBLES','PERSONAL EXPERIENCE TIMELINE','engraved/edible.png'],['pageJournal','JOURNAL','PERSONAL OBSERVATION ARCHIVE','studio-journal.webp']]){
  const page=document.getElementById(id),banner=page.querySelector('.ls-section-banner');
  const art=document.createElement('img');art.src='assets/'+file;art.alt='';art.className='panorama02-dept-art';
  const copy=document.createElement('div');const heading=document.createElement('h2');heading.textContent=title;const sub=document.createElement('small');sub.textContent=subtitle;copy.append(heading,sub);
  banner.classList.add('panorama02-dept');banner.replaceChildren(art,copy);
 }
})();
;(()=>{const hero=document.querySelector('#pageHome .lshero');if(hero){const art=document.createElement('img');art.className='botanical-main-art';art.src='assets/botanical-hero.webp';art.alt='Engraved rooted cannabis leaf with lunar phases';hero.append(art);}})();

;(()=>{const hero=document.querySelector('#pageHome .lshero');if(!hero)return;const title=document.createElement('h2');title.className='botanical-title';title.textContent='LIFTED STATES';const sub=document.createElement('p');sub.className='botanical-subtitle';sub.textContent='PERSONAL OBSERVATION JOURNAL';const rule=document.createElement('div');rule.className='botanical-rule';rule.setAttribute('aria-hidden','true');rule.textContent='◆';hero.prepend(title,sub,rule);})();

;(()=>{const names=new Set(["engraved/track.png", "track_instrument-alpha02.png", "engraved/compass.png", "engraved/blend.png", "blend_instrument-alpha02.png", "engraved/journal.png", "session-flower-r06.webp", "session-flower-r07.webp", "session-vape-r06.webp", "engraved/edible.png", "nav-home-alpha01.webp", "engraved/stash.webp", "nav-session-alpha01.webp", "engraved/ask.webp", "nav-more-alpha01.webp", "ask-guide-r04.webp", "ask-sleep-r04.webp", "ask-steady-r04.webp", "ask-different-r04.webp", "ask-all-r04.webp", "studio-calm.webp", "studio-focus.webp", "studio-creative.webp", "studio-sleep.webp", "studio-social.webp", "studio-blend.webp", "studio-build.webp", "studio-journal.webp", "studio-patterns.webp"]);for(const img of document.querySelectorAll('img[src]')){const src=img.getAttribute('src');if(src.startsWith('assets/')&&names.has(src.slice(7)))img.src=src+'?v=uda05';} })();
;(()=>{const hero=document.querySelector('#pageHome .lshero');if(!hero)return;const copy=document.createElement('div');copy.className='engraved-heading';for(const el of hero.querySelectorAll('.botanical-title,.botanical-subtitle,.botanical-rule'))copy.append(el);hero.prepend(copy);const about=[...document.querySelectorAll('.nav .tab')].find(b=>b.textContent.trim().toUpperCase().endsWith('ABOUT'));if(about){const slot=about.querySelector('.ls-nav-icon');if(slot){const img=new Image();img.src='assets/engraved-about.webp';img.alt='';slot.replaceChildren(img);}}})();
/* Universal design authority */
(()=>{const assets={stash:'engraved/stash.webp',mic:'engraved/track.png',ask:'engraved/ask.webp',more:'nav-more-alpha01.webp',blend:'engraved/blend.png',book:'engraved/journal.png',tune:'engraved/compass.png',patterns:'studio-patterns.webp',edible:'engraved/edible.png',about:'botanical-hero-clear.webp'};const image=k=>{const i=new Image();i.src='assets/'+assets[k]+'?v=uda04';i.alt='';i.className='uda-icon';return i;};const rows=[['Stash','MY STASH','PERSONAL SPECIMEN LIBRARY','Your recorded specimens and profiles.','stash'],['Sessions','NEW SESSION','PERSONAL OBSERVATION STUDIO','Record an experience.','mic'],['Ask','ASK','PERSONAL INTELLIGENCE STUDIO','Explore your recorded observations.','ask'],['About','MORE','SETTINGS & DATA','Manage your journal and local records.','more'],['Details','SESSION DETAILS','PERSONAL SENSORY STUDIO','Record the details of your experience.','tune'],['Edible','EDIBLES','PERSONAL EXPERIENCE TIMELINE','Record your edible experience.','edible'],['Blend','BLEND','PERSONAL PAIRING STUDIO','Explore a pairing from your recorded stash.','blend'],['Patterns','MY PATTERNS','PERSONAL EXPERIENCE PROFILE','Review your recorded patterns and relationships.','patterns'],['Journal','JOURNAL','PERSONAL OBSERVATION ARCHIVE','Review your session records.','book'],['Showcase','ABOUT','PERSONAL OBSERVATION JOURNAL','Discover LIFTED STATES.','about']];for(const [id,title,sub,desc,k] of rows){const p=document.getElementById('page'+id);if(!p)continue;let h=p.querySelector(':scope > .ls-section-banner')||p.querySelector('.ab-banner');if(!h){h=document.createElement('div');p.prepend(h);}h.className='uda-header';const c=document.createElement('div');c.className='uda-copy';for(const [tag,cls,txt] of [['h2','uda-title',title],['div','uda-sub',sub],['p','uda-description',desc]]){const n=document.createElement(tag);n.className=cls;n.textContent=txt;c.append(n);}h.replaceChildren(c,image(k));}const aliases={'studio-blend.webp':'blend','studio-build.webp':'blend','ask-different-r04.webp':'blend','studio-journal.webp':'book','nav-session-alpha01.webp':'mic'};function sync(){for(const i of document.querySelectorAll('img.studio-art,img.more-art,img.ask02-art,.ls-nav-icon img,img.ns2-mic')){const f=i.getAttribute('src').split('?')[0].split('/').pop(),k=aliases[f];if(k&&f!==assets[k])i.src='assets/'+assets[k]+'?v=uda04';}for(const s of document.querySelectorAll('.rc8-icon')){if(s.querySelector('img'))continue;const t=s.parentElement.textContent.toLowerCase(),k=/blend|different/.test(t)?'blend':/journal|note|history/.test(t)?'book':/pattern|trend/.test(t)?'patterns':/record|audio|voice/.test(t)?'mic':/stash|specimen/.test(t)?'stash':/detail|sensory|context|intensity/.test(t)?'tune':null;if(k)s.replaceChildren(image(k));}for(const s of document.querySelectorAll('svg.ns3-rec-icon')){const i=image('mic');i.classList.add('ns3-rec-icon');s.replaceWith(i);}}sync();let pending=false;new MutationObserver(()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;sync();});}}).observe(document.body,{childList:true,subtree:true});})();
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
const panel=el('section',undefined,'constellation-panel te-panel');const heading=el('h2','TERPENE EXPRESSION');const img=el('img');img.src='assets/engraved/journal.png';img.alt='';heading.prepend(img);panel.append(heading,el('p','Learn the aromas. Explore what you have actually recorded.'));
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
