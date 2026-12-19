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
  // ICON SPEC v1 — SITE-WIDE ENGRAVED BOTANICAL STANDARD
  // Every instrument icon MUST include all 7 of these elements:
  //   1. 96x96 viewBox
  //   2. Botanical corner flourishes (leaf, vine curl + berry dot, or sprig) at 2 or 4 corners
  //   3. Hatched fill pattern (45deg lines @ 0.5px / opacity 0.4) inside the main shape
  //   4. Concentric structure — at least one secondary ring (dashed or solid)
  //   5. Tick / degree marks OR directional accent lines — min 4 cardinal
  //   6. Center jewel / specular highlight — solid dot + 1-2px white hot-spot
  //   7. Stroke grammar — primary 1.4px, secondary 0.6-0.8px, round caps/joins
  //   + Archetype color per instrument.
  // Reference: NAVIGATE / COMPASS / LENSES. All others match that detail level.
  // ================================================================
  var ICONS = {
    track:
      '<defs><pattern id="h2p-g" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#d9b75d" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#d9b75d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        // 2: botanical corner flourishes (4 corners — vine curl + berry)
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
        // base stand (hatched)
        '<rect x="34" y="60" width="28" height="4" rx="1" fill="#d9b75d" fill-opacity="0.4"/>'+
        '<line x1="48" y1="56" x2="48" y2="60"/>'+
        // 3: mic body w/ hatched fill
        '<rect x="38" y="20" width="20" height="36" rx="10" fill="url(#h2p-g)"/>'+
        '<rect x="38" y="20" width="20" height="36" rx="10"/>'+
        // 4: concentric — inner grille lines
        '<line x1="42" y1="28" x2="54" y2="28" opacity="0.7"/>'+
        '<line x1="42" y1="34" x2="54" y2="34" opacity="0.6"/>'+
        '<line x1="42" y1="40" x2="54" y2="40" opacity="0.6"/>'+
        '<line x1="42" y1="46" x2="54" y2="46" opacity="0.7"/>'+
        // 5: sound-wave directional accents (4 lines each side)
        '<path d="M26 32 Q22 38 26 44" opacity="0.75"/>'+
        '<path d="M22 28 Q16 38 22 48" opacity="0.55"/>'+
        '<path d="M70 32 Q74 38 70 44" opacity="0.75"/>'+
        '<path d="M74 28 Q80 38 74 48" opacity="0.55"/>'+
        // 6: center jewel + specular highlight
        '<circle cx="48" cy="38" r="2.2" fill="#d9b75d"/>'+
        '<circle cx="47" cy="37" r="0.9" fill="#fff6d8" stroke="none"/>'+
      '</g>',

    stash:
      '<defs><pattern id="h2p-s" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#929d70" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#929d70" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        // 2: botanical leaf flourishes at top & bottom corners
        '<g opacity="0.75" stroke-width="0.8">'+
          '<path d="M6 12 Q10 8 14 10 Q12 14 8 14 Z" fill="#929d70" fill-opacity="0.4"/>'+
          '<path d="M14 10 Q16 14 20 14" opacity="0.6"/>'+
          '<path d="M90 12 Q86 8 82 10 Q84 14 88 14 Z" fill="#929d70" fill-opacity="0.4"/>'+
          '<path d="M82 10 Q80 14 76 14" opacity="0.6"/>'+
          '<circle cx="15" cy="82" r="1.1" fill="#929d70" stroke="none"/>'+
          '<circle cx="81" cy="82" r="1.1" fill="#929d70" stroke="none"/>'+
        '</g>'+
        // lid stack
        '<rect x="26" y="14" width="44" height="6" rx="2" fill="#929d70" fill-opacity="0.4"/>'+
        '<rect x="30" y="20" width="36" height="6" rx="1" fill="#929d70" fill-opacity="0.25"/>'+
        // 3: jar body w/ hatched fill
        '<path d="M22 28 Q22 28 22 34 L22 76 Q22 84 30 84 L66 84 Q74 84 74 76 L74 34 Q74 28 74 28 Z" fill="url(#h2p-s)"/>'+
        '<path d="M22 28 Q22 28 22 34 L22 76 Q22 84 30 84 L66 84 Q74 84 74 76 L74 34 Q74 28 74 28 Z"/>'+
        // 4: concentric — label band rings
        '<line x1="26" y1="36" x2="70" y2="36" opacity="0.5"/>'+
        '<line x1="26" y1="40" x2="70" y2="40" opacity="0.35" stroke-dasharray="1,2"/>'+
        // 5: measurement ticks on jar side
        '<g opacity="0.55" stroke-width="0.6">'+
          '<line x1="24" y1="52" x2="27" y2="52"/>'+
          '<line x1="24" y1="60" x2="27" y2="60"/>'+
          '<line x1="24" y1="68" x2="27" y2="68"/>'+
          '<line x1="69" y1="52" x2="72" y2="52"/>'+
          '<line x1="69" y1="60" x2="72" y2="60"/>'+
          '<line x1="69" y1="68" x2="72" y2="68"/>'+
        '</g>'+
        // sprig cluster inside
        '<path d="M34 60 Q40 50 48 52 Q56 54 56 66" opacity="0.7" stroke="#b5c48a"/>'+
        '<circle cx="38" cy="58" r="1.5" fill="#b5c48a" stroke="none"/>'+
        '<circle cx="46" cy="53" r="1.5" fill="#b5c48a" stroke="none"/>'+
        '<circle cx="52" cy="58" r="1.5" fill="#b5c48a" stroke="none"/>'+
        '<circle cx="55" cy="64" r="1.5" fill="#b5c48a" stroke="none"/>'+
        // 6: center jewel on lid
        '<circle cx="48" cy="17" r="1.6" fill="#929d70"/>'+
        '<circle cx="47.3" cy="16.3" r="0.7" fill="#eaf2d0" stroke="none"/>'+
      '</g>',

    patterns:
      '<defs><pattern id="h2p-pt" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#d9b75d" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#d9b75d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        // 2: botanical corner flourishes
        '<g opacity="0.75" stroke-width="0.8">'+
          '<path d="M10 16 Q14 12 16 14"/>'+
          '<path d="M86 16 Q82 12 80 14"/>'+
          '<circle cx="12" cy="12" r="1.2" fill="#d9b75d" stroke="none"/>'+
          '<circle cx="84" cy="12" r="1.2" fill="#d9b75d" stroke="none"/>'+
          '<circle cx="12" cy="84" r="1.2" fill="#d9b75d" stroke="none"/>'+
          '<circle cx="84" cy="84" r="1.2" fill="#d9b75d" stroke="none"/>'+
        '</g>'+
        // 3: outer circumscribing ring w/ hatched fill
        '<circle cx="48" cy="48" r="38" fill="url(#h2p-pt)" fill-opacity="0.15"/>'+
        '<circle cx="48" cy="48" r="38" opacity="0.5"/>'+
        // 4: concentric inner ring (dashed)
        '<circle cx="48" cy="48" r="26" opacity="0.4" stroke-dasharray="1,2"/>'+
        // Pentagon
        '<path d="M48 14 L84 42 L70 80 L26 80 L12 42 Z" opacity="0.55" stroke-dasharray="2,3"/>'+
        // 5: tick marks around outer ring (5 cardinal points)
        '<g opacity="0.65" stroke-width="0.6">'+
          '<line x1="48" y1="7" x2="48" y2="11"/>'+
          '<line x1="48" y1="85" x2="48" y2="89"/>'+
          '<line x1="7" y1="48" x2="11" y2="48"/>'+
          '<line x1="85" y1="48" x2="89" y2="48"/>'+
        '</g>'+
        // Anchor state stars (5 colored)
        '<circle cx="48" cy="14" r="4" fill="#d9b75d" fill-opacity="0.75"/>'+
        '<circle cx="84" cy="42" r="4" fill="#aacfe6" fill-opacity="0.75"/>'+
        '<circle cx="70" cy="80" r="4" fill="#7e5cb3" fill-opacity="0.75"/>'+
        '<circle cx="26" cy="80" r="4" fill="#d6a480" fill-opacity="0.75"/>'+
        '<circle cx="12" cy="42" r="4" fill="#8ab060" fill-opacity="0.75"/>'+
        // Radial lines from center
        '<line x1="48" y1="48" x2="48" y2="18" opacity="0.6"/>'+
        '<line x1="48" y1="48" x2="80" y2="42" opacity="0.6"/>'+
        '<line x1="48" y1="48" x2="68" y2="76" opacity="0.6"/>'+
        '<line x1="48" y1="48" x2="28" y2="76" opacity="0.6"/>'+
        '<line x1="48" y1="48" x2="16" y2="42" opacity="0.6"/>'+
        // 6: center jewel + specular
        '<circle cx="48" cy="48" r="6" fill="#d9b75d" fill-opacity="0.9"/>'+
        '<circle cx="46.5" cy="46.5" r="1.4" fill="#fff6d8" stroke="none"/>'+
      '</g>',

    journal:
      '<defs><pattern id="h2p-j" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#d9b75d" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#d9b75d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        // 2: botanical corner flourishes
        '<g opacity="0.75" stroke-width="0.8">'+
          '<path d="M8 10 Q12 8 14 12" fill="none"/>'+
          '<path d="M88 10 Q84 8 82 12" fill="none"/>'+
          '<circle cx="10" cy="8" r="1.1" fill="#d9b75d" stroke="none"/>'+
          '<circle cx="86" cy="8" r="1.1" fill="#d9b75d" stroke="none"/>'+
          '<circle cx="10" cy="88" r="1.1" fill="#d9b75d" stroke="none"/>'+
          '<circle cx="86" cy="88" r="1.1" fill="#d9b75d" stroke="none"/>'+
        '</g>'+
        // 3: book body w/ hatched fill
        '<rect x="18" y="14" width="60" height="68" rx="3" fill="url(#h2p-j)"/>'+
        '<rect x="18" y="14" width="60" height="68" rx="3"/>'+
        // 4: concentric — inner dashed rim (page edge indicator)
        '<rect x="22" y="18" width="52" height="60" rx="1.5" opacity="0.4" stroke-dasharray="1.5,2"/>'+
        // Spine
        '<line x1="26" y1="14" x2="26" y2="82" opacity="0.55"/>'+
        '<line x1="28" y1="14" x2="28" y2="82" opacity="0.3"/>'+
        // Ruled lines (6)
        '<line x1="32" y1="26" x2="70" y2="26" opacity="0.65"/>'+
        '<line x1="32" y1="34" x2="66" y2="34" opacity="0.5"/>'+
        '<line x1="32" y1="42" x2="70" y2="42" opacity="0.5"/>'+
        '<line x1="32" y1="50" x2="60" y2="50" opacity="0.5"/>'+
        '<line x1="32" y1="58" x2="68" y2="58" opacity="0.5"/>'+
        '<line x1="32" y1="66" x2="56" y2="66" opacity="0.5"/>'+
        // 5: page edge ticks (3-tick index marker)
        '<g opacity="0.55" stroke-width="0.6">'+
          '<line x1="74" y1="34" x2="78" y2="34"/>'+
          '<line x1="74" y1="46" x2="78" y2="46"/>'+
          '<line x1="74" y1="58" x2="78" y2="58"/>'+
        '</g>'+
        // Ribbon (filled)
        '<path d="M60 14 L60 42 L64 38 L68 42 L68 14 Z" fill="#b84646" fill-opacity="0.75"/>'+
        '<path d="M60 14 L60 42 L64 38 L68 42 L68 14 Z"/>'+
        // 6: center jewel (inkwell seal bottom) + specular
        '<circle cx="48" cy="74" r="1.8" fill="#d9b75d"/>'+
        '<circle cx="47.2" cy="73.3" r="0.8" fill="#fff6d8" stroke="none"/>'+
      '</g>',

    edible:
      '<defs><pattern id="h2p-r" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#c87b58" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#c87b58" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        // 2: botanical corner flourishes
        '<g opacity="0.75" stroke-width="0.8">'+
          '<path d="M8 14 Q12 10 16 12"/>'+
          '<path d="M88 14 Q84 10 80 12"/>'+
          '<circle cx="12" cy="10" r="1.1" fill="#c87b58" stroke="none"/>'+
          '<circle cx="84" cy="10" r="1.1" fill="#c87b58" stroke="none"/>'+
          '<circle cx="12" cy="86" r="1.1" fill="#c87b58" stroke="none"/>'+
          '<circle cx="84" cy="86" r="1.1" fill="#c87b58" stroke="none"/>'+
        '</g>'+
        // Cap
        '<rect x="36" y="12" width="24" height="10" rx="1" fill="#c87b58" fill-opacity="0.45"/>'+
        '<rect x="36" y="12" width="24" height="10" rx="1"/>'+
        '<rect x="42" y="22" width="12" height="6"/>'+
        // 3: body w/ hatched fill
        '<path d="M30 28 L66 28 L70 38 Q74 48 70 60 L68 76 Q66 84 58 84 L38 84 Q30 84 28 76 L26 60 Q22 48 26 38 Z" fill="url(#h2p-r)"/>'+
        '<path d="M30 28 L66 28 L70 38 Q74 48 70 60 L68 76 Q66 84 58 84 L38 84 Q30 84 28 76 L26 60 Q22 48 26 38 Z"/>'+
        // 4: concentric — inner dashed rim
        '<path d="M32 32 L64 32 L67 40 Q71 48 67 58 L65 72 Q63 80 56 80 L40 80 Q33 80 31 72 L29 58 Q25 48 29 40 Z" opacity="0.35" stroke-dasharray="1.5,2"/>'+
        // Fill level
        '<path d="M27 52 Q30 50 36 52 Q42 54 48 52 Q54 50 60 52 Q66 54 69 52" opacity="0.7"/>'+
        // 5: measurement ticks on bottle side
        '<g opacity="0.55" stroke-width="0.6">'+
          '<line x1="24" y1="40" x2="27" y2="40"/>'+
          '<line x1="24" y1="48" x2="27" y2="48"/>'+
          '<line x1="24" y1="60" x2="27" y2="60"/>'+
          '<line x1="24" y1="68" x2="27" y2="68"/>'+
          '<line x1="69" y1="40" x2="72" y2="40"/>'+
          '<line x1="69" y1="48" x2="72" y2="48"/>'+
          '<line x1="69" y1="60" x2="72" y2="60"/>'+
          '<line x1="69" y1="68" x2="72" y2="68"/>'+
        '</g>'+
        // Drop
        '<path d="M48 60 Q46 65 48 68 Q50 65 48 60 Z" fill="#c87b58" fill-opacity="0.85"/>'+
        '<path d="M48 60 Q46 65 48 68 Q50 65 48 60 Z"/>'+
        // 6: center jewel on cap + specular
        '<circle cx="48" cy="17" r="1.5" fill="#c87b58"/>'+
        '<circle cx="47.3" cy="16.3" r="0.6" fill="#fff6d8" stroke="none"/>'+
      '</g>',

    blend:
      '<defs>'+
        '<pattern id="h2p-bl-s" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#929d70" stroke-width="0.4" opacity="0.5"/></pattern>'+
        '<pattern id="h2p-bl-g" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#d9b75d" stroke-width="0.4" opacity="0.5"/></pattern>'+
        '<pattern id="h2p-bl-b" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#b18c9e" stroke-width="0.4" opacity="0.5"/></pattern>'+
      '</defs>'+
      '<g fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+
        // 2: botanical corner flourishes (3-color — matching the 3 circles)
        '<g stroke-width="0.8" opacity="0.75">'+
          '<path d="M10 16 Q14 12 16 14" stroke="#929d70"/>'+
          '<path d="M86 16 Q82 12 80 14" stroke="#d9b75d"/>'+
          '<path d="M48 88 Q44 90 46 86" stroke="#b18c9e"/>'+
          '<circle cx="12" cy="12" r="1.2" fill="#929d70" stroke="none"/>'+
          '<circle cx="84" cy="12" r="1.2" fill="#d9b75d" stroke="none"/>'+
          '<circle cx="48" cy="84" r="1.2" fill="#b18c9e" stroke="none"/>'+
        '</g>'+
        // 4: outer frame ring (concentric, dashed)
        '<circle cx="48" cy="48" r="42" fill="none" stroke="#d9b75d" stroke-width="0.6" opacity="0.3" stroke-dasharray="2,3"/>'+
        // 3: three hatched-fill circles (venn)
        '<circle cx="36" cy="40" r="20" fill="url(#h2p-bl-s)" stroke="#929d70"/>'+
        '<circle cx="60" cy="40" r="20" fill="url(#h2p-bl-g)" stroke="#d9b75d"/>'+
        '<circle cx="48" cy="60" r="20" fill="url(#h2p-bl-b)" stroke="#b18c9e"/>'+
        // 5: intersection accent ticks at each circle apex
        '<g stroke-width="0.6" opacity="0.65">'+
          '<line x1="36" y1="20" x2="36" y2="23" stroke="#929d70"/>'+
          '<line x1="60" y1="20" x2="60" y2="23" stroke="#d9b75d"/>'+
          '<line x1="48" y1="80" x2="48" y2="83" stroke="#b18c9e"/>'+
        '</g>'+
        // 6: center convergence point + specular
        '<circle cx="48" cy="48" r="3" fill="#f3d9a0" stroke="#c5a93a" stroke-width="0.6"/>'+
        '<circle cx="47" cy="47" r="1" fill="#fff6d8" stroke="none"/>'+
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
        // 2: botanical corner flourishes (vine curl + berry)
        '<g opacity="0.75" stroke-width="0.8">'+
          '<path d="M8 16 Q12 12 14 14 Q12 17 9 17 Z" fill="#d9b75d" fill-opacity="0.35"/>'+
          '<path d="M88 16 Q84 12 82 14 Q84 17 87 17 Z" fill="#d9b75d" fill-opacity="0.35"/>'+
          '<path d="M8 80 Q12 84 14 82"/>'+
          '<path d="M88 80 Q84 84 82 82"/>'+
          '<circle cx="12" cy="86" r="1.1" fill="#d9b75d" stroke="none"/>'+
          '<circle cx="84" cy="86" r="1.1" fill="#d9b75d" stroke="none"/>'+
        '</g>'+
        // 3: card body w/ hatched fill
        '<rect x="12" y="24" width="72" height="52" rx="5" fill="url(#h2p-bd)" fill-opacity="0.22"/>'+
        '<rect x="12" y="24" width="72" height="52" rx="5"/>'+
        // Brand band (filled)
        '<rect x="12" y="24" width="72" height="12" rx="5" fill="#d9b75d" fill-opacity="0.35"/>'+
        // 4: concentric — inner dashed rim
        '<rect x="15" y="27" width="66" height="46" rx="3" opacity="0.35" stroke-dasharray="1.5,2.5"/>'+
        // Brand mark dots on band
        '<circle cx="18" cy="30" r="1" fill="#f3d9a0" stroke="none"/>'+
        '<circle cx="22" cy="30" r="1" fill="#f3d9a0" stroke="none"/>'+
        // 5: content rows + measurement ticks on left
        '<line x1="20" y1="44" x2="52" y2="44" opacity="0.7"/>'+
        '<line x1="20" y1="50" x2="56" y2="50" opacity="0.5"/>'+
        '<line x1="20" y1="56" x2="48" y2="56" opacity="0.7"/>'+
        '<line x1="20" y1="62" x2="52" y2="62" opacity="0.5"/>'+
        '<g stroke-width="0.6" opacity="0.6"><line x1="16" y1="44" x2="18" y2="44"/><line x1="16" y1="50" x2="18" y2="50"/><line x1="16" y1="56" x2="18" y2="56"/><line x1="16" y1="62" x2="18" y2="62"/></g>'+
        // QR mock inset w/ corner marker
        '<rect x="60" y="44" width="18" height="18" stroke-width="1"/>'+
        '<rect x="62" y="46" width="4" height="4" fill="#d9b75d" stroke="none"/>'+
        '<rect x="72" y="46" width="4" height="4" fill="#d9b75d" stroke="none"/>'+
        '<rect x="62" y="56" width="4" height="4" fill="#d9b75d" stroke="none"/>'+
        '<rect x="70" y="54" width="2" height="2" fill="#d9b75d" stroke="none"/>'+
        '<rect x="74" y="58" width="2" height="2" fill="#d9b75d" stroke="none"/>'+
        '<rect x="66" y="52" width="2" height="2" fill="#d9b75d" stroke="none"/>'+
        // 6: center jewel (seal on brand band) + specular
        '<circle cx="48" cy="30" r="2" fill="#d9b75d"/>'+
        '<circle cx="47.2" cy="29.2" r="0.8" fill="#fff6d8" stroke="none"/>'+
      '</g>',

    ask:
      '<defs><pattern id="h2p-m" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#85a19c" stroke-width="0.5" opacity="0.4"/></pattern></defs>'+
      '<g fill="none" stroke="#85a19c" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+
        // 2: botanical corner flourishes
        '<g opacity="0.75" stroke-width="0.8">'+
          '<path d="M8 12 Q12 8 15 10"/>'+
          '<path d="M88 12 Q84 8 81 10"/>'+
          '<circle cx="10" cy="10" r="1.1" fill="#85a19c" stroke="none"/>'+
          '<circle cx="86" cy="10" r="1.1" fill="#85a19c" stroke="none"/>'+
          '<circle cx="10" cy="88" r="1.1" fill="#85a19c" stroke="none"/>'+
          '<circle cx="86" cy="88" r="1.1" fill="#85a19c" stroke="none"/>'+
        '</g>'+
        // 3: speech bubble body w/ hatched fill
        '<path d="M12 24 Q12 16 20 16 L76 16 Q84 16 84 24 L84 56 Q84 64 76 64 L44 64 L28 78 L28 64 L20 64 Q12 64 12 56 Z" fill="url(#h2p-m)" fill-opacity="0.22"/>'+
        '<path d="M12 24 Q12 16 20 16 L76 16 Q84 16 84 24 L84 56 Q84 64 76 64 L44 64 L28 78 L28 64 L20 64 Q12 64 12 56 Z"/>'+
        // 4: concentric — inner dashed rim
        '<path d="M16 25 Q16 20 21 20 L75 20 Q80 20 80 25 L80 55 Q80 60 75 60 L45 60" opacity="0.4" stroke-dasharray="1.5,2"/>'+
        // 5: directional marks — small ticks suggesting rows of query lines
        '<g opacity="0.55" stroke-width="0.6">'+
          '<line x1="20" y1="28" x2="30" y2="28"/>'+
          '<line x1="20" y1="52" x2="28" y2="52"/>'+
          '<line x1="66" y1="28" x2="76" y2="28"/>'+
          '<line x1="68" y1="52" x2="76" y2="52"/>'+
        '</g>'+
        // 3 dots (pre-existing)
        '<circle cx="30" cy="40" r="3" fill="#85a19c"/>'+
        '<circle cx="48" cy="40" r="3" fill="#85a19c"/>'+
        '<circle cx="66" cy="40" r="3" fill="#85a19c"/>'+
        // 6: tiny specular on center dot
        '<circle cx="47.2" cy="39.2" r="1" fill="#eaf5f3" stroke="none"/>'+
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
