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

  // ================================================================
  // ICON SPEC v2 — SITE-WIDE CREAM-GOLD HATCHED LINE-ART
  // Reference: the sidebar nav icons (nav-home / nav-stash / nav-ask / nav-more).
  // Clean hand-drawn feel, cream-gold color, single recognizable object,
  // parallel-line hatched shading for depth. NOTHING EXTRA — no corner dots,
  // no concentric rings, no ticks, no jewels, no specular highlights.
  // Where a cream-gold PNG asset exists, use it via <image>. Where not,
  // draw minimal SVG matching that same aesthetic.
  // Color: #e8d5a8 (cream-gold) for ALL icons. One palette, one voice.
  // ================================================================
  var ICONS = {
    // Microphone — reuse existing hand-drawn cream-gold asset
    track:    '<image href="assets/track_icon-alpha02.png" x="4" y="4" width="88" height="88"/>',
    // Apothecary jar — reuse sidebar asset
    stash:    '<image href="assets/nav-stash-alpha01.webp" x="12" y="4" width="72" height="88" preserveAspectRatio="xMidYMid meet"/>',
    // Book (open) — reuse learn icon
    journal:  '<image href="assets/learn_icon-alpha02.png" x="4" y="12" width="88" height="72"/>',
    // Three-circle venn — reuse blend icon
    blend:    '<image href="assets/blend_icon-alpha02.png" x="4" y="8" width="88" height="80"/>',
    // Speech bubbles — reuse ask icon
    ask:      '<image href="assets/nav-ask-alpha01.webp" x="4" y="14" width="88" height="68"/>',
    // Dial with needle — reuse tune icon
    compass:  '<image href="assets/tune_icon-alpha02.png" x="4" y="14" width="88" height="68"/>',

    // ===== NEW SVG ICONS (cream-gold, hatched, single-object, nothing extra) =====

    // NAVIGATE — compass rose star. VERTICAL-point has HORIZONTAL hatching; HORIZONTAL-point has VERTICAL hatching.
    navigate:
      '<defs><filter id="h2f-navigate-paint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" result="d"/><feGaussianBlur in="d" stdDeviation="0.32"/></filter><clipPath id="h2cp-nvv"><path d="M48 10 L54 48 L48 86 L42 48 Z"/></clipPath><clipPath id="h2cp-nvh"><path d="M10 48 L48 54 L86 48 L48 42 Z"/></clipPath><linearGradient id="h2g-nvv" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#d49bbf" stop-opacity="0.4"/><stop offset="100%" stop-color="#8a4e75" stop-opacity="0.45"/></linearGradient><linearGradient id="h2g-nvh" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f0d989" stop-opacity="0.4"/><stop offset="100%" stop-color="#a07d2c" stop-opacity="0.45"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#h2f-navigate-paint)"><path d="M10 48 L48 54 L86 48 L48 42 Z" fill="url(#h2g-nvh)"/><g clip-path="url(#h2cp-nvh)"><line x1="9.9" y1="38" x2="9.9" y2="58" stroke="#d9b75d" stroke-width="0.78" opacity="0.55"/><line x1="12.7" y1="38" x2="12.7" y2="58" stroke="#d9b75d" stroke-width="0.96" opacity="0.57"/><line x1="15.2" y1="38" x2="15.2" y2="58" stroke="#d9b75d" stroke-width="0.67" opacity="0.58"/><line x1="17.9" y1="38" x2="17.9" y2="58" stroke="#d9b75d" stroke-width="0.85" opacity="0.60"/><line x1="20.4" y1="38" x2="20.4" y2="58" stroke="#d9b75d" stroke-width="1.26" opacity="0.61"/><line x1="23.5" y1="38" x2="23.5" y2="58" stroke="#d9b75d" stroke-width="0.74" opacity="0.63"/><line x1="26.5" y1="38" x2="26.5" y2="58" stroke="#d9b75d" stroke-width="1.15" opacity="0.65"/><line x1="28.9" y1="38" x2="28.9" y2="58" stroke="#d9b75d" stroke-width="0.62" opacity="0.66"/><line x1="32.3" y1="38" x2="32.3" y2="58" stroke="#d9b75d" stroke-width="1.04" opacity="0.68"/><line x1="35.3" y1="38" x2="35.3" y2="58" stroke="#d9b75d" stroke-width="1.21" opacity="0.70"/><line x1="38.0" y1="38" x2="38.0" y2="58" stroke="#d9b75d" stroke-width="0.93" opacity="0.72"/><line x1="40.9" y1="38" x2="40.9" y2="58" stroke="#d9b75d" stroke-width="1.10" opacity="0.73"/><line x1="43.5" y1="38" x2="43.5" y2="58" stroke="#d9b75d" stroke-width="0.82" opacity="0.75"/><line x1="46.3" y1="38" x2="46.3" y2="58" stroke="#d9b75d" stroke-width="0.99" opacity="0.76"/><line x1="48.9" y1="38" x2="48.9" y2="58" stroke="#d9b75d" stroke-width="0.71" opacity="0.78"/><line x1="51.6" y1="38" x2="51.6" y2="58" stroke="#d9b75d" stroke-width="0.88" opacity="0.80"/><line x1="54.1" y1="38" x2="54.1" y2="58" stroke="#d9b75d" stroke-width="0.60" opacity="0.81"/><line x1="57.2" y1="38" x2="57.2" y2="58" stroke="#d9b75d" stroke-width="0.77" opacity="0.83"/><line x1="60.2" y1="38" x2="60.2" y2="58" stroke="#d9b75d" stroke-width="1.19" opacity="0.85"/><line x1="62.7" y1="38" x2="62.7" y2="58" stroke="#d9b75d" stroke-width="0.66" opacity="0.86"/><line x1="65.6" y1="38" x2="65.6" y2="58" stroke="#d9b75d" stroke-width="1.08" opacity="0.88"/><line x1="68.0" y1="38" x2="68.0" y2="58" stroke="#d9b75d" stroke-width="1.25" opacity="0.90"/><line x1="71.3" y1="38" x2="71.3" y2="58" stroke="#d9b75d" stroke-width="0.97" opacity="0.91"/><line x1="74.3" y1="38" x2="74.3" y2="58" stroke="#d9b75d" stroke-width="1.14" opacity="0.93"/><line x1="76.9" y1="38" x2="76.9" y2="58" stroke="#d9b75d" stroke-width="0.86" opacity="0.95"/><line x1="79.7" y1="38" x2="79.7" y2="58" stroke="#d9b75d" stroke-width="1.03" opacity="0.96"/><line x1="82.3" y1="38" x2="82.3" y2="58" stroke="#d9b75d" stroke-width="0.75" opacity="0.98"/><line x1="85.1" y1="38" x2="85.1" y2="58" stroke="#d9b75d" stroke-width="0.92" opacity="0.99"/></g><path d="M10 48 L48 54 L86 48 L48 42 Z" stroke="#d9b75d" stroke-width="1.9"/><path d="M48 10 L54 48 L48 86 L42 48 Z" fill="url(#h2g-nvv)"/><g clip-path="url(#h2cp-nvv)"><line x1="38" y1="9.9" x2="58" y2="9.9" stroke="#b876a0" stroke-width="0.78" opacity="0.55"/><line x1="38" y1="12.7" x2="58" y2="12.7" stroke="#b876a0" stroke-width="0.96" opacity="0.57"/><line x1="38" y1="15.2" x2="58" y2="15.2" stroke="#b876a0" stroke-width="0.67" opacity="0.58"/><line x1="38" y1="17.9" x2="58" y2="17.9" stroke="#b876a0" stroke-width="0.85" opacity="0.60"/><line x1="38" y1="20.4" x2="58" y2="20.4" stroke="#b876a0" stroke-width="1.26" opacity="0.61"/><line x1="38" y1="23.5" x2="58" y2="23.5" stroke="#b876a0" stroke-width="0.74" opacity="0.63"/><line x1="38" y1="26.5" x2="58" y2="26.5" stroke="#b876a0" stroke-width="1.15" opacity="0.65"/><line x1="38" y1="28.9" x2="58" y2="28.9" stroke="#b876a0" stroke-width="0.62" opacity="0.66"/><line x1="38" y1="32.3" x2="58" y2="32.3" stroke="#b876a0" stroke-width="1.04" opacity="0.68"/><line x1="38" y1="35.3" x2="58" y2="35.3" stroke="#b876a0" stroke-width="1.21" opacity="0.70"/><line x1="38" y1="38.0" x2="58" y2="38.0" stroke="#b876a0" stroke-width="0.93" opacity="0.72"/><line x1="38" y1="40.9" x2="58" y2="40.9" stroke="#b876a0" stroke-width="1.10" opacity="0.73"/><line x1="38" y1="43.5" x2="58" y2="43.5" stroke="#b876a0" stroke-width="0.82" opacity="0.75"/><line x1="38" y1="46.3" x2="58" y2="46.3" stroke="#b876a0" stroke-width="0.99" opacity="0.76"/><line x1="38" y1="48.9" x2="58" y2="48.9" stroke="#b876a0" stroke-width="0.71" opacity="0.78"/><line x1="38" y1="51.6" x2="58" y2="51.6" stroke="#b876a0" stroke-width="0.88" opacity="0.80"/><line x1="38" y1="54.1" x2="58" y2="54.1" stroke="#b876a0" stroke-width="0.60" opacity="0.81"/><line x1="38" y1="57.2" x2="58" y2="57.2" stroke="#b876a0" stroke-width="0.77" opacity="0.83"/><line x1="38" y1="60.2" x2="58" y2="60.2" stroke="#b876a0" stroke-width="1.19" opacity="0.85"/><line x1="38" y1="62.7" x2="58" y2="62.7" stroke="#b876a0" stroke-width="0.66" opacity="0.86"/><line x1="38" y1="65.6" x2="58" y2="65.6" stroke="#b876a0" stroke-width="1.08" opacity="0.88"/><line x1="38" y1="68.0" x2="58" y2="68.0" stroke="#b876a0" stroke-width="1.25" opacity="0.90"/><line x1="38" y1="71.3" x2="58" y2="71.3" stroke="#b876a0" stroke-width="0.97" opacity="0.91"/><line x1="38" y1="74.3" x2="58" y2="74.3" stroke="#b876a0" stroke-width="1.14" opacity="0.93"/><line x1="38" y1="76.9" x2="58" y2="76.9" stroke="#b876a0" stroke-width="0.86" opacity="0.95"/><line x1="38" y1="79.7" x2="58" y2="79.7" stroke="#b876a0" stroke-width="1.03" opacity="0.96"/><line x1="38" y1="82.3" x2="58" y2="82.3" stroke="#b876a0" stroke-width="0.75" opacity="0.98"/><line x1="38" y1="85.1" x2="58" y2="85.1" stroke="#b876a0" stroke-width="0.92" opacity="0.99"/></g><path d="M48 10 L54 48 L48 86 L42 48 Z" stroke="#b876a0" stroke-width="1.9"/><circle cx="48" cy="48" r="2.5" fill="#7a8349" stroke="none"/></g>',

    lenses:
      '<defs><filter id="h2f-lenses-paint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="10" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" result="d"/><feGaussianBlur in="d" stdDeviation="0.32"/></filter><clipPath id="h2cp-ln"><circle cx="38" cy="38" r="23"/></clipPath><linearGradient id="h2g-ln" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f0d989" stop-opacity="0.4"/><stop offset="100%" stop-color="#a07d2c" stop-opacity="0.45"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#h2f-lenses-paint)"><circle cx="38" cy="38" r="23" fill="url(#h2g-ln)"/><g clip-path="url(#h2cp-ln)"><line x1="10.0" y1="-46.1" x2="66.0" y2="9.9" stroke="#d9b75d" stroke-width="0.78" opacity="0.45"/><line x1="10.0" y1="-42.1" x2="66.0" y2="13.9" stroke="#d9b75d" stroke-width="0.96" opacity="0.47"/><line x1="10.0" y1="-38.5" x2="66.0" y2="17.5" stroke="#d9b75d" stroke-width="0.67" opacity="0.49"/><line x1="10.0" y1="-34.6" x2="66.0" y2="21.4" stroke="#d9b75d" stroke-width="0.85" opacity="0.51"/><line x1="10.0" y1="-31.0" x2="66.0" y2="25.0" stroke="#d9b75d" stroke-width="1.26" opacity="0.53"/><line x1="10.0" y1="-26.7" x2="66.0" y2="29.3" stroke="#d9b75d" stroke-width="0.74" opacity="0.55"/><line x1="10.0" y1="-22.5" x2="66.0" y2="33.5" stroke="#d9b75d" stroke-width="1.15" opacity="0.56"/><line x1="10.0" y1="-19.0" x2="66.0" y2="37.0" stroke="#d9b75d" stroke-width="0.62" opacity="0.58"/><line x1="10.0" y1="-14.4" x2="66.0" y2="41.6" stroke="#d9b75d" stroke-width="1.04" opacity="0.60"/><line x1="10.0" y1="-10.2" x2="66.0" y2="45.8" stroke="#d9b75d" stroke-width="1.21" opacity="0.62"/><line x1="10.0" y1="-6.4" x2="66.0" y2="49.6" stroke="#d9b75d" stroke-width="0.93" opacity="0.64"/><line x1="10.0" y1="-2.3" x2="66.0" y2="53.7" stroke="#d9b75d" stroke-width="1.10" opacity="0.66"/><line x1="10.0" y1="1.4" x2="66.0" y2="57.4" stroke="#d9b75d" stroke-width="0.82" opacity="0.68"/><line x1="10.0" y1="5.4" x2="66.0" y2="61.4" stroke="#d9b75d" stroke-width="0.99" opacity="0.70"/><line x1="10.0" y1="9.1" x2="66.0" y2="65.1" stroke="#d9b75d" stroke-width="0.71" opacity="0.72"/><line x1="10.0" y1="13.0" x2="66.0" y2="69.0" stroke="#d9b75d" stroke-width="0.88" opacity="0.74"/><line x1="10.0" y1="16.6" x2="66.0" y2="72.6" stroke="#d9b75d" stroke-width="0.60" opacity="0.76"/><line x1="10.0" y1="20.9" x2="66.0" y2="76.9" stroke="#d9b75d" stroke-width="0.77" opacity="0.78"/><line x1="10.0" y1="25.1" x2="66.0" y2="81.1" stroke="#d9b75d" stroke-width="1.19" opacity="0.80"/><line x1="10.0" y1="28.7" x2="66.0" y2="84.7" stroke="#d9b75d" stroke-width="0.66" opacity="0.82"/><line x1="10.0" y1="32.8" x2="66.0" y2="88.8" stroke="#d9b75d" stroke-width="1.08" opacity="0.84"/><line x1="10.0" y1="36.3" x2="66.0" y2="92.3" stroke="#d9b75d" stroke-width="1.25" opacity="0.86"/><line x1="10.0" y1="40.9" x2="66.0" y2="96.9" stroke="#d9b75d" stroke-width="0.97" opacity="0.88"/><line x1="10.0" y1="45.0" x2="66.0" y2="101.0" stroke="#d9b75d" stroke-width="1.14" opacity="0.90"/><line x1="10.0" y1="48.7" x2="66.0" y2="104.7" stroke="#d9b75d" stroke-width="0.86" opacity="0.92"/><line x1="10.0" y1="52.8" x2="66.0" y2="108.8" stroke="#d9b75d" stroke-width="1.03" opacity="0.93"/><line x1="10.0" y1="56.5" x2="66.0" y2="112.5" stroke="#d9b75d" stroke-width="0.75" opacity="0.95"/><line x1="10.0" y1="60.4" x2="66.0" y2="116.4" stroke="#d9b75d" stroke-width="0.92" opacity="0.97"/><line x1="10.0" y1="64.0" x2="66.0" y2="120.0" stroke="#d9b75d" stroke-width="0.64" opacity="0.99"/></g><circle cx="38" cy="38" r="23" stroke="#d9b75d" stroke-width="2"/><ellipse cx="30" cy="30" rx="6" ry="3" fill="#d49bbf" opacity="0.7" stroke="none"/><line x1="55" y1="55" x2="82" y2="82" stroke="#d9b75d" stroke-width="5.5" stroke-linecap="round"/><circle cx="82" cy="82" r="3" fill="#b876a0" stroke="none"/></g>',

    patterns:
      '<defs><filter id="h2f-patterns-paint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="17" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" result="d"/><feGaussianBlur in="d" stdDeviation="0.32"/></filter><clipPath id="h2cp-pt"><path d="M48 12 L82 38 L70 80 L26 80 L14 38 Z"/></clipPath><linearGradient id="h2g-pt" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f0d989" stop-opacity="0.4"/><stop offset="100%" stop-color="#a07d2c" stop-opacity="0.45"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#h2f-patterns-paint)"><path d="M48 12 L82 38 L70 80 L26 80 L14 38 Z" fill="url(#h2g-pt)"/><g clip-path="url(#h2cp-pt)"><line x1="10.0" y1="7.9" x2="86.0" y2="-68.1" stroke="#d9b75d" stroke-width="0.78" opacity="0.45"/><line x1="10.0" y1="11.9" x2="86.0" y2="-64.1" stroke="#d9b75d" stroke-width="0.96" opacity="0.46"/><line x1="10.0" y1="15.5" x2="86.0" y2="-60.5" stroke="#d9b75d" stroke-width="0.67" opacity="0.48"/><line x1="10.0" y1="19.4" x2="86.0" y2="-56.6" stroke="#d9b75d" stroke-width="0.85" opacity="0.49"/><line x1="10.0" y1="23.0" x2="86.0" y2="-53.0" stroke="#d9b75d" stroke-width="1.26" opacity="0.51"/><line x1="10.0" y1="27.3" x2="86.0" y2="-48.7" stroke="#d9b75d" stroke-width="0.74" opacity="0.52"/><line x1="10.0" y1="31.5" x2="86.0" y2="-44.5" stroke="#d9b75d" stroke-width="1.15" opacity="0.53"/><line x1="10.0" y1="35.0" x2="86.0" y2="-41.0" stroke="#d9b75d" stroke-width="0.62" opacity="0.55"/><line x1="10.0" y1="39.6" x2="86.0" y2="-36.4" stroke="#d9b75d" stroke-width="1.04" opacity="0.56"/><line x1="10.0" y1="43.8" x2="86.0" y2="-32.2" stroke="#d9b75d" stroke-width="1.21" opacity="0.58"/><line x1="10.0" y1="47.6" x2="86.0" y2="-28.4" stroke="#d9b75d" stroke-width="0.93" opacity="0.59"/><line x1="10.0" y1="51.7" x2="86.0" y2="-24.3" stroke="#d9b75d" stroke-width="1.10" opacity="0.61"/><line x1="10.0" y1="55.4" x2="86.0" y2="-20.6" stroke="#d9b75d" stroke-width="0.82" opacity="0.62"/><line x1="10.0" y1="59.4" x2="86.0" y2="-16.6" stroke="#d9b75d" stroke-width="0.99" opacity="0.64"/><line x1="10.0" y1="63.1" x2="86.0" y2="-12.9" stroke="#d9b75d" stroke-width="0.71" opacity="0.65"/><line x1="10.0" y1="67.0" x2="86.0" y2="-9.0" stroke="#d9b75d" stroke-width="0.88" opacity="0.66"/><line x1="10.0" y1="70.6" x2="86.0" y2="-5.4" stroke="#d9b75d" stroke-width="0.60" opacity="0.68"/><line x1="10.0" y1="74.9" x2="86.0" y2="-1.1" stroke="#d9b75d" stroke-width="0.77" opacity="0.69"/><line x1="10.0" y1="79.1" x2="86.0" y2="3.1" stroke="#d9b75d" stroke-width="1.19" opacity="0.71"/><line x1="10.0" y1="82.7" x2="86.0" y2="6.7" stroke="#d9b75d" stroke-width="0.66" opacity="0.72"/><line x1="10.0" y1="86.8" x2="86.0" y2="10.8" stroke="#d9b75d" stroke-width="1.08" opacity="0.73"/><line x1="10.0" y1="90.3" x2="86.0" y2="14.3" stroke="#d9b75d" stroke-width="1.25" opacity="0.75"/><line x1="10.0" y1="94.9" x2="86.0" y2="18.9" stroke="#d9b75d" stroke-width="0.97" opacity="0.76"/><line x1="10.0" y1="99.0" x2="86.0" y2="23.0" stroke="#d9b75d" stroke-width="1.14" opacity="0.78"/><line x1="10.0" y1="102.7" x2="86.0" y2="26.7" stroke="#d9b75d" stroke-width="0.86" opacity="0.79"/><line x1="10.0" y1="106.8" x2="86.0" y2="30.8" stroke="#d9b75d" stroke-width="1.03" opacity="0.81"/><line x1="10.0" y1="110.5" x2="86.0" y2="34.5" stroke="#d9b75d" stroke-width="0.75" opacity="0.82"/><line x1="10.0" y1="114.4" x2="86.0" y2="38.4" stroke="#d9b75d" stroke-width="0.92" opacity="0.83"/><line x1="10.0" y1="118.0" x2="86.0" y2="42.0" stroke="#d9b75d" stroke-width="0.64" opacity="0.85"/><line x1="10.0" y1="122.4" x2="86.0" y2="46.4" stroke="#d9b75d" stroke-width="0.81" opacity="0.86"/><line x1="10.0" y1="126.6" x2="86.0" y2="50.6" stroke="#d9b75d" stroke-width="1.23" opacity="0.88"/><line x1="10.0" y1="130.2" x2="86.0" y2="54.2" stroke="#d9b75d" stroke-width="0.70" opacity="0.89"/><line x1="10.0" y1="134.4" x2="86.0" y2="58.4" stroke="#d9b75d" stroke-width="1.12" opacity="0.91"/><line x1="10.0" y1="137.9" x2="86.0" y2="61.9" stroke="#d9b75d" stroke-width="1.29" opacity="0.92"/><line x1="10.0" y1="142.4" x2="86.0" y2="66.4" stroke="#d9b75d" stroke-width="1.00" opacity="0.94"/><line x1="10.0" y1="146.6" x2="86.0" y2="70.6" stroke="#d9b75d" stroke-width="1.18" opacity="0.95"/><line x1="10.0" y1="150.4" x2="86.0" y2="74.4" stroke="#d9b75d" stroke-width="0.89" opacity="0.97"/><line x1="10.0" y1="154.0" x2="86.0" y2="78.0" stroke="#d9b75d" stroke-width="0.61" opacity="0.98"/><line x1="10.0" y1="158.3" x2="86.0" y2="82.3" stroke="#d9b75d" stroke-width="0.78" opacity="0.99"/></g><path d="M48 12 L82 38 L70 80 L26 80 L14 38 Z" stroke="#d9b75d" stroke-width="1.9"/><path d="M48 26 L68 40 L62 68 L34 68 L28 40 Z" stroke="#b876a0" stroke-width="1.2" fill="#b876a0" fill-opacity="0.12"/><circle cx="48" cy="12" r="3.2" fill="#d9b75d" stroke="none"/><circle cx="82" cy="38" r="3.2" fill="#b876a0" stroke="none"/><circle cx="70" cy="80" r="3.2" fill="#7a8349" stroke="none"/><circle cx="26" cy="80" r="3.2" fill="#b876a0" stroke="none"/><circle cx="14" cy="38" r="3.2" fill="#7a8349" stroke="none"/></g>',

    edible:
      '<defs><filter id="h2f-edible-paint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="24" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" result="d"/><feGaussianBlur in="d" stdDeviation="0.32"/></filter><clipPath id="h2cp-ed"><path d="M28 28 L68 28 L72 40 Q76 54 70 66 L68 78 Q66 86 58 86 L38 86 Q30 86 28 78 L26 66 Q20 54 24 40 Z"/></clipPath><linearGradient id="h2g-ed" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f0d989" stop-opacity="0.4"/><stop offset="100%" stop-color="#a07d2c" stop-opacity="0.45"/></linearGradient><linearGradient id="h2g-cap" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#d49bbf"/><stop offset="100%" stop-color="#8a4e75"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#h2f-edible-paint)"><rect x="36" y="12" width="24" height="10" rx="1.5" fill="url(#h2g-cap)"/><rect x="36" y="12" width="24" height="10" rx="1.5" stroke="#b876a0" stroke-width="1.7"/><rect x="42" y="22" width="12" height="6" stroke="#b876a0" stroke-width="1.6"/><path d="M28 28 L68 28 L72 40 Q76 54 70 66 L68 78 Q66 86 58 86 L38 86 Q30 86 28 78 L26 66 Q20 54 24 40 Z" fill="url(#h2g-ed)"/><g clip-path="url(#h2cp-ed)"><line x1="21.9" y1="24" x2="21.9" y2="90" stroke="#d9b75d" stroke-width="0.78" opacity="0.55"/><line x1="24.7" y1="24" x2="24.7" y2="90" stroke="#d9b75d" stroke-width="0.96" opacity="0.57"/><line x1="27.2" y1="24" x2="27.2" y2="90" stroke="#d9b75d" stroke-width="0.67" opacity="0.60"/><line x1="29.9" y1="24" x2="29.9" y2="90" stroke="#d9b75d" stroke-width="0.85" opacity="0.62"/><line x1="32.4" y1="24" x2="32.4" y2="90" stroke="#d9b75d" stroke-width="1.26" opacity="0.64"/><line x1="35.5" y1="24" x2="35.5" y2="90" stroke="#d9b75d" stroke-width="0.74" opacity="0.67"/><line x1="38.5" y1="24" x2="38.5" y2="90" stroke="#d9b75d" stroke-width="1.15" opacity="0.69"/><line x1="40.9" y1="24" x2="40.9" y2="90" stroke="#d9b75d" stroke-width="0.62" opacity="0.72"/><line x1="44.3" y1="24" x2="44.3" y2="90" stroke="#d9b75d" stroke-width="1.04" opacity="0.74"/><line x1="47.3" y1="24" x2="47.3" y2="90" stroke="#d9b75d" stroke-width="1.21" opacity="0.77"/><line x1="50.0" y1="24" x2="50.0" y2="90" stroke="#d9b75d" stroke-width="0.93" opacity="0.79"/><line x1="52.9" y1="24" x2="52.9" y2="90" stroke="#d9b75d" stroke-width="1.10" opacity="0.82"/><line x1="55.5" y1="24" x2="55.5" y2="90" stroke="#d9b75d" stroke-width="0.82" opacity="0.84"/><line x1="58.3" y1="24" x2="58.3" y2="90" stroke="#d9b75d" stroke-width="0.99" opacity="0.86"/><line x1="60.9" y1="24" x2="60.9" y2="90" stroke="#d9b75d" stroke-width="0.71" opacity="0.89"/><line x1="63.6" y1="24" x2="63.6" y2="90" stroke="#d9b75d" stroke-width="0.88" opacity="0.91"/><line x1="66.1" y1="24" x2="66.1" y2="90" stroke="#d9b75d" stroke-width="0.60" opacity="0.93"/><line x1="69.2" y1="24" x2="69.2" y2="90" stroke="#d9b75d" stroke-width="0.77" opacity="0.96"/><line x1="72.2" y1="24" x2="72.2" y2="90" stroke="#d9b75d" stroke-width="1.19" opacity="0.98"/></g><path d="M28 28 L68 28 L72 40 Q76 54 70 66 L68 78 Q66 86 58 86 L38 86 Q30 86 28 78 L26 66 Q20 54 24 40 Z" stroke="#d9b75d" stroke-width="1.9"/><circle cx="48" cy="56" r="4" fill="#7a8349" opacity="0.7"/></g>',

    budtender:
      '<defs><filter id="h2f-budtender-paint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="31" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.3" result="d"/><feGaussianBlur in="d" stdDeviation="0.32"/></filter><clipPath id="h2cp-bd"><rect x="10" y="34" width="76" height="40" rx="2"/></clipPath><linearGradient id="h2g-bd" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f0d989" stop-opacity="0.4"/><stop offset="100%" stop-color="#a07d2c" stop-opacity="0.45"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#h2f-budtender-paint)"><rect x="10" y="22" width="76" height="52" rx="5" fill="url(#h2g-bd)"/><rect x="10" y="22" width="76" height="52" rx="5" stroke="#d9b75d" stroke-width="1.9"/><rect x="10" y="22" width="76" height="12" rx="5" fill="#7a8349" stroke="none"/><rect x="10" y="22" width="76" height="12" rx="5" stroke="#565e32" stroke-width="1.9"/><g clip-path="url(#h2cp-bd)"><line x1="6" y1="33.9" x2="90" y2="33.9" stroke="#d9b75d" stroke-width="0.78" opacity="0.55"/><line x1="6" y1="36.7" x2="90" y2="36.7" stroke="#d9b75d" stroke-width="0.96" opacity="0.58"/><line x1="6" y1="39.2" x2="90" y2="39.2" stroke="#d9b75d" stroke-width="0.67" opacity="0.61"/><line x1="6" y1="41.9" x2="90" y2="41.9" stroke="#d9b75d" stroke-width="0.85" opacity="0.64"/><line x1="6" y1="44.4" x2="90" y2="44.4" stroke="#d9b75d" stroke-width="1.26" opacity="0.67"/><line x1="6" y1="47.5" x2="90" y2="47.5" stroke="#d9b75d" stroke-width="0.74" opacity="0.70"/><line x1="6" y1="50.5" x2="90" y2="50.5" stroke="#d9b75d" stroke-width="1.15" opacity="0.73"/><line x1="6" y1="52.9" x2="90" y2="52.9" stroke="#d9b75d" stroke-width="0.62" opacity="0.77"/><line x1="6" y1="56.3" x2="90" y2="56.3" stroke="#d9b75d" stroke-width="1.04" opacity="0.80"/><line x1="6" y1="59.3" x2="90" y2="59.3" stroke="#d9b75d" stroke-width="1.21" opacity="0.83"/><line x1="6" y1="62.0" x2="90" y2="62.0" stroke="#d9b75d" stroke-width="0.93" opacity="0.86"/><line x1="6" y1="64.9" x2="90" y2="64.9" stroke="#d9b75d" stroke-width="1.10" opacity="0.90"/><line x1="6" y1="67.5" x2="90" y2="67.5" stroke="#d9b75d" stroke-width="0.82" opacity="0.93"/><line x1="6" y1="70.3" x2="90" y2="70.3" stroke="#d9b75d" stroke-width="0.99" opacity="0.96"/><line x1="6" y1="72.9" x2="90" y2="72.9" stroke="#d9b75d" stroke-width="0.71" opacity="0.99"/></g><rect x="58" y="42" width="22" height="22" fill="#1a1a14" stroke="#d9b75d" stroke-width="1.6"/><rect x="60" y="44" width="5" height="5" fill="#b876a0" stroke="none"/><rect x="73" y="44" width="5" height="5" fill="#d9b75d" stroke="none"/><rect x="60" y="57" width="5" height="5" fill="#9aa05c" stroke="none"/><rect x="67" y="46" width="3" height="3" fill="#d9b75d" stroke="none"/><rect x="70" y="52" width="3" height="3" fill="#b876a0" stroke="none"/><rect x="67" y="55" width="3" height="3" fill="#d9b75d" stroke="none"/><rect x="73" y="54" width="3" height="3" fill="#9aa05c" stroke="none"/><rect x="70" y="58" width="3" height="3" fill="#b876a0" stroke="none"/></g>',

    about:
      '<g fill="none" stroke="#e8d5a8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+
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
  // Archetype → state pull direction (from Terpene Keyboard doctrine)
  // Each archetype has a primary + secondary state it leans toward
  var ARCH_TO_STATE = {
    PURPLE: { primary:'CALM',     secondary:'SLEEP'    }, // linalool
    YELLOW: { primary:'SOCIAL',   secondary:'CREATIVE' }, // limonene
    RED:    { primary:'BODY',     secondary:'CALM'     }, // caryophyllene
    BLUE:   { primary:'SLEEP',    secondary:'BODY'     }, // myrcene
    GREEN:  { primary:'CREATIVE', secondary:'SOCIAL'   }, // pinene
    ORANGE: { primary:'CREATIVE', secondary:'SOCIAL'   }  // terpinolene
  };

  function classifyStash(stash){
    // For each stash item, resolve archetype via catalog + keyboard
    // Return: { items: [{id, name, state, color}], distribution: { STATE: count } }
    var catalog = window.LS_STRAIN_CATALOG || [];
    var tk = window.LS_TERPENE_KEYBOARD;
    var distribution = { CREATIVE:0, SOCIAL:0, CALM:0, BODY:0, SLEEP:0 };
    var items = [];
    (stash || []).forEach(function(s){
      var catEntry = null;
      // Match stash item to catalog (by cultivarId, catalogId, or name)
      if (s.cultivarId || s.catalogId) {
        var id = s.cultivarId || s.catalogId;
        catEntry = catalog.find(function(c){ return c.id === id; });
      }
      if (!catEntry && s.name) {
        var nm = String(s.name).toLowerCase().trim();
        catEntry = catalog.find(function(c){ return String(c.name||'').toLowerCase().trim() === nm; });
      }
      if (!catEntry) {
        // Unknown specimen — place on center-ish
        items.push({ id:s.id, name:s.name, state:null, color:'#c5c2ae', arch:null });
        return;
      }
      var arch = tk && tk.archetypeFor ? tk.archetypeFor(catEntry) : null;
      if (!arch) {
        items.push({ id:s.id, name:s.name||catEntry.name, state:null, color:'#c5c2ae', arch:null });
        return;
      }
      var pull = ARCH_TO_STATE[arch.color] || null;
      var state = pull ? pull.primary : null;
      if (state && distribution.hasOwnProperty(state)) distribution[state]++;
      items.push({ id:s.id, name:s.name||catEntry.name, state:state, color:arch.hex, arch:arch.color, pull:pull });
    });
    return { items: items, distribution: distribution };
  }

  function renderHero(){
    // STATE SPACE INSTRUMENT — housing + scale + user's actual stash plotted
    var W = 900, H = 560;
    var anchors = {
      CREATIVE: { x: 450, y: 90,  core:'#ffd76b', ring:'#e8a547' },
      SOCIAL:   { x: 790, y: 258, core:'#d8e8f8', ring:'#aacfe6' },
      SLEEP:    { x: 660, y: 472, core:'#c2a0e8', ring:'#7e5cb3' },
      BODY:     { x: 240, y: 472, core:'#f5c598', ring:'#d6a480' },
      CALM:     { x: 110, y: 258, core:'#bdd28a', ring:'#8ab060' }
    };
    var cx = 450, cy = 290;

    // Classify user's actual stash
    var stash = loadStash();
    var cls = classifyStash(stash);
    var totalKnown = 0;
    Object.keys(cls.distribution).forEach(function(k){ totalKnown += cls.distribution[k]; });

    // Scale anchor brightness by user's lean toward that state (relative)
    var maxCount = Math.max(1, Math.max.apply(null, Object.values(cls.distribution)));
    var anchorLean = {};
    Object.keys(anchors).forEach(function(k){
      var count = cls.distribution[k] || 0;
      anchorLean[k] = totalKnown > 0 ? (count / maxCount) : 0.5; // baseline brightness when no data
    });

    var svg = '<svg viewBox="0 0 '+W+' '+H+'" width="100%" class="lsHomeV2__heroSvg" preserveAspectRatio="xMidYMid meet" shape-rendering="geometricPrecision">';
    svg += '<defs>';
    // Tight halo filter — small blur, not a spray
    svg += '<filter id="h2Halo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    svg += '<linearGradient id="h2Center" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff6d8"/><stop offset="60%" stop-color="#f3d9a0"/><stop offset="100%" stop-color="#c5a93a"/></linearGradient>';
    svg += '</defs>';

    // ===== INSTRUMENT HOUSING — crisp 1px gold strokes =====
    // Outer bezel
    svg += '<rect x="20" y="20" width="860" height="520" rx="4" fill="none" stroke="#d9b75d" stroke-width="1" opacity="0.5"/>';
    // Corner bracket accents
    svg += '<g fill="none" stroke="#d9b75d" stroke-width="1.5" opacity="0.9">';
    svg += '<path d="M14 36 L14 14 L36 14"/>';       // TL
    svg += '<path d="M886 36 L886 14 L864 14"/>';    // TR
    svg += '<path d="M14 524 L14 546 L36 546"/>';    // BL
    svg += '<path d="M886 524 L886 546 L864 546"/>'; // BR
    svg += '</g>';
    // Top bezel bar
    svg += '<g font-family="Georgia,serif" fill="#d9b75d" opacity="0.85">';
    svg += '<line x1="54" y1="34" x2="846" y2="34" stroke="#d9b75d" stroke-width="0.5" opacity="0.5"/>';
    svg += '<text x="60" y="28" font-size="10" letter-spacing="0.42em">STATE SPACE INSTRUMENT</text>';
    var dateStr = (new Date()).toISOString().slice(0,10).replace(/-/g,'·');
    svg += '<text x="820" y="28" font-size="9" letter-spacing="0.28em" text-anchor="end" opacity="0.7">READING · '+dateStr+' · <tspan id="lsHomeClockText">00:00:00</tspan></text>';
    svg += '</g>';

    // ===== RADIAL NEBULA WASH (crisp — pure SVG radial gradients) =====
    // Each anchor washes its color into the field, scaled by lean, but NOT blurred
    svg += '<g opacity="0.6">';
    Object.keys(anchors).forEach(function(k){
      var a = anchors[k];
      var r = 140 + anchorLean[k] * 60;
      svg += '<defs><radialGradient id="h2wash-'+k+'" cx="50%" cy="50%" r="50%">'+
        '<stop offset="0%" stop-color="'+a.ring+'" stop-opacity="'+(0.35 + anchorLean[k]*0.25)+'"/>'+
        '<stop offset="60%" stop-color="'+a.ring+'" stop-opacity="0.08"/>'+
        '<stop offset="100%" stop-color="'+a.ring+'" stop-opacity="0"/>'+
      '</radialGradient></defs>';
      svg += '<circle cx="'+a.x+'" cy="'+a.y+'" r="'+r+'" fill="url(#h2wash-'+k+')"/>';
    });
    svg += '</g>';

    // ===== SCALE RINGS + TICK MARKS (crisp) =====
    svg += '<g fill="none" stroke="#d9b75d" stroke-width="0.6" opacity="0.3">';
    [60, 120, 180].forEach(function(r){
      svg += '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'"/>';
    });
    svg += '</g>';
    // Outer tick ring — this one rotates via CSS
    svg += '<g class="lsTickRing" stroke="#d9b75d" stroke-width="0.7" opacity="0.55">';
    for (var i = 0; i < 24; i++){
      var a_ = (i / 24) * Math.PI * 2 - Math.PI/2;
      var r1 = 182, r2 = i % 6 === 0 ? 170 : 177;
      var x1 = cx + Math.cos(a_)*r1, y1 = cy + Math.sin(a_)*r1;
      var x2 = cx + Math.cos(a_)*r2, y2 = cy + Math.sin(a_)*r2;
      svg += '<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'"/>';
    }
    svg += '</g>';
    // Scale labels
    svg += '<g font-family="Georgia,serif" font-size="8" fill="#d9b75d" letter-spacing="0.15em" opacity="0.65" text-anchor="middle">';
    svg += '<text x="'+(cx+28)+'" y="'+(cy-62)+'">0.33</text>';
    svg += '<text x="'+(cx+28)+'" y="'+(cy-122)+'">0.66</text>';
    svg += '<text x="'+(cx+28)+'" y="'+(cy-182)+'">1.00</text>';
    svg += '<text x="'+(cx+66)+'" y="'+(cy-182)+'">SIGNAL ←</text>';
    svg += '</g>';

    // Pentagon axis lines (crisp dashes, brighter)
    svg += '<g stroke="#d9b75d" stroke-width="0.5" stroke-dasharray="3,5" fill="none" opacity="0.32">';
    Object.keys(anchors).forEach(function(k){
      var a = anchors[k];
      svg += '<line x1="'+cx+'" y1="'+cy+'" x2="'+a.x+'" y2="'+a.y+'"/>';
    });
    svg += '<path d="M450 90 L790 258 L660 472 L240 472 L110 258 Z"/>';
    svg += '</g>';

    // ===== BACKGROUND STARFIELD (crisp dots, some twinkling) =====
    svg += '<g fill="#f3ead0">';
    var starPos = [
      [40,110,1.2,1],[150,70,0.7,0],[280,46,0.9,1],[380,56,0.6,0],[560,54,1,1],[700,90,0.8,0],[830,56,0.7,1],[870,180,0.9,0],
      [60,200,0.8,1],[180,160,1.1,0],[310,180,0.6,1],[840,330,0.9,0],[870,440,0.7,1],[800,420,0.8,0],[720,500,1,1],
      [80,380,0.9,0],[160,460,0.7,1],[60,490,1.1,0],[370,510,0.8,1],[540,500,0.7,0],[220,46,0.9,1],[130,510,0.8,0],
      [32,340,0.8,1],[868,260,1,0]
    ];
    starPos.forEach(function(p, idx){
      var cls_ = p[3] ? ' class="lsTwinkle" style="animation-delay:'+(idx*0.17).toFixed(2)+'s"' : '';
      svg += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[2]+'"'+cls_+' opacity="'+(0.4 + (idx%4)*0.12)+'"/>';
    });
    svg += '</g>';

    // ===== USER'S STASH SPECIMENS — crisp colored stars w/ gentle pulse =====
    var placedStars = [];
    cls.items.slice(0, 24).forEach(function(spec, idx){
      var baseX, baseY;
      if (spec.state && anchors[spec.state]) {
        var a = anchors[spec.state];
        baseX = cx + (a.x - cx) * 0.62;
        baseY = cy + (a.y - cy) * 0.62;
      } else {
        baseX = cx + ((idx % 3) - 1) * 14;
        baseY = cy + Math.floor(idx / 3) * 6 - 12;
      }
      var ja = idx * 2.399963;
      var jr = 10 + (idx % 4) * 5;
      var sx = baseX + Math.cos(ja) * jr;
      var sy = baseY + Math.sin(ja) * jr;
      var attempt = 0;
      while (attempt < 8 && placedStars.some(function(p){
        return Math.sqrt((p.x-sx)*(p.x-sx) + (p.y-sy)*(p.y-sy)) < 11;
      })){
        jr += 5;
        sx = baseX + Math.cos(ja + attempt*0.8) * jr;
        sy = baseY + Math.sin(ja + attempt*0.8) * jr;
        attempt++;
      }
      placedStars.push({ x: sx, y: sy });
      // Crisp specimen: tight halo + hard-edged core + tiny white hotspot
      svg += '<g class="lsSpecimen" style="animation-delay:'+(idx*0.2).toFixed(2)+'s">';
      svg += '<circle cx="'+sx.toFixed(1)+'" cy="'+sy.toFixed(1)+'" r="5" fill="'+spec.color+'" opacity="0.28"/>';
      svg += '<circle cx="'+sx.toFixed(1)+'" cy="'+sy.toFixed(1)+'" r="2.4" fill="'+spec.color+'"/>';
      svg += '<circle cx="'+(sx-0.6).toFixed(1)+'" cy="'+(sy-0.6).toFixed(1)+'" r="0.8" fill="#ffffff" opacity="0.8"/>';
      svg += '</g>';
    });

    // ===== CENTER SIGIL — crisp strokes, gentle breathing =====
    svg += '<g transform="translate('+cx+','+cy+')">';
    svg += '<circle r="42" fill="none" stroke="url(#h2Center)" stroke-width="0.6" opacity="0.4"/>';
    svg += '<circle r="32" fill="none" stroke="url(#h2Center)" stroke-width="0.8" opacity="0.55"/>';
    svg += '<circle class="lsSigilCore" r="20" fill="url(#h2Center)" opacity="0.95"/>';
    svg += '<circle r="20" fill="none" stroke="#151a12" stroke-width="0.6" opacity="0.4"/>';
    svg += '<text y="5" fill="#151a12" font-size="14" text-anchor="middle" font-family="Georgia,serif" letter-spacing="0.24em" font-weight="700" pointer-events="none">LS</text>';
    svg += '</g>';

    // ===== ANCHOR STARS — crisp cores + tight breathing halos =====
    Object.keys(anchors).forEach(function(k){
      var a = anchors[k];
      var lean = anchorLean[k];
      var coreR = 7 + lean * 4;   // 7..11
      var haloR = 16 + lean * 8;  // 16..24
      svg += '<g class="lsHomeV2__anchor" data-anchor-state="'+k+'" style="cursor:pointer;">';
      // Soft outer halo — breathes
      svg += '<circle class="lsAnchorHalo" cx="'+a.x+'" cy="'+a.y+'" r="'+haloR+'" fill="'+a.ring+'" opacity="'+(0.35 + lean*0.2)+'" filter="url(#h2Halo)"/>';
      // Crisp core — breathes
      svg += '<circle class="lsAnchorCore" cx="'+a.x+'" cy="'+a.y+'" r="'+coreR+'" fill="'+a.core+'"/>';
      // Hard rim
      svg += '<circle cx="'+a.x+'" cy="'+a.y+'" r="'+coreR+'" fill="none" stroke="'+a.ring+'" stroke-width="0.5" opacity="0.8"/>';
      // Specular highlight
      svg += '<circle cx="'+(a.x-1)+'" cy="'+(a.y-1)+'" r="2" fill="#ffffff" opacity="0.9"/>';
      // Label + count
      var count = cls.distribution[k] || 0;
      var ly, lx = a.x, align = 'middle';
      if (k === 'CREATIVE') { ly = a.y - 44; }
      else if (k === 'SLEEP' || k === 'BODY') { ly = a.y + 60; }
      else if (k === 'SOCIAL') { lx = a.x - 36; ly = a.y + 6; align = 'end'; }
      else /* CALM */ { lx = a.x + 36; ly = a.y + 6; align = 'start'; }
      svg += '<text x="'+lx+'" y="'+ly+'" fill="'+a.core+'" font-size="14" text-anchor="'+align+'" font-family="Georgia,serif" letter-spacing="0.42em" font-style="italic" opacity="0.98">'+k+'</text>';
      if (count > 0) {
        svg += '<text x="'+lx+'" y="'+(ly+14)+'" fill="#f3ead0" font-size="10" text-anchor="'+align+'" font-family="Georgia,serif" letter-spacing="0.15em" opacity="0.7">'+count+' specimen'+(count===1?'':'s')+'</text>';
      }
      svg += '</g>';
    });

    // ===== BOTTOM READOUT BAR — crisp =====
    svg += '<g>';
    svg += '<rect x="54" y="498" width="792" height="26" rx="2" fill="rgba(6,8,16,0.75)" stroke="#d9b75d" stroke-width="0.6" opacity="0.95"/>';
    svg += '<text x="60" y="516" font-family="Georgia,serif" font-size="9" fill="#d9b75d" letter-spacing="0.3em" opacity="0.8">— READOUT —</text>';
    if (totalKnown > 0) {
      var ranked = Object.keys(cls.distribution)
        .filter(function(k){ return cls.distribution[k] > 0; })
        .sort(function(a,b){ return cls.distribution[b] - cls.distribution[a]; });
      var readout = ranked.map(function(k){
        var pct = Math.round((cls.distribution[k] / totalKnown) * 100);
        return k + ' ' + pct + '%';
      }).join('   ·   ');
      svg += '<text x="160" y="516" font-family="Georgia,serif" font-size="11" fill="#f3ead0" letter-spacing="0.18em">STASH LEANS: '+readout+'</text>';
    } else if (stash.length > 0) {
      svg += '<text x="160" y="516" font-family="Georgia,serif" font-size="11" fill="#f3ead0" letter-spacing="0.18em" font-style="italic">'+stash.length+' unclassified specimen'+(stash.length===1?'':'s')+' — add cultivar details to plot</text>';
    } else {
      svg += '<text x="160" y="516" font-family="Georgia,serif" font-size="11" fill="#f3ead0" letter-spacing="0.18em" font-style="italic">No specimens yet — add to stash to see the field fill</text>';
    }
    svg += '</g>';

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

  // Live clock — updates the HH:MM:SS text node in the instrument bezel every second
  function startClock(){
    if (window.__lsHomeClock) return; // already running
    function tick(){
      var el = document.getElementById('lsHomeClockText');
      if (!el) return;
      var d = new Date();
      var hh = String(d.getHours()).padStart(2,'0');
      var mm = String(d.getMinutes()).padStart(2,'0');
      var ss = String(d.getSeconds()).padStart(2,'0');
      el.textContent = hh+':'+mm+':'+ss;
    }
    tick();
    window.__lsHomeClock = setInterval(tick, 1000);
  }

  function boot(){
    installHideCSS();
    setTimeout(function(){ render(); startClock(); }, 80);
    setTimeout(function(){ render(); startClock(); }, 600);  // re-render once stash/engine etc. have loaded
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
  else document.addEventListener('DOMContentLoaded', boot);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) { setTimeout(render, 200); startClock(); } });

  window.LS_HOME_V2 = { render: render };
})();
