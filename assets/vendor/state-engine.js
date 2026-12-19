/* STONEYVIBES / LIFTED STATES — STATE ENGINE KERNEL v1.0
 * Author: Brendan (Col) — ported from the LOCKED V1 spec
 * (STONEYVIBES_STATE_ENGINE_V1_PACKET + TERPENE_4_AXIS_DOSE_MODEL_V1.0)
 *
 * Exposes:
 *   window.LS_STATE_ENGINE.normalize(rawTerps)          // raw % -> [0,1] vector
 *   window.LS_STATE_ENGINE.axes(vector)                 // {B,H,D,E,Q,I,V,SleepIndex}
 *   window.LS_STATE_ENGINE.applyDose(axes, dose)        // dose-adjusted outputs
 *   window.LS_STATE_ENGINE.readout(rawTerps, dose)      // full readout
 *   window.LS_STATE_ENGINE.coverage(vector, stateName)  // 0..1 distance->coverage
 *   window.LS_STATE_ENGINE.coverageBand(coverage)       // 'strong'|'moderate'|'weak'|'missing'
 *   window.LS_STATE_ENGINE.closestState(vector)         // nearest canonical state
 *   window.LS_STATE_ENGINE.blend(vecA, vecB, w)         // weighted blend
 *   window.LS_STATE_ENGINE.bestBlend(vecA, vecB, stateName)
 *   window.LS_STATE_ENGINE.STATES                       // canonical vectors
 *   window.LS_STATE_ENGINE.TERP_ORDER                   // ['myrcene','caryophyllene',...]
 *
 * Vector order (7 dims): [m', c', l', p', n', t', h']
 *                       myrcene, caryophyllene, limonene, pinene, linalool, terpinolene, humulene
 */
(function(){
  'use strict';

  var TERP_ORDER = ['myrcene','caryophyllene','limonene','pinene','linalool','terpinolene','humulene'];

  // WHIFF-calibrated pseudo-% for user-perceived terpene levels
  // (per WHIFF_OLFACTORY_SEVERITY_FORMULA v1.1, EXPLORATORY)
  // I = log(C/T); T ≈ 0.05% per terpene; bands: whiff S≈0, noticeable S=1, dominant S=2.5
  //   NP  -> below threshold
  //   BG  -> whiff: C = T * e^0  ≈ 0.05%
  //   N   -> noticeable: C = T * e^1  ≈ 0.14%
  //   D   -> strong/dominant: C = T * e^2.5 ≈ 0.61%
  // Linalool is more sensitive (lower T) — handled in-normalize via linalool knee.
  var WHIFF_LEVEL_TO_PCT = { NOT_PRESENT:0, BACKGROUND:0.05, NOTICEABLE:0.14, DOMINANT:0.61 };

  // ---- LOCKED V1 canonical state vectors (from SYSTEM_SUMMARY_V1) ----------
  //                        m',   c',   l',   p',   n',   t',   h'
  var STATES = {
    SLEEP:    [0.85, 0.65, 0.10, 0.05, 0.45, 0.05, 0.20],
    BODY:     [0.75, 0.65, 0.10, 0.05, 0.15, 0.05, 0.55],
    CALM:     [0.40, 0.60, 0.10, 0.10, 0.70, 0.05, 0.15],
    SOCIAL:   [0.10, 0.45, 0.75, 0.55, 0.10, 0.05, 0.10],
    CREATIVE: [0.05, 0.20, 0.65, 0.55, 0.05, 0.80, 0.05]
  };

  // ---- LOCKED universal normalization --------------------------------------
  var KAPPA = 0.10, X_SAT = 2.00;
  var KAPPA_T = 1.0, T_SAT = 10.0;
  var KAPPA_N = 0.05;

  function clamp(v, lo, hi){ if (lo==null) lo=0; if (hi==null) hi=1; return Math.max(lo, Math.min(hi, v)); }

  function normalize1(x){
    // x' = clamp( ln(1 + x/kappa) / ln(1 + x_sat/kappa), 0, 1 )
    x = Math.max(0, Number(x) || 0);
    return clamp(Math.log(1 + x/KAPPA) / Math.log(1 + X_SAT/KAPPA));
  }
  function normalizeLinalool(n){
    n = Math.max(0, Number(n) || 0);
    return clamp(Math.log(1 + n/KAPPA_N) / Math.log(1 + X_SAT/KAPPA_N));
  }
  function normalizeTotal(T){
    T = Math.max(0, Number(T) || 0);
    return clamp(Math.log(1 + T/KAPPA_T) / Math.log(1 + T_SAT/KAPPA_T));
  }

  // State-neutral midpoint for each terpene (mean across 5 canonical states).
  // Per BLEND doctrine ("UNKNOWN must never be treated as zero") this is the
  // baseline we fall back to when a terpene is absent from source data —
  // it keeps the vector from being falsely pulled toward CREATIVE/SOCIAL.
  var NEUTRAL = (function(){
    var acc = [0,0,0,0,0,0,0];
    var count = 0;
    Object.keys(STATES).forEach(function(k){
      STATES[k].forEach(function(v,i){ acc[i] += v; });
      count++;
    });
    return acc.map(function(v){ return v/count; });
  })();

  function normalize(rawTerps, opts){
    // rawTerps: { myrcene, caryophyllene, limonene, pinene, linalool, terpinolene, humulene }
    //           values are % w/w (0..~3). null/undefined = UNKNOWN per BLEND doctrine.
    // opts.explicitZero: when true, treat 0 as zero (user explicitly observed "not present")
    //                    when false (default), treat 0/null/undefined as UNKNOWN
    rawTerps = rawTerps || {};
    opts = opts || {};
    var explicitZero = !!opts.explicitZero;

    // Mask: 1 = known, 0 = UNKNOWN
    var mask = TERP_ORDER.map(function(terp){
      var v = rawTerps[terp];
      if (v == null) return 0;
      if (!explicitZero && Number(v) === 0) return 0;
      return 1;
    });

    // Build vector: known values get normalized, UNKNOWN uses state-neutral midpoint
    var vector = TERP_ORDER.map(function(terp, i){
      if (mask[i] === 0) return NEUTRAL[i];
      var rawV = Number(rawTerps[terp]) || 0;
      if (terp === 'linalool') return normalizeLinalool(rawV);
      return normalize1(rawV);
    });

    var knownCount = mask.reduce(function(a,b){ return a+b; }, 0);
    var totalRawKnown = TERP_ORDER.reduce(function(sum, terp, i){
      return mask[i] ? sum + (Number(rawTerps[terp])||0) : sum;
    }, 0);
    var T = knownCount > 0 ? normalizeTotal(totalRawKnown * (7/Math.max(1, knownCount))) : 0;

    // Confidence tier per BLEND evidence ladder
    var confidence;
    if (knownCount === 0) confidence = 'UNKNOWN';
    else if (knownCount >= 5) confidence = 'MEASURED';
    else if (knownCount >= 3) confidence = 'REPORTED';
    else confidence = 'ESTIMATED';

    return {
      vector: vector,
      mask: mask,
      knownCount: knownCount,
      confidence: confidence,
      T: T,
      totalRaw: totalRawKnown
    };
  }

  // ---- V1 LOCKED axes ------------------------------------------------------
  function axes(vector, Tprime){
    var m = vector[0], c = vector[1], l = vector[2], p = vector[3], n = vector[4], t = vector[5], h = vector[6];
    var T = Tprime != null ? Tprime : 0;

    // BODY (B)
    var B = 1.00*m + 0.70*n + 0.55*c + 0.35*h - 0.35*l - 0.30*t - 0.20*p;
    // HEAD (H)
    var H = 1.00*l + 0.80*p + 0.75*t - 0.45*m - 0.25*n - 0.10*c - 0.15*h;
    // DIRECTION = H - B
    var D = H - B;
    // EDGE (E)
    var E = 1.00*l + 0.85*p + 0.75*t - 1.00*n - 0.70*m - 0.35*c - 0.25*h;
    // CLARITY (Q)
    var Q = 1.00*p + 0.55*l + 0.25*t - 1.00*m - 0.80*n - 0.20*c - 0.10*h;
    // SIGNAL
    var I = (m + c + l + p + n + t + h) / 7;
    // VOLATILITY
    var V = clamp(0.45*l + 0.20*t + 0.20*p + 0.15*T);
    // SleepIndex (derived): m' * (0.6 + 0.4 * (n' + c')) - 0.3 * (l' + p' + t')
    var SleepIndex = m * (0.6 + 0.4 * (n + c)) - 0.3 * (l + p + t);

    return { B:B, H:H, D:D, E:E, Q:Q, I:I, V:V, SleepIndex:SleepIndex };
  }

  // ---- Dose sensitivity layer ---------------------------------------------
  function applyDose(axesObj, dose){
    var d = clamp(Number(dose) || 0);
    var V = axesObj.V;
    var M = 1 + 1.25 * Math.pow(d, 1.6) * V;
    return {
      E_dose: axesObj.E * M,
      Q_dose: axesObj.Q - 0.55 * Math.pow(d, 1.4) * V,
      D_dose: axesObj.D + 0.15 * Math.pow(d, 1.2) * V,
      M: M
    };
  }

  function readout(rawTerps, dose){
    var norm = normalize(rawTerps);
    var A = axes(norm.vector, norm.T);
    var dosed = applyDose(A, dose);
    // SleepIndex bands
    var sleepBand = 'unlikely to sedate';
    if (A.SleepIndex >= 0.60) sleepBand = 'knockout';
    else if (A.SleepIndex >= 0.30) sleepBand = 'sleepy';
    else if (A.SleepIndex >= 0.00) sleepBand = 'relaxed';
    return {
      vector: norm.vector,
      T: norm.T,
      totalRaw: norm.totalRaw,
      axes: A,
      dosed: dosed,
      sleepBand: sleepBand,
      closestState: closestState(norm.vector)
    };
  }

  // ---- Coverage / distance -------------------------------------------------
  function distance(vA, vB, mask){
    // If mask provided, only compare the dimensions marked known, with
    // normalization so a partially-known vector isn't artificially closer.
    if (mask && mask.length === vA.length){
      var sum = 0, cnt = 0;
      for (var i = 0; i < vA.length; i++){
        if (!mask[i]) continue;
        var d = vA[i] - vB[i];
        sum += d * d;
        cnt++;
      }
      if (cnt === 0) return Infinity; // nothing known => undefined distance
      // Scale the sum up by (total dims / known dims) to prevent artificial
      // closeness when only a few dims are known
      return Math.sqrt(sum * (vA.length / cnt));
    }
    var sum2 = 0;
    for (var j = 0; j < vA.length; j++){
      var dd = vA[j] - vB[j];
      sum2 += dd * dd;
    }
    return Math.sqrt(sum2);
  }
  function coverage(vector, stateName, mask){
    var s = STATES[String(stateName).toUpperCase()];
    if (!s) return 0;
    var d = distance(vector, s, mask);
    if (!isFinite(d)) return 0;
    return 1 / (1 + d);
  }
  function coverageBand(c){
    if (c >= 0.80) return 'strong';
    if (c >= 0.60) return 'moderate';
    if (c >= 0.40) return 'weak';
    return 'missing';
  }
  function allCoverage(vector, mask){
    var out = {};
    Object.keys(STATES).forEach(function(k){ out[k] = coverage(vector, k, mask); });
    return out;
  }
  function closestState(vector, mask){
    var best = null;
    Object.keys(STATES).forEach(function(k){
      var d = distance(vector, STATES[k], mask);
      if (!best || d < best.d) best = { state:k, d:d, coverage: 1/(1+d) };
    });
    return best;
  }

  // ---- Blend solver --------------------------------------------------------
  function blend(vA, vB, w){
    // w = weight for A (0..1), B gets (1-w)
    var out = [];
    for (var i = 0; i < vA.length; i++){
      out.push(w * vA[i] + (1 - w) * vB[i]);
    }
    return out;
  }
  function bestBlend(vA, vB, stateName, steps){
    // Search w in [0,1] in `steps` increments for minimum distance to state
    steps = steps || 21;
    var s = STATES[String(stateName).toUpperCase()];
    if (!s) return null;
    var best = null;
    for (var i = 0; i < steps; i++){
      var w = i / (steps - 1);
      var v = blend(vA, vB, w);
      var d = distance(v, s);
      if (!best || d < best.d) best = { w:w, vector:v, d:d, coverage: 1/(1+d) };
    }
    return best;
  }

  // ---- Catalog adapter: raw batch -> vector --------------------------------
  // Catalog entries from STRAIN_CATALOG carry batch.terps with keys like
  // { myrcene, caryophyllene, limonene, pinene, linalool, terpinolene, humulene }
  // or alpha-prefixed { aPinene, bPinene }. Normalize key names here.
  function terpsFromBatch(batch){
    if (!batch || !batch.terps) return null;
    var t = batch.terps;
    return {
      myrcene:       t.myrcene || 0,
      caryophyllene: t.caryophyllene || 0,
      limonene:      t.limonene || 0,
      pinene:        (t.pinene != null ? t.pinene : ((t.aPinene||0) + (t.bPinene||0))),
      linalool:      t.linalool || 0,
      terpinolene:   t.terpinolene || 0,
      humulene:      t.humulene || 0
    };
  }
  // Vector + confidence. Returns an object with .vector .mask .confidence
  // Callers that want just the vector can read .vector.
  function catalogToVector(catalogEntry){
    // MEASURED: VERIFIED entries with batch.terps carrying real % values
    if (catalogEntry.verified && catalogEntry.batch && catalogEntry.batch.terps){
      var raw = terpsFromBatch(catalogEntry.batch);
      var out = normalize(raw);
      // Promote or demote confidence based on how many terps were present in batch
      var confidence = catalogEntry.batch.source && catalogEntry.batch.source.indexOf('COA') >= 0
        ? (out.knownCount >= 5 ? 'MEASURED' : 'REPORTED')
        : (out.knownCount >= 5 ? 'REPORTED' : 'ESTIMATED');
      out.confidence = confidence;
      // Backward compat: callers that use the returned value directly as a vector
      // should still work (array-indexed access via .vector).
      out.vector.mask = out.mask;
      out.vector.confidence = confidence;
      return out.vector;
    }
    // ESTIMATED: non-verified entries with a ranked terps[] list.
    // Per BLEND doctrine: these are RANKED only, not measured. Fill the named
    // terps with their rank-estimated % and leave others UNKNOWN (not zero).
    var raw2 = {};
    (catalogEntry.terps || []).forEach(function(name, idx){
      var k = String(name).toLowerCase();
      if (k.indexOf('caryo') === 0) k = 'caryophyllene';
      // Dominant gets 0.9%, support 0.5%, trailing 0.3%
      var level = idx === 0 ? 0.9 : (idx === 1 ? 0.5 : 0.3);
      if (TERP_ORDER.indexOf(k) >= 0) raw2[k] = level;
    });
    var out2 = normalize(raw2);
    // Rank-only data = ESTIMATED tier at best
    out2.confidence = 'ESTIMATED';
    out2.vector.mask = out2.mask;
    out2.vector.confidence = 'ESTIMATED';
    return out2.vector;
  }
  // Convenience: returns a full {vector,mask,confidence} object
  function catalogToVectorFull(catalogEntry){
    var v = catalogToVector(catalogEntry);
    return { vector: v, mask: v.mask, confidence: v.confidence };
  }

  // ---- Kief Extension V1 (strain-separated kief as precision modifier) -----
  // X_total = alpha * X_flower + beta * (M_k * X_kief)
  // M_k = 3 (locked), beta in [0.03, 0.10] recommended
  // alpha + beta = 1 (normalization so output stays in same space)
  function applyKief(flowerVec, kiefVec, beta){
    beta = Math.max(0, Math.min(0.10, Number(beta) || 0));
    if (!kiefVec || !flowerVec || beta === 0) return flowerVec.slice();
    var M_k = 3;
    var alpha = 1 - beta;
    var out = [];
    for (var i = 0; i < flowerVec.length; i++){
      var v = alpha * flowerVec[i] + beta * (M_k * kiefVec[i]);
      out.push(Math.max(0, Math.min(1, v)));  // clamp to unit cube
    }
    return out;
  }

  // Booster class (from Kief Extension doctrine) -> suggested kief for a target state
  var KIEF_BOOSTERS = {
    SLEEP:    { primary:['myrcene','caryophyllene','linalool'] },
    BODY:     { primary:['myrcene','caryophyllene','humulene'] },
    CALM:     { primary:['linalool','caryophyllene','myrcene'] },
    SOCIAL:   { primary:['limonene','pinene','caryophyllene'] },
    CREATIVE: { primary:['terpinolene','limonene','pinene'] }
  };

  window.LS_STATE_ENGINE = {
    TERP_ORDER: TERP_ORDER,
    STATES: STATES,
    NEUTRAL: NEUTRAL,
    KIEF_BOOSTERS: KIEF_BOOSTERS,
    EVIDENCE_TIERS: ['MEASURED','REPORTED','ESTIMATED','UNKNOWN'],
    WHIFF_LEVEL_TO_PCT: WHIFF_LEVEL_TO_PCT,
    normalize: normalize,
    normalize1: normalize1,
    normalizeLinalool: normalizeLinalool,
    normalizeTotal: normalizeTotal,
    axes: axes,
    applyDose: applyDose,
    readout: readout,
    coverage: coverage,
    coverageBand: coverageBand,
    allCoverage: allCoverage,
    closestState: closestState,
    distance: distance,
    blend: blend,
    bestBlend: bestBlend,
    catalogToVector: catalogToVector,
    catalogToVectorFull: catalogToVectorFull,
    terpsFromBatch: terpsFromBatch,
    applyKief: applyKief
  };
})();
