/* LIFTED STATES — TERPENE KEYBOARD v1.0
 * Author: Brendan (Col) — ported from terpene_keyboard_reference_card.pdf
 * 6-color archetype system (dominant terpene -> color archetype)
 *
 * Exposes:
 *   window.LS_TERPENE_KEYBOARD.KEYS            // terpene -> {aroma, direction, color, sources}
 *   window.LS_TERPENE_KEYBOARD.ARCHETYPES      // color -> {terpene, direction, hex, aroma}
 *   window.LS_TERPENE_KEYBOARD.STATE_PROFILES  // target state -> dominant+support terpenes
 *   window.LS_TERPENE_KEYBOARD.archetypeFor(entry)  // classify a catalog or stash item
 */
(function(){
  'use strict';

  // ---- 7-key keyboard ------------------------------------------------------
  var KEYS = {
    limonene:      { aroma:'Citrus',             direction:'Mood lift / brightness',   color:'YELLOW', sources:'Lemon peel, orange peel, lemongrass' },
    linalool:      { aroma:'Floral / lavender',  direction:'Calm / relaxation',        color:'PURPLE', sources:'Lavender, basil, coriander' },
    myrcene:       { aroma:'Earthy / mango',     direction:'Body relaxation / sedation', color:'BLUE',  sources:'Mango, hops, thyme' },
    caryophyllene: { aroma:'Pepper / spice',     direction:'Grounding / body comfort', color:'RED',    sources:'Black pepper, clove, cinnamon' },
    pinene:        { aroma:'Pine',               direction:'Alertness / clarity',      color:'GREEN',  sources:'Rosemary, pine needles, sage' },
    humulene:      { aroma:'Woody / herbal',     direction:'Grounding / mellow',       color:'RED',    sources:'Hops, sage, coriander' },
    terpinolene:   { aroma:'Bright herbal',      direction:'Creative / energetic',     color:'ORANGE', sources:'Nutmeg, allspice, apples' }
  };

  // ---- 6-color archetype palette -------------------------------------------
  var ARCHETYPES = {
    PURPLE: { terpene:'linalool',     direction:'Calm / relaxation',        hex:'#7e5cb3', aroma:'Floral, lavender' },
    YELLOW: { terpene:'limonene',     direction:'Mood lift / brightness',   hex:'#e8c547', aroma:'Citrus' },
    RED:    { terpene:'caryophyllene',direction:'Grounding / body comfort', hex:'#c05a4a', aroma:'Pepper, spice, woody' },
    BLUE:   { terpene:'myrcene',      direction:'Body relaxation, sedation',hex:'#5a7eb3', aroma:'Earthy, mango, hops' },
    GREEN:  { terpene:'pinene',       direction:'Alertness / clarity',      hex:'#6d9a5a', aroma:'Pine, rosemary' },
    ORANGE: { terpene:'terpinolene',  direction:'Creative / energetic',     hex:'#d68a3a', aroma:'Bright herbal, nutmeg' }
  };

  // ---- Example state profiles (from the reference card) --------------------
  var STATE_PROFILES = {
    CALM:     { dom:'linalool',    mid:'caryophyllene', slight:'limonene' },
    FOCUS:    { dom:'pinene',      mid:'limonene',      slight:'terpinolene' },
    CREATIVE: { dom:'terpinolene', mid:'limonene',      slight:'pinene' },
    SOCIAL:   { dom:'limonene',    mid:'caryophyllene', slight:'linalool' },
    BODY:     { dom:'myrcene',     mid:'caryophyllene', slight:'humulene' },
    NIGHT:    { dom:'linalool',    mid:'myrcene',       slight:'humulene' }
  };

  function archetypeFor(entry){
    // Catalog/stash entry -> { color, terpene, direction, hex, aroma, confidence }
    if (!entry) return null;
    // If verified with batch terps, pick the highest-%
    if (entry.verified && entry.batch && entry.batch.terps){
      var t = entry.batch.terps;
      var items = Object.keys(t).map(function(k){
        var norm = k === 'aPinene' || k === 'bPinene' ? 'pinene' : k;
        return { terp: norm, val: Number(t[k]) || 0 };
      });
      // Combine duplicates (pinene can appear split)
      var agg = {};
      items.forEach(function(x){ agg[x.terp] = (agg[x.terp]||0) + x.val; });
      var ranked = Object.keys(agg).map(function(k){ return { terp:k, val:agg[k] }; }).sort(function(a,b){ return b.val - a.val; });
      if (ranked.length && ranked[0].val > 0){
        var dom = ranked[0].terp;
        if (KEYS[dom]){
          return {
            color: KEYS[dom].color,
            terpene: dom,
            direction: KEYS[dom].direction,
            hex: ARCHETYPES[KEYS[dom].color].hex,
            aroma: KEYS[dom].aroma,
            confidence: 'VERIFIED',
            dominantPct: ranked[0].val
          };
        }
      }
    }
    // Fallback: use the first terpene in the catalog terps[] array
    if (Array.isArray(entry.terps) && entry.terps.length){
      var raw = String(entry.terps[0]).toLowerCase();
      // Normalize common variants
      var dom2 = raw;
      if (raw.indexOf('caryo') === 0) dom2 = 'caryophyllene';
      else if (raw.indexOf('pinene') >= 0 || raw.indexOf('α-pinene') >= 0 || raw.indexOf('β-pinene') >= 0) dom2 = 'pinene';
      else if (raw.indexOf('terpinolene') >= 0) dom2 = 'terpinolene';
      if (KEYS[dom2]){
        return {
          color: KEYS[dom2].color,
          terpene: dom2,
          direction: KEYS[dom2].direction,
          hex: ARCHETYPES[KEYS[dom2].color].hex,
          aroma: KEYS[dom2].aroma,
          confidence: 'PRESENCE'
        };
      }
    }
    return null;
  }

  window.LS_TERPENE_KEYBOARD = {
    KEYS: KEYS,
    ARCHETYPES: ARCHETYPES,
    STATE_PROFILES: STATE_PROFILES,
    archetypeFor: archetypeFor
  };
})();
