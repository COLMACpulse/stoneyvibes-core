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

  function normalize(rawTerps){
    // rawTerps: { myrcene, caryophyllene, limonene, pinene, linalool, terpinolene, humulene }
    //           values are % w/w (0..~3). Returns normalized vector [m',c',l',p',n',t',h'] + T'
    rawTerps = rawTerps || {};
    var m = normalize1(rawTerps.myrcene);
    var c = normalize1(rawTerps.caryophyllene);
    var l = normalize1(rawTerps.limonene);
    var p = normalize1(rawTerps.pinene);
    var n = normalizeLinalool(rawTerps.linalool);
    var t = normalize1(rawTerps.terpinolene);
    var h = normalize1(rawTerps.humulene);
    var totalRaw = (Number(rawTerps.myrcene)||0) + (Number(rawTerps.caryophyllene)||0) +
                   (Number(rawTerps.limonene)||0) + (Number(rawTerps.pinene)||0) +
                   (Number(rawTerps.linalool)||0) + (Number(rawTerps.terpinolene)||0) +
                   (Number(rawTerps.humulene)||0);
    var T = normalizeTotal(totalRaw);
    return { vector:[m,c,l,p,n,t,h], T:T, totalRaw:totalRaw };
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
  function distance(vA, vB){
    var sum = 0;
    for (var i = 0; i < vA.length; i++){
      var d = vA[i] - vB[i];
      sum += d * d;
    }
    return Math.sqrt(sum);
  }
  function coverage(vector, stateName){
    var s = STATES[String(stateName).toUpperCase()];
    if (!s) return 0;
    var d = distance(vector, s);
    return 1 / (1 + d);
  }
  function coverageBand(c){
    if (c >= 0.80) return 'strong';
    if (c >= 0.60) return 'moderate';
    if (c >= 0.40) return 'weak';
    return 'missing';
  }
  function allCoverage(vector){
    var out = {};
    Object.keys(STATES).forEach(function(k){ out[k] = coverage(vector, k); });
    return out;
  }
  function closestState(vector){
    var best = null;
    Object.keys(STATES).forEach(function(k){
      var d = distance(vector, STATES[k]);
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
  function catalogToVector(catalogEntry){
    // Verified entries: use batch %. Non-verified: fallback to presence vector built
    // from the terps[] array (rough ternary indicator).
    if (catalogEntry.verified && catalogEntry.batch && catalogEntry.batch.terps){
      var raw = terpsFromBatch(catalogEntry.batch);
      return normalize(raw).vector;
    }
    // Presence fallback: each listed terp = 0.6% (midrange), unlisted = 0
    var raw2 = { myrcene:0, caryophyllene:0, limonene:0, pinene:0, linalool:0, terpinolene:0, humulene:0 };
    (catalogEntry.terps || []).forEach(function(name, idx){
      var k = String(name).toLowerCase();
      // Dominant gets 0.9, support 0.5, trailing 0.3
      var level = idx === 0 ? 0.9 : (idx === 1 ? 0.5 : 0.3);
      if (raw2.hasOwnProperty(k)) raw2[k] = level;
      else if (k === 'caryophyllene' || k.indexOf('caryo') === 0) raw2.caryophyllene = level;
    });
    return normalize(raw2).vector;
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
    KIEF_BOOSTERS: KIEF_BOOSTERS,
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
    terpsFromBatch: terpsFromBatch,
    applyKief: applyKief
  };
})();
