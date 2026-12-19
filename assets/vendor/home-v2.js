/* LIFTED STATES — HOME V2 (UDA27)
 * Unified HOME: hero constellation → instrument grid → status strip → reference drawer.
 * Replaces the stacked-card chaos of v1 HOME.
 *
 * Doctrine: three distinct instrument promises.
 *   NAVIGATE = find a strain FOR a state (where-do-you-want-to-go)
 *   COMPASS  = explore patterns IN your data (what-you-already-know)
 *   LENSES   = cull BY doctrine (what-passes-the-gate)
 * Old cards are hidden via CSS; their ::open() methods still fire.
 */
(function LS_HOME_V2(){
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var DB_NAME = 'stoneyvibes_db_v1', DB_VERSION = 2;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function openDB(){ return new Promise(function(res, rej){ var r = indexedDB.open(DB_NAME, DB_VERSION); r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); }; }); }
  function dbGetAllSessions(){ return openDB().then(function(db){ return new Promise(function(res, rej){ var tx = db.transaction('sessions','readonly'); var req = tx.objectStore('sessions').getAll(); req.onsuccess = function(){ res(req.result || []); }; req.onerror = function(){ rej(req.error); }; }); }); }
  function loadStash(){ try { return JSON.parse(localStorage.getItem('sv_stash_v1')||'[]'); } catch(e){ return []; } }
  function loadHarvests(){ try { return JSON.parse(localStorage.getItem('sv_harvests_v1')||'[]'); } catch(e){ return []; } }

  // ---- ICONS (engraved botanical style — 96x96 viewBox, full SVG content) --
  // Each returns the <symbol>-like inner content to drop inside an SVG tag.
  // All colors live in the icon itself so each instrument has its own accent.
  var ICONS = {
    track:
      '<defs><pattern id="h2p-g" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#d9b75d" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#d9b75d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        // base
        '<rect x="34" y="60" width="28" height="4" rx="1" fill="#d9b75d" fill-opacity="0.3"/>'+
        '<line x1="48" y1="56" x2="48" y2="60"/>'+
        // mic body
        '<rect x="38" y="20" width="20" height="36" rx="10" fill="url(#h2p-g)"/>'+
        '<rect x="38" y="20" width="20" height="36" rx="10"/>'+
        '<line x1="42" y1="28" x2="54" y2="28" opacity="0.6"/>'+
        '<line x1="42" y1="34" x2="54" y2="34" opacity="0.6"/>'+
        '<line x1="42" y1="40" x2="54" y2="40" opacity="0.6"/>'+
        '<line x1="42" y1="46" x2="54" y2="46" opacity="0.6"/>'+
        // waves
        '<path d="M26 32 Q22 38 26 44" opacity="0.7"/>'+
        '<path d="M22 28 Q16 38 22 48" opacity="0.5"/>'+
        '<path d="M70 32 Q74 38 70 44" opacity="0.7"/>'+
        '<path d="M74 28 Q80 38 74 48" opacity="0.5"/>'+
        // corners
        '<circle cx="12" cy="12" r="1" fill="#d9b75d" stroke="none"/>'+
        '<circle cx="84" cy="12" r="1" fill="#d9b75d" stroke="none"/>'+
        '<circle cx="12" cy="84" r="1" fill="#d9b75d" stroke="none"/>'+
        '<circle cx="84" cy="84" r="1" fill="#d9b75d" stroke="none"/>'+
      '</g>',

    stash:
      '<defs><pattern id="h2p-s" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#929d70" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#929d70" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        // lid
        '<rect x="26" y="14" width="44" height="6" rx="2" fill="#929d70" fill-opacity="0.35"/>'+
        '<rect x="30" y="20" width="36" height="6" rx="1" fill="#929d70" fill-opacity="0.22"/>'+
        // jar
        '<path d="M22 28 Q22 28 22 34 L22 76 Q22 84 30 84 L66 84 Q74 84 74 76 L74 34 Q74 28 74 28 Z" fill="url(#h2p-s)"/>'+
        '<path d="M22 28 Q22 28 22 34 L22 76 Q22 84 30 84 L66 84 Q74 84 74 76 L74 34 Q74 28 74 28 Z"/>'+
        // sprig
        '<path d="M34 54 Q40 44 48 46 Q56 48 56 60" opacity="0.65" stroke="#b5c48a"/>'+
        '<circle cx="38" cy="52" r="1.5" fill="#b5c48a" stroke="none"/>'+
        '<circle cx="46" cy="47" r="1.5" fill="#b5c48a" stroke="none"/>'+
        '<circle cx="52" cy="52" r="1.5" fill="#b5c48a" stroke="none"/>'+
        '<circle cx="55" cy="58" r="1.5" fill="#b5c48a" stroke="none"/>'+
      '</g>',

    patterns:
      '<g fill="none" stroke="#d9b75d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        // pentagon
        '<path d="M48 14 L84 42 L70 80 L26 80 L12 42 Z" opacity="0.4" stroke-dasharray="2,3"/>'+
        // anchors
        '<circle cx="48" cy="14" r="4" fill="#d9b75d" fill-opacity="0.65"/>'+
        '<circle cx="84" cy="42" r="4" fill="#aacfe6" fill-opacity="0.65"/>'+
        '<circle cx="70" cy="80" r="4" fill="#7e5cb3" fill-opacity="0.65"/>'+
        '<circle cx="26" cy="80" r="4" fill="#d6a480" fill-opacity="0.65"/>'+
        '<circle cx="12" cy="42" r="4" fill="#8ab060" fill-opacity="0.65"/>'+
        // lines from center + center mass
        '<line x1="48" y1="48" x2="48" y2="18" opacity="0.5"/>'+
        '<line x1="48" y1="48" x2="80" y2="42" opacity="0.5"/>'+
        '<line x1="48" y1="48" x2="68" y2="76" opacity="0.5"/>'+
        '<line x1="48" y1="48" x2="28" y2="76" opacity="0.5"/>'+
        '<line x1="48" y1="48" x2="16" y2="42" opacity="0.5"/>'+
        '<circle cx="48" cy="48" r="6" fill="#d9b75d" fill-opacity="0.25"/>'+
        '<circle cx="48" cy="48" r="6"/>'+
      '</g>',

    journal:
      '<defs><pattern id="h2p-j" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#d9b75d" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#d9b75d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        '<rect x="18" y="14" width="60" height="68" rx="3" fill="url(#h2p-j)"/>'+
        '<rect x="18" y="14" width="60" height="68" rx="3"/>'+
        '<line x1="26" y1="14" x2="26" y2="82" opacity="0.5"/>'+
        '<line x1="32" y1="26" x2="70" y2="26" opacity="0.6"/>'+
        '<line x1="32" y1="34" x2="66" y2="34" opacity="0.5"/>'+
        '<line x1="32" y1="42" x2="70" y2="42" opacity="0.5"/>'+
        '<line x1="32" y1="50" x2="60" y2="50" opacity="0.5"/>'+
        '<line x1="32" y1="58" x2="68" y2="58" opacity="0.5"/>'+
        // ribbon
        '<path d="M60 14 L60 42 L64 38 L68 42 L68 14 Z" fill="#b84646" fill-opacity="0.65"/>'+
      '</g>',

    edible:
      '<defs><pattern id="h2p-r" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#c87b58" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#c87b58" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        '<rect x="36" y="12" width="24" height="10" rx="1" fill="#c87b58" fill-opacity="0.35"/>'+
        '<rect x="42" y="22" width="12" height="6"/>'+
        '<path d="M30 28 L66 28 L70 38 Q74 48 70 60 L68 76 Q66 84 58 84 L38 84 Q30 84 28 76 L26 60 Q22 48 26 38 Z" fill="url(#h2p-r)"/>'+
        '<path d="M30 28 L66 28 L70 38 Q74 48 70 60 L68 76 Q66 84 58 84 L38 84 Q30 84 28 76 L26 60 Q22 48 26 38 Z"/>'+
        '<path d="M27 52 Q30 50 36 52 Q42 54 48 52 Q54 50 60 52 Q66 54 69 52" opacity="0.65"/>'+
        '<path d="M48 60 Q46 65 48 68 Q50 65 48 60 Z" fill="#c87b58" fill-opacity="0.75"/>'+
      '</g>',

    blend:
      '<g fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+
        '<circle cx="38" cy="38" r="22" fill="#929d70" fill-opacity="0.38" stroke="#929d70"/>'+
        '<circle cx="58" cy="38" r="22" fill="#d9b75d" fill-opacity="0.38" stroke="#d9b75d"/>'+
        '<circle cx="48" cy="58" r="22" fill="#b18c9e" fill-opacity="0.38" stroke="#b18c9e"/>'+
      '</g>',

    navigate:
      '<defs><pattern id="h2p-ng" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#d9b75d" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#d9b75d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        // corner flourishes
        '<g opacity="0.75" stroke-width="0.8">'+
          '<path d="M10 18 Q14 14 18 12 Q14 10 11 11"/>'+
          '<path d="M86 18 Q82 14 78 12 Q82 10 85 11"/>'+
          '<path d="M10 78 Q14 82 18 84 Q14 86 11 85"/>'+
          '<path d="M86 78 Q82 82 78 84 Q82 86 85 85"/>'+
          '<circle cx="15" cy="15" r="1.3" fill="#d9b75d" stroke="none"/>'+
          '<circle cx="81" cy="15" r="1.3" fill="#d9b75d" stroke="none"/>'+
          '<circle cx="15" cy="81" r="1.3" fill="#d9b75d" stroke="none"/>'+
          '<circle cx="81" cy="81" r="1.3" fill="#d9b75d" stroke="none"/>'+
        '</g>'+
        '<circle cx="48" cy="48" r="34" fill="url(#h2p-ng)" fill-opacity="0.22"/>'+
        '<circle cx="48" cy="48" r="34"/>'+
        '<circle cx="48" cy="48" r="30" opacity="0.5" stroke-dasharray="0.5,2"/>'+
        '<circle cx="48" cy="48" r="24" opacity="0.4"/>'+
        '<g opacity="0.7" stroke-width="0.6">'+
          '<line x1="48" y1="14" x2="48" y2="19"/>'+
          '<line x1="82" y1="48" x2="77" y2="48"/>'+
          '<line x1="48" y1="82" x2="48" y2="77"/>'+
          '<line x1="14" y1="48" x2="19" y2="48"/>'+
        '</g>'+
        '<path d="M48 16 L52 48 L48 80 L44 48 Z" fill="#d9b75d" fill-opacity="0.35"/>'+
        '<path d="M48 16 L52 48 L48 80 L44 48 Z"/>'+
        '<path d="M16 48 L48 52 L80 48 L48 44 Z" fill="#d9b75d" fill-opacity="0.18"/>'+
        '<path d="M16 48 L48 52 L80 48 L48 44 Z"/>'+
        '<circle cx="48" cy="48" r="4" fill="#d9b75d" fill-opacity="0.9"/>'+
        '<circle cx="48" cy="48" r="2" fill="#fff6d8" stroke="none"/>'+
      '</g>',

    compass:
      '<defs><pattern id="h2p-cs" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#929d70" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#929d70" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        '<g opacity="0.75" stroke-width="0.8">'+
          '<path d="M8 14 Q14 12 16 16 Q12 18 8 14 Z" fill="#929d70" fill-opacity="0.45"/>'+
          '<path d="M88 14 Q82 12 80 16 Q84 18 88 14 Z" fill="#929d70" fill-opacity="0.45"/>'+
          '<path d="M8 82 Q14 84 16 80 Q12 78 8 82 Z" fill="#929d70" fill-opacity="0.45"/>'+
          '<path d="M88 82 Q82 84 80 80 Q84 78 88 82 Z" fill="#929d70" fill-opacity="0.45"/>'+
        '</g>'+
        '<circle cx="48" cy="48" r="36" fill="url(#h2p-cs)" fill-opacity="0.22"/>'+
        '<circle cx="48" cy="48" r="36"/>'+
        '<circle cx="48" cy="48" r="32" opacity="0.5"/>'+
        '<g opacity="0.8" stroke-width="0.6">'+
          '<line x1="48" y1="13" x2="48" y2="18"/><line x1="83" y1="48" x2="78" y2="48"/>'+
          '<line x1="48" y1="83" x2="48" y2="78"/><line x1="13" y1="48" x2="18" y2="48"/>'+
          '<line x1="72.5" y1="23.5" x2="69" y2="27"/><line x1="72.5" y1="72.5" x2="69" y2="69"/>'+
          '<line x1="23.5" y1="72.5" x2="27" y2="69"/><line x1="23.5" y1="23.5" x2="27" y2="27"/>'+
        '</g>'+
        '<path d="M48 30 L52 48 L48 66 L44 48 Z" fill="#929d70" fill-opacity="0.55"/>'+
        '<path d="M48 30 L52 48 L48 66 L44 48 Z"/>'+
        '<line x1="48" y1="24" x2="48" y2="30" opacity="0.6"/>'+
        '<line x1="48" y1="66" x2="48" y2="72" opacity="0.6"/>'+
        '<circle cx="48" cy="48" r="4" fill="#929d70" fill-opacity="0.9"/>'+
        '<circle cx="48" cy="48" r="1.5" fill="#f3ead0" stroke="none"/>'+
      '</g>',

    lenses:
      '<defs><pattern id="h2p-lb" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#b84646" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#b84646" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        '<g opacity="0.65" stroke-width="0.7">'+
          '<path d="M6 14 Q10 12 14 15"/>'+
          '<path d="M8 10 Q10 11 11 13"/>'+
          '<circle cx="9" cy="11" r="1" fill="#b84646" stroke="none"/>'+
          '<circle cx="12" cy="14" r="1" fill="#b84646" stroke="none"/>'+
        '</g>'+
        '<circle cx="38" cy="38" r="28" fill="url(#h2p-lb)" fill-opacity="0.22"/>'+
        '<circle cx="38" cy="38" r="28"/>'+
        '<circle cx="38" cy="38" r="24" opacity="0.6"/>'+
        '<circle cx="38" cy="38" r="20" opacity="0.4" stroke-dasharray="1,2"/>'+
        '<g opacity="0.75" stroke-width="0.7">'+
          '<line x1="38" y1="14" x2="38" y2="62"/>'+
          '<line x1="14" y1="38" x2="62" y2="38"/>'+
        '</g>'+
        '<line x1="58" y1="58" x2="82" y2="82" stroke-width="3.5"/>'+
        '<line x1="60" y1="56" x2="84" y2="80" opacity="0.4" stroke-width="2"/>'+
        '<g stroke="#b84646" stroke-width="0.6" opacity="0.7">'+
          '<line x1="66" y1="72" x2="72" y2="66"/>'+
          '<line x1="70" y1="76" x2="76" y2="70"/>'+
          '<line x1="74" y1="80" x2="80" y2="74"/>'+
        '</g>'+
        '<circle cx="38" cy="38" r="3" fill="#b84646"/>'+
        '<circle cx="38" cy="38" r="1.5" fill="#f3ead0" stroke="none"/>'+
      '</g>',

    budtender:
      '<defs><pattern id="h2p-bd" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#d9b75d" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#d9b75d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        '<rect x="12" y="20" width="72" height="56" rx="5" fill="url(#h2p-bd)" fill-opacity="0.22"/>'+
        '<rect x="12" y="20" width="72" height="56" rx="5"/>'+
        '<rect x="12" y="20" width="72" height="12" rx="5" fill="#d9b75d" fill-opacity="0.3"/>'+
        '<line x1="20" y1="42" x2="48" y2="42" opacity="0.65"/>'+
        '<line x1="20" y1="48" x2="52" y2="48" opacity="0.45"/>'+
        '<line x1="20" y1="54" x2="45" y2="54" opacity="0.65"/>'+
        '<line x1="20" y1="60" x2="48" y2="60" opacity="0.45"/>'+
        '<rect x="60" y="42" width="18" height="18"/>'+
        '<rect x="62" y="44" width="4" height="4" fill="#d9b75d" stroke="none"/>'+
        '<rect x="72" y="44" width="4" height="4" fill="#d9b75d" stroke="none"/>'+
        '<rect x="62" y="54" width="4" height="4" fill="#d9b75d" stroke="none"/>'+
        '<rect x="70" y="52" width="2" height="2" fill="#d9b75d" stroke="none"/>'+
        '<rect x="74" y="56" width="2" height="2" fill="#d9b75d" stroke="none"/>'+
      '</g>',

    ask:
      '<defs><pattern id="h2p-m" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#85a19c" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#85a19c" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        '<path d="M12 24 Q12 16 20 16 L76 16 Q84 16 84 24 L84 56 Q84 64 76 64 L44 64 L28 78 L28 64 L20 64 Q12 64 12 56 Z" fill="url(#h2p-m)" fill-opacity="0.22"/>'+
        '<path d="M12 24 Q12 16 20 16 L76 16 Q84 16 84 24 L84 56 Q84 64 76 64 L44 64 L28 78 L28 64 L20 64 Q12 64 12 56 Z"/>'+
        '<circle cx="30" cy="40" r="3" fill="#85a19c"/>'+
        '<circle cx="48" cy="40" r="3" fill="#85a19c"/>'+
        '<circle cx="66" cy="40" r="3" fill="#85a19c"/>'+
      '</g>',

    about:
      '<g fill="none" stroke="#d9b75d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        '<circle cx="48" cy="48" r="34"/>'+
        '<path d="M48 30 v22 M48 62 v2"/>'+
      '</g>'
  };

  // ---- INSTRUMENTS ---------------------------------------------------------
  var INSTRUMENTS = [
    { id:'track',     name:'TRACK',     tag:'Log a session',                      icon:'track',     tier:'core',    action:function(){ var t=document.getElementById('tabSessions'); if (t) t.click(); } },
    { id:'stash',     name:'STASH',     tag:'Your specimen library',              icon:'stash',     tier:'core',    action:function(){ var t=document.getElementById('tabStash'); if (t) t.click(); } },
    { id:'patterns',  name:'PATTERNS',  tag:'Coverage · constellation · triangle', icon:'patterns', tier:'core',    action:function(){ navigateByKey('patterns'); } },
    { id:'navigate',  name:'NAVIGATE',  tag:'Pick a state &rarr; best path from your stash', icon:'navigate', tier:'hero', action:function(){ if (window.LS_NAVIGATE) LS_NAVIGATE.open(); }, preview:'navigate' },
    { id:'compass',   name:'COMPASS',   tag:'Replicate &middot; Adjacent &middot; Horizon &middot; Accord', icon:'compass', tier:'hero', action:function(){ if (window.LS_COMPASS) LS_COMPASS.open(); }, preview:'compass' },
    { id:'lenses',    name:'LENSES',    tag:'Cull by doctrine &mdash; IRON BLOOM &middot; HOLD FAST', icon:'lenses', tier:'hero', action:function(){ if (window.LS_LENSES_UI) LS_LENSES_UI.open('iron-bloom'); }, preview:'lenses' },
    { id:'budtender', name:'BUDTENDER', tag:'Share card with QR &rarr; match at the shop', icon:'budtender', tier:'bridge', action:function(){ var hv=loadHarvests(); if (window.LS_REPORT){ if (hv.length){ LS_REPORT.open(hv.length-1); setTimeout(function(){ LS_REPORT.openBudtender(); }, 220); } else { LS_REPORT.openBudtenderDemo(); } } } },
    { id:'blend',     name:'BLEND',     tag:'Pair strains from your stash',       icon:'blend',     tier:'core',    action:function(){ navigateByKey('blend'); } },
    { id:'edible',    name:'EDIBLE',    tag:'Formula scoring + timer',            icon:'edible',    tier:'core',    action:function(){ navigateByKey('edibleLaneFold'); } },
    { id:'ask',       name:'ASK',       tag:'Query your history',                 icon:'ask',       tier:'core',    action:function(){ var t=document.getElementById('tabAsk'); if (t) t.click(); } },
    { id:'journal',   name:'JOURNAL',   tag:'Revisit transcripts',                icon:'journal',   tier:'core',    action:function(){ navigateByKey('sessionJournal'); } }
  ];

  function navigateByKey(key){
    // Try to activate the appropriate page via existing data-target buttons
    var btn = document.querySelector('[data-target="'+key+'"]');
    if (btn){ btn.click(); return; }
    // Fallback: click tab
    var t = document.getElementById('tabSessions'); if (t) t.click();
  }

  // ---- HERO CONSTELLATION --------------------------------------------------
  function renderHero(){
    // Cosmic state space — dramatic nebula backdrop + SVG anchor overlay
    // Wider + taller viewBox gives labels room; bigger anchors / glows / trails for drama.
    var W = 900, H = 560;
    var anchors = {
      CREATIVE: { x: 450, y: 90,  color:'#ffd76b', core:'#ffd76b', ring:'#e8a547' },
      SOCIAL:   { x: 790, y: 258, color:'#d8e8f8', core:'#d8e8f8', ring:'#aacfe6' },
      SLEEP:    { x: 660, y: 472, color:'#c2a0e8', core:'#c2a0e8', ring:'#7e5cb3' },
      BODY:     { x: 240, y: 472, color:'#f5c598', core:'#f5c598', ring:'#d6a480' },
      CALM:     { x: 110, y: 258, color:'#bdd28a', core:'#bdd28a', ring:'#8ab060' }
    };
    var cx = 450, cy = 290;

    var svg = '<svg viewBox="0 0 '+W+' '+H+'" width="100%" class="lsHomeV2__heroSvg" preserveAspectRatio="xMidYMid meet">';
    svg += '<defs>';
    Object.keys(anchors).forEach(function(k){
      var a = anchors[k];
      svg += '<radialGradient id="h2n-'+k+'" cx="50%" cy="50%" r="50%">'+
        '<stop offset="0%" stop-color="'+a.core+'" stop-opacity="1"/>'+
        '<stop offset="20%" stop-color="'+a.core+'" stop-opacity="0.75"/>'+
        '<stop offset="55%" stop-color="'+a.ring+'" stop-opacity="0.4"/>'+
        '<stop offset="100%" stop-color="'+a.ring+'" stop-opacity="0"/>'+
      '</radialGradient>';
    });
    svg += '<filter id="h2Glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    svg += '<filter id="h2StarGlow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    svg += '<filter id="h2BigGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>';
    svg += '<filter id="h2Trail" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>';
    svg += '<linearGradient id="h2Center" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff6d8"/><stop offset="60%" stop-color="#f3d9a0"/><stop offset="100%" stop-color="#c5a93a"/></linearGradient>';
    svg += '</defs>';

    // Nebula glow discs — much bigger, more presence
    svg += '<g filter="url(#h2BigGlow)">';
    Object.keys(anchors).forEach(function(k){
      var a = anchors[k];
      svg += '<circle cx="'+a.x+'" cy="'+a.y+'" r="175" fill="url(#h2n-'+k+')"/>';
    });
    svg += '</g>';

    // Secondary glow pass for extra bloom
    svg += '<g opacity="0.6">';
    Object.keys(anchors).forEach(function(k){
      var a = anchors[k];
      svg += '<circle cx="'+a.x+'" cy="'+a.y+'" r="90" fill="url(#h2n-'+k+')" filter="url(#h2Trail)"/>';
    });
    svg += '</g>';

    // Orbital trails — thicker, brighter, with gold highlights
    svg += '<g fill="none" stroke-linecap="round" filter="url(#h2Trail)">';
    // CREATIVE → SOCIAL arc (warm gold)
    svg += '<path d="M450 90 Q600 160 700 260 Q740 360 660 472" stroke="#f3c570" stroke-width="3" opacity="0.65"/>';
    // CREATIVE → BODY arc (warm terracotta)
    svg += '<path d="M450 90 Q340 180 230 260 Q180 380 240 472" stroke="#f5c598" stroke-width="3" opacity="0.6"/>';
    // CALM → SOCIAL horizontal flow (green→blue)
    svg += '<path d="M110 258 Q280 300 450 300 Q620 300 790 258" stroke="#bdd28a" stroke-width="2" opacity="0.5"/>';
    // BODY → SLEEP bottom arc (warm → purple)
    svg += '<path d="M240 472 Q450 520 660 472" stroke="#c2a0e8" stroke-width="2" opacity="0.5"/>';
    // SOCIAL → SLEEP right curve
    svg += '<path d="M790 258 Q740 380 660 472" stroke="#d8e8f8" stroke-width="2" opacity="0.45"/>';
    // CREATIVE → CALM direct (hot pathway)
    svg += '<path d="M450 90 Q280 170 110 258" stroke="#bdd28a" stroke-width="1.5" opacity="0.35"/>';
    svg += '</g>';

    // Strain-name trail labels — small cosmic hint tags on 3 of the arcs
    svg += '<g font-family="Georgia,serif" font-size="11" font-style="italic" fill="#f3ead0" opacity="0.72" text-anchor="start">';
    // Blue Dream riding the CREATIVE→SOCIAL arc
    svg += '<text x="620" y="178"><tspan fill="#aacfe6">· </tspan>Blue Dream</text>';
    // Purple Wookie riding toward SLEEP
    svg += '<text x="520" y="482"><tspan fill="#c2a0e8">· </tspan>Purple Wookie</text>';
    // Lemon Tree on the CREATIVE pole
    svg += '<text x="358" y="60" text-anchor="end"><tspan fill="#ffd76b">· </tspan>Lemon Tree</text>';
    // Granddaddy riding toward BODY
    svg += '<text x="130" y="434" text-anchor="start"><tspan fill="#f5c598">· </tspan>Granddaddy</text>';
    svg += '</g>';

    // Pentagon connectors — subtle, gold dash
    svg += '<path d="M450 90 L790 258 L660 472 L240 472 L110 258 Z" fill="none" stroke="rgba(217,183,93,0.22)" stroke-width="0.7" stroke-dasharray="3,5"/>';

    // Scattered stars — more of them, varied sizes
    svg += '<g fill="#f3ead0">';
    var starPos = [
      [40,110,1.4],[150,70,0.8],[280,46,1],[380,30,0.7],[560,54,1.1],[700,90,0.9],[830,56,0.8],[870,180,1],
      [60,200,0.9],[180,160,1.2],[310,180,0.7],[840,330,1],[870,440,0.8],[800,420,0.9],[720,520,1.1],
      [80,380,1],[160,460,0.8],[40,490,1.2],[450,540,1],[520,30,0.8],[220,30,1],[130,540,0.9],
      [360,520,0.8],[590,540,1],[32,340,0.9],[868,260,1.1],[420,232,0.6],[480,232,0.6]
    ];
    starPos.forEach(function(p, idx){
      svg += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[2]+'" opacity="'+(0.55 + (idx%4)*0.12)+'"/>';
    });
    svg += '</g>';

    // CENTER SIGIL — bigger, more presence
    svg += '<g transform="translate('+cx+','+cy+')">';
    svg += '<circle r="54" fill="none" stroke="url(#h2Center)" stroke-width="0.6" opacity="0.3"/>';
    svg += '<circle r="42" fill="none" stroke="url(#h2Center)" stroke-width="0.6" opacity="0.4"/>';
    svg += '<circle r="32" fill="none" stroke="url(#h2Center)" stroke-width="0.8" opacity="0.55"/>';
    // Big soft bloom
    svg += '<circle r="26" fill="url(#h2Center)" opacity="0.22" filter="url(#h2BigGlow)"/>';
    // Solid sigil disc
    svg += '<circle r="20" fill="url(#h2Center)" opacity="0.95" filter="url(#h2StarGlow)"/>';
    // Inner ring
    svg += '<circle r="20" fill="none" stroke="#151a12" stroke-width="0.6" opacity="0.5"/>';
    svg += '<text y="5" fill="#151a12" font-size="15" text-anchor="middle" font-family="Georgia,serif" letter-spacing="0.24em" font-weight="700">LS</text>';
    svg += '</g>';

    // ANCHOR STARS — much bigger cores and halos, dramatic bloom
    Object.keys(anchors).forEach(function(k){
      var a = anchors[k];
      svg += '<g class="lsHomeV2__anchor" data-anchor-state="'+k+'" style="cursor:pointer;">';
      // Outer bloom
      svg += '<circle cx="'+a.x+'" cy="'+a.y+'" r="38" fill="'+a.ring+'" opacity="0.18" filter="url(#h2BigGlow)"/>';
      // Mid halo
      svg += '<circle cx="'+a.x+'" cy="'+a.y+'" r="22" fill="'+a.ring+'" opacity="0.4" filter="url(#h2StarGlow)"/>';
      // Bright core
      svg += '<circle cx="'+a.x+'" cy="'+a.y+'" r="11" fill="'+a.core+'" filter="url(#h2StarGlow)"/>';
      // Specular hot-spot
      svg += '<circle cx="'+(a.x-1)+'" cy="'+(a.y-1)+'" r="3" fill="#ffffff" opacity="0.85"/>';
      // Label — bigger, better placed
      var ly, lx = a.x, align = 'middle';
      if (k === 'CREATIVE') { ly = a.y - 38; }
      else if (k === 'SLEEP' || k === 'BODY') { ly = a.y + 54; }
      else if (k === 'SOCIAL') { lx = a.x - 36; ly = a.y + 6; align = 'end'; }
      else /* CALM */ { lx = a.x + 36; ly = a.y + 6; align = 'start'; }
      svg += '<text x="'+lx+'" y="'+ly+'" fill="'+a.core+'" font-size="15" text-anchor="'+align+'" font-family="Georgia,serif" letter-spacing="0.42em" font-style="italic" opacity="0.98">'+k+'</text>';
      svg += '</g>';
    });

    // Title overlay — bigger, softer
    svg += '<text x="'+cx+'" y="32" fill="#f3ead0" font-size="11" text-anchor="middle" font-family="Georgia,serif" letter-spacing="0.6em" opacity="0.65">— STATE SPACE MAP —</text>';
    svg += '</svg>';

    return '<div class="lsHomeV2__heroWrap">'+
      '<div class="lsHomeV2__heroCopy">'+
        '<div class="lsHomeV2__heroKicker">— LIFTED STATES —</div>'+
        '<h1 class="lsHomeV2__heroTitle">Personal cannabis observation system</h1>'+
        '<p class="lsHomeV2__heroSub">Observe. Classify by chemistry, not by label. Navigate the five states by what\'s on your shelf.</p>'+
        '<div class="lsHomeV2__heroHint">Tap a state to open NAVIGATE for it &rarr;</div>'+
      '</div>'+
      '<div class="lsHomeV2__heroField lsHomeV2__heroField--cosmic">'+ svg +'</div>'+
    '</div>';
  }

  // ---- INSTRUMENT PREVIEWS -------------------------------------------------
  function previewSvg(kind){
    // Tiny visual hint of what the instrument does
    if (kind === 'navigate'){
      return '<svg viewBox="0 0 60 36" class="lsHomeV2__preview"><circle cx="30" cy="18" r="13" fill="none" stroke="#a87a96" stroke-width="0.6"/><circle cx="30" cy="5" r="2.3" fill="#e8c547"/><circle cx="50" cy="12" r="2" fill="#aacfe6"/><circle cx="42" cy="30" r="2" fill="#7e5cb3"/><circle cx="18" cy="30" r="2" fill="#d6a480"/><circle cx="10" cy="12" r="2.3" fill="#8ab060"/><circle cx="24" cy="22" r="1.8" fill="#aab19a"/><path d="M24 22 Q 32 8 30 5" fill="none" stroke="#f3d9a0" stroke-width="0.7" stroke-dasharray="1.5 1.5" opacity="0.8"/></svg>';
    }
    if (kind === 'compass'){
      return '<svg viewBox="0 0 60 36" class="lsHomeV2__preview"><line x1="10" y1="28" x2="50" y2="28" stroke="#4a6a7e" stroke-width="0.4"/><line x1="10" y1="22" x2="50" y2="22" stroke="#4a6a7e" stroke-width="0.4"/><line x1="10" y1="16" x2="50" y2="16" stroke="#4a6a7e" stroke-width="0.4"/><line x1="10" y1="10" x2="50" y2="10" stroke="#4a6a7e" stroke-width="0.4"/><circle cx="14" cy="26" r="1.5" fill="#8aa37a"/><circle cx="20" cy="12" r="1.5" fill="#8aa37a"/><circle cx="26" cy="22" r="1.5" fill="#8aa37a"/><circle cx="36" cy="16" r="1.5" fill="#8aa37a"/><circle cx="44" cy="10" r="1.5" fill="#c5a93a"/><circle cx="48" cy="24" r="1.5" fill="#8aa37a"/><line x1="14" y1="26" x2="20" y2="12" stroke="#c5a93a" stroke-width="0.4" opacity="0.6"/><line x1="20" y1="12" x2="36" y2="16" stroke="#c5a93a" stroke-width="0.4" opacity="0.6"/><line x1="36" y1="16" x2="44" y2="10" stroke="#c5a93a" stroke-width="0.4" opacity="0.6"/></svg>';
    }
    if (kind === 'lenses'){
      return '<svg viewBox="0 0 60 36" class="lsHomeV2__preview"><rect x="8" y="6" width="44" height="6" rx="1" fill="#1e3a28" stroke="#4a7a4a" stroke-width="0.5"/><rect x="8" y="14" width="30" height="6" rx="1" fill="#1e3a28" stroke="#4a7a4a" stroke-width="0.5"/><rect x="8" y="22" width="18" height="6" rx="1" fill="#2a1114" stroke="#5d3241" stroke-width="0.5" opacity="0.5"/><circle cx="52" cy="9" r="2" fill="#c05a4a"/><circle cx="52" cy="17" r="2" fill="#8aa37a"/><text x="42" y="26" fill="#7b8574" font-size="4" font-family="Georgia,serif" letter-spacing="0.1em">CULLED</text></svg>';
    }
    return '';
  }

  // ---- RENDER --------------------------------------------------------------
  function render(){
    var home = document.getElementById('pageHome');
    if (!home) return;
    var existing = document.getElementById('lsHomeV2');
    if (existing) existing.remove();

    var stash = loadStash();
    var harvests = loadHarvests();

    var el = document.createElement('div');
    el.id = 'lsHomeV2';
    el.className = 'lsHomeV2';

    // HERO
    var heroHtml = renderHero();

    // STATUS STRIP (live count, bush tease)
    var statusHtml = '<div class="lsHomeV2__status">'+
      '<div class="lsHomeV2__stat"><div class="lsHomeV2__statNum">'+stash.length+'</div><div class="lsHomeV2__statLab">in stash</div></div>'+
      '<div class="lsHomeV2__stat"><div class="lsHomeV2__statNum">'+harvests.length+'</div><div class="lsHomeV2__statLab">signatures</div></div>'+
    '</div>';

    // INSTRUMENT GRID (heroes first, then core, then bridge)
    var heroInstruments = INSTRUMENTS.filter(function(x){ return x.tier === 'hero'; });
    var coreInstruments = INSTRUMENTS.filter(function(x){ return x.tier === 'core'; });
    var bridgeInstruments = INSTRUMENTS.filter(function(x){ return x.tier === 'bridge'; });

    function tile(i){
      return '<button type="button" class="lsHomeV2__tile lsHomeV2__tile--'+i.tier+'" data-instrument="'+i.id+'">'+
        '<div class="lsHomeV2__tileIconRow">'+
          '<span class="lsHomeV2__tileIcon"><svg viewBox="0 0 96 96">'+ICONS[i.icon]+'</svg></span>'+
          (i.preview ? previewSvg(i.preview) : '')+
        '</div>'+
        '<div class="lsHomeV2__tileName">'+esc(i.name)+'</div>'+
        '<div class="lsHomeV2__tileTag">'+i.tag+'</div>'+
      '</button>';
    }

    var gridHtml = '<div class="lsHomeV2__instKicker">— INSTRUMENTS —</div>'+
      '<div class="lsHomeV2__instHeroRow">'+ heroInstruments.map(tile).join('') +'</div>'+
      '<div class="lsHomeV2__instBridgeRow">'+ bridgeInstruments.map(tile).join('') +'</div>'+
      '<div class="lsHomeV2__instCoreGrid">'+ coreInstruments.map(tile).join('') +'</div>';

    // DOCTRINE LINE
    var doctrineHtml = '<div class="lsHomeV2__doctrine">Observation before classification · Experience before expectation</div>';

    // REFERENCE DRAWER (keyboard + seedbank + evidence tiers)
    var refHtml = '<details class="lsHomeV2__ref">'+
      '<summary class="lsHomeV2__refSummary">'+
        '<span class="lsHomeV2__refKicker">— REFERENCE —</span>'+
        '<span class="lsHomeV2__refTitle">Terpene Keyboard · Evidence Tiers · Seed Bank</span>'+
      '</summary>'+
      '<div class="lsHomeV2__refBody">'+
        (window.LS_TERPENE_KEYBOARD ? buildKeyboardRef() : '')+
        buildEvidenceRef()+
        (window.LS_SEED_BANK ? buildSeedBankRef(stash) : '')+
      '</div>'+
    '</details>';

    el.innerHTML = heroHtml + statusHtml + gridHtml + doctrineHtml + refHtml;

    // Insert as FIRST child of pageHome
    home.insertBefore(el, home.firstChild);

    // Wire instrument tiles
    el.querySelectorAll('.lsHomeV2__tile').forEach(function(b){
      var id = b.getAttribute('data-instrument');
      var inst = INSTRUMENTS.find(function(x){ return x.id === id; });
      if (inst && inst.action){
        b.onclick = function(ev){ ev.preventDefault(); try { inst.action(); } catch(e){} };
      }
    });
    // Wire hero anchor clicks -> open NAVIGATE for that state
    el.querySelectorAll('.lsHomeV2__anchor').forEach(function(a){
      a.addEventListener('click', function(){
        var state = a.getAttribute('data-anchor-state');
        if (window.LS_NAVIGATE){ window.LS_NAVIGATE.open(state); }
      });
    });
  }

  function buildKeyboardRef(){
    var K = window.LS_TERPENE_KEYBOARD;
    var html = '<div class="lsHomeV2__refSection"><div class="lsHomeV2__refSectionKicker">7 KEYS &middot; 6 COLOR ARCHETYPES</div>'+
      '<div class="lsHomeV2__archGrid">'+
        Object.keys(K.ARCHETYPES).map(function(color){
          var a = K.ARCHETYPES[color];
          return '<div class="lsHomeV2__arch" style="border-left-color:'+a.hex+';"><div class="lsHomeV2__archColor" style="background:'+a.hex+';">'+color+'</div><div class="lsHomeV2__archMeta"><strong>'+esc(a.terpene)+'</strong><span>'+esc(a.direction)+'</span></div></div>';
        }).join('')+
      '</div></div>';
    return html;
  }

  function buildEvidenceRef(){
    return '<div class="lsHomeV2__refSection"><div class="lsHomeV2__refSectionKicker">EVIDENCE TIERS</div>'+
      '<div class="lsHomeV2__evGrid">'+
        '<div class="lsHomeV2__evRow"><span class="lsCompass__tier lsCompass__tier--MEASURED">MEASURED</span> Batch COA — highest confidence.</div>'+
        '<div class="lsHomeV2__evRow"><span class="lsCompass__tier lsCompass__tier--REPORTED">REPORTED</span> Published quantitative profile.</div>'+
        '<div class="lsHomeV2__evRow"><span class="lsCompass__tier lsCompass__tier--ESTIMATED">ESTIMATED</span> Ranked terpene list only.</div>'+
        '<div class="lsHomeV2__evRow"><span class="lsCompass__tier lsCompass__tier--UNKNOWN">UNKNOWN</span> Insufficient data. Never zero.</div>'+
      '</div></div>';
  }

  function buildSeedBankRef(stash){
    var SB = window.LS_SEED_BANK;
    var inStash = new Set();
    stash.forEach(function(s){ if (SB.isInInventory(s.name)) inStash.add(String(s.name||'').toUpperCase().trim()); });
    return '<div class="lsHomeV2__refSection"><div class="lsHomeV2__refSectionKicker">CHEEBS SEED BANK &middot; '+SB.count+' RECORDED &middot; '+inStash.size+' LIVE IN STASH</div>'+
      '<div class="lsHomeV2__seedGrid">'+
        SB.INVENTORY.slice(0, 20).map(function(e){
          var live = inStash.has(String(e.name||'').toUpperCase().trim());
          return '<div class="lsHomeV2__seedTag'+(live?' lsHomeV2__seedTag--live':'')+'">'+esc(e.name)+'</div>';
        }).join('')+
        (SB.INVENTORY.length > 20 ? '<div class="lsHomeV2__seedTag lsHomeV2__seedTag--more">+'+(SB.INVENTORY.length - 20)+' more</div>' : '')+
      '</div></div>';
  }

  // ---- CSS HIDE old scattered HOME cards -----------------------------------
  function installHideCSS(){
    if (document.getElementById('lsHomeV2-hidecss')) return;
    var s = document.createElement('style');
    s.id = 'lsHomeV2-hidecss';
    s.textContent = [
      // Hide the old hero + instrument buttons grid — our new hero + grid replaces them
      '#pageHome .lshero{display:none!important;}',
      '#pageHome .lsactions{display:none!important;}',
      // Hide every injected v1 HOME card
      '#pageHome #lsHomeBudCard,',
      '#pageHome #lsHomeCompassCard,',
      '#pageHome #lsHomeNavCard,',
      '#pageHome #lsHomeLensCard,',
      '#pageHome #lsHomeTKCard,',
      '#pageHome #lsHomeSeedCard,',
      '#pageHome #lsExploreCard{display:none!important;}',
      // Also hide the old "YOUR BUSH" card — we show counts in the status strip instead
      '#pageHome .bushCard{display:none!important;}',
      // And the existing section banner
      '#pageHome .ls-section-banner{display:none!important;}',
      // lsfoot and colmac-signature stay
    ].join('');
    document.head.appendChild(s);
  }

  function boot(){
    installHideCSS();
    setTimeout(render, 80);
    setTimeout(render, 600);  // re-render once stash/engine etc. have loaded
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
  else document.addEventListener('DOMContentLoaded', boot);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) setTimeout(render, 200); });

  window.LS_HOME_V2 = { render: render };
})();
