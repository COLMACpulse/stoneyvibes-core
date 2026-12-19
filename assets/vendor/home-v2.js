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

  // ---- ICONS (24x24 viewBox SVG paths) -------------------------------------
  var ICONS = {
    track:    '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6"/>',
    stash:    '<path d="M3 7h18v14H3z"/><path d="M7 7V4h10v3M3 12h18"/>',
    patterns: '<path d="M3 20V3h18"/><path d="M7 16l4-6 4 3 5-8"/><circle cx="11" cy="10" r="1.5"/><circle cx="15" cy="13" r="1.5"/>',
    journal:  '<path d="M5 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5zM5 3v18M9 7h7M9 11h7M9 15h5"/>',
    edible:   '<path d="M6 10h12l-1 10H7z"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/><path d="M10 14v3M14 14v3"/>',
    blend:    '<circle cx="9" cy="10" r="5"/><circle cx="15" cy="10" r="5"/><circle cx="12" cy="16" r="5"/>',
    navigate: '<circle cx="12" cy="12" r="9"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M12 12l4-6-6 4z"/>',
    compass:  '<circle cx="12" cy="12" r="9"/><path d="M12 7l2.5 5L12 17l-2.5-5z" fill="currentColor"/>',
    lenses:   '<path d="M3 12s3-7 9-7 9 7 9 7-3 7-9 7-9-7-9-7z"/><circle cx="12" cy="12" r="3.5"/>',
    budtender:'<path d="M12 3a9 9 0 0 0-9 9v3h5v-3a4 4 0 0 1 8 0v3h5v-3a9 9 0 0 0-9-9z"/><path d="M4 18h5v3H4zM15 18h5v3h-5z"/>',
    ask:      '<path d="M3 4h18v13H9l-6 4z"/><path d="M8 9h8M8 13h5"/>',
    about:    '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16v0"/>'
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
    var W = 640, H = 300;
    var cx = W/2, cy = H/2 + 4, r = 118;
    var order = ['CREATIVE','SOCIAL','SLEEP','BODY','CALM'];
    var colors = { CREATIVE:'#e8c547', SOCIAL:'#aacfe6', SLEEP:'#7e5cb3', BODY:'#d6a480', CALM:'#8ab060' };
    var anchors = {};
    for (var i = 0; i < 5; i++){
      var a = -Math.PI/2 + i*(2*Math.PI/5);
      anchors[order[i]] = { x: cx + Math.cos(a)*r, y: cy + Math.sin(a)*r, color: colors[order[i]] };
    }

    var svg = '<svg viewBox="0 0 '+W+' '+H+'" width="100%" class="lsHomeV2__heroSvg" preserveAspectRatio="xMidYMid meet">';
    svg += '<defs>';
    Object.keys(anchors).forEach(function(k){
      var a = anchors[k];
      svg += '<radialGradient id="h2-'+k+'" cx="'+(a.x/W*100)+'%" cy="'+(a.y/H*100)+'%" r="30%"><stop offset="0%" stop-color="'+a.color+'" stop-opacity="0.35"/><stop offset="60%" stop-color="'+a.color+'" stop-opacity="0.06"/><stop offset="100%" stop-color="'+a.color+'" stop-opacity="0"/></radialGradient>';
    });
    svg += '<filter id="h2Glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    svg += '<linearGradient id="h2Center" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f3d9a0"/><stop offset="100%" stop-color="#c5a93a"/></linearGradient>';
    svg += '</defs>';
    // Deep space
    svg += '<rect x="0" y="0" width="'+W+'" height="'+H+'" fill="#0a0c10"/>';
    // Star dust
    for (var s = 0; s < 120; s++){
      var sx = (s*137.51) % W, sy = (s*97.31) % H;
      svg += '<circle cx="'+sx.toFixed(1)+'" cy="'+sy.toFixed(1)+'" r="'+(s%13===0?'1.3':'0.5')+'" fill="#aab19a" opacity="'+(0.1+(s%5)*0.03)+'"/>';
    }
    // Altitude gradients
    Object.keys(anchors).forEach(function(k){
      svg += '<rect x="0" y="0" width="'+W+'" height="'+H+'" fill="url(#h2-'+k+')"/>';
    });
    // Pentagon
    var pent = '';
    ['CREATIVE','SOCIAL','SLEEP','BODY','CALM','CREATIVE'].forEach(function(k, idx){
      var a = anchors[k];
      pent += (idx===0?'M':'L')+a.x+' '+a.y+' ';
    });
    svg += '<path d="'+pent+'" fill="none" stroke="#2a3a3f" stroke-width="0.8" opacity="0.4"/>';
    // Center sigil + label
    svg += '<circle cx="'+cx+'" cy="'+cy+'" r="20" fill="none" stroke="url(#h2Center)" stroke-width="1.2" opacity="0.75"/>';
    svg += '<circle cx="'+cx+'" cy="'+cy+'" r="12" fill="url(#h2Center)" filter="url(#h2Glow)" opacity="0.92"/>';
    svg += '<text x="'+cx+'" y="'+(cy+5)+'" fill="#0f1419" font-size="10" text-anchor="middle" font-family="Georgia,serif" letter-spacing="0.18em" font-weight="700">LS</text>';
    // Anchor stars
    Object.keys(anchors).forEach(function(k){
      var a = anchors[k];
      svg += '<g class="lsHomeV2__anchor" data-anchor-state="'+k+'" style="cursor:pointer;">';
      svg += '<circle cx="'+a.x+'" cy="'+a.y+'" r="10" fill="'+a.color+'" filter="url(#h2Glow)" opacity="0.88"/>';
      var ly = a.y + (a.y < cy ? -20 : 28);
      svg += '<text x="'+a.x+'" y="'+ly+'" fill="'+a.color+'" font-size="11" text-anchor="middle" font-family="Georgia,serif" letter-spacing="0.28em" opacity="0.95">'+k+'</text>';
      svg += '</g>';
    });
    svg += '</svg>';

    return '<div class="lsHomeV2__heroWrap">'+
      '<div class="lsHomeV2__heroCopy">'+
        '<div class="lsHomeV2__heroKicker">— LIFTED STATES —</div>'+
        '<h1 class="lsHomeV2__heroTitle">Personal cannabis observation system</h1>'+
        '<p class="lsHomeV2__heroSub">Observe. Classify by chemistry, not by label. Navigate the five states by what\'s on your shelf.</p>'+
        '<div class="lsHomeV2__heroHint">Tap a state to open NAVIGATE for it &rarr;</div>'+
      '</div>'+
      '<div class="lsHomeV2__heroField">'+ svg +'</div>'+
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
      '<div class="lsHomeV2__stat"><div class="lsHomeV2__statNum">'+(window.LS_STRAIN_CATALOG||[]).length+'</div><div class="lsHomeV2__statLab">cultivars</div></div>'+
      '<div class="lsHomeV2__stat"><div class="lsHomeV2__statNum">'+(window.LS_SEED_BANK?window.LS_SEED_BANK.count:0)+'</div><div class="lsHomeV2__statLab">seed-bank</div></div>'+
    '</div>';

    // INSTRUMENT GRID (heroes first, then core, then bridge)
    var heroInstruments = INSTRUMENTS.filter(function(x){ return x.tier === 'hero'; });
    var coreInstruments = INSTRUMENTS.filter(function(x){ return x.tier === 'core'; });
    var bridgeInstruments = INSTRUMENTS.filter(function(x){ return x.tier === 'bridge'; });

    function tile(i){
      return '<button type="button" class="lsHomeV2__tile lsHomeV2__tile--'+i.tier+'" data-instrument="'+i.id+'">'+
        '<div class="lsHomeV2__tileIconRow">'+
          '<span class="lsHomeV2__tileIcon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+ICONS[i.icon]+'</svg></span>'+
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
