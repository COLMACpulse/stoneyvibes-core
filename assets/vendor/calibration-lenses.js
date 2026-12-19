/* LIFTED STATES — CALIBRATION LENSES v1.2
 * Author: Brendan (Col) — ported from CALIBRATION_LENSES_Kit_v1.2 engine.js
 *
 * Architecture doctrine:
 *   LIFTED STATES records personal observations
 *   CALIBRATION LENSES compares observations against configurable
 *   personal preferences (rubrics). IRON BLOOM and HOLD FAST are
 *   frozen example lenses — they are configurations, not engines.
 *
 * Status: FROZEN at v1.2 per the archive manifest.
 *
 * Exposes:
 *   window.LS_LENSES.evaluate(observation, rubric) -> result
 *   window.LS_LENSES.LENSES.IRON_BLOOM
 *   window.LS_LENSES.LENSES.HOLD_FAST
 *   window.LS_LENSES.inferObservationFromCatalog(catalogEntry) -> stub observation
 */
(function(){
  'use strict';

  function clamp(x, lo, hi){ return Math.max(lo, Math.min(hi, x)); }
  function scaleScore(v, min, max){
    if (min == null) min = 1; if (max == null) max = 5;
    var x = clamp(Number(v), min, max);
    return (x - min) / (max - min);
  }
  function enumScore(label){
    switch(String(label||'').toUpperCase()){
      case 'PASS': return 1.0;
      case 'CAUTION': return 0.6;
      case 'FAIL': return 0.0;
      default: return 0.0;
    }
  }

  function evaluate(observation, rubric){
    var o = observation || {};
    var r = rubric || {};

    // 1) Auto-cull flags
    var flags = o.autoCullFlags || {};
    var tripped = (r.autoCullFlags || []).filter(function(k){ return Boolean(flags[k]); });
    if (tripped.length){
      return {
        ok:false, keeper:false, reason:'AUTO-CULL',
        trippedFlags:tripped, failedGates:[],
        explanations: tripped.map(function(f){ return { gate:'flag:'+f, message:'AUTO-CULL FLAG: '+f }; }),
        score:0, index:0
      };
    }

    // 2) Gates
    var failedGates = [];
    var explanations = [];
    var gates = r.gates || {};
    function fail(key, msg){ failedGates.push(msg); explanations.push({ gate:key, message:msg }); }

    Object.keys(gates).forEach(function(key){
      var spec = gates[key];
      var t = spec.type;
      if (t === 'boolean'){
        if (!Boolean(o[key])) fail(key, spec.failMessage || ('FAIL: '+key));
      } else if (t === 'enum'){
        var val = String(o[key]||'').toUpperCase();
        if (val === 'FAIL' || (spec.enum && spec.enum.indexOf(val) < 0)) fail(key, spec.failMessage || ('FAIL: '+key));
      } else if (t === 'numeric_min'){
        var v = Number(o[key]);
        if (!(v >= Number(spec.min))) fail(key, spec.failMessage || ('FAIL: '+key+' < '+spec.min));
      }
    });

    if (failedGates.length){
      return { ok:false, keeper:false, reason:'FAILED_GATES', trippedFlags:[], failedGates:failedGates, explanations:explanations, score:0, index:0 };
    }

    // 3) Weighted score
    var w = r.weights || {};
    var score = 0;
    var totalW = 0;
    Object.keys(w).forEach(function(key){
      var weight = Number(w[key]) || 0;
      totalW += weight;
      var contrib = 0;
      if (key === 'structure'){
        var s1 = o.leafFrameDiscipline ? 1 : 0;
        var s2 = o.flowerDensityIntegrity ? 1 : 0;
        contrib = (s1 + s2) / 2;
      } else if (gates[key] && gates[key].type === 'numeric_min'){
        var scaleSpec = (r.scales || {})[key] || { min:1, max:5 };
        contrib = scaleScore(o[key], scaleSpec.min, scaleSpec.max);
      } else if (gates[key] && gates[key].type === 'enum'){
        contrib = enumScore(o[key]);
      } else if (gates[key] && gates[key].type === 'boolean'){
        contrib = o[key] ? 1 : 0;
      }
      score += weight * contrib;
    });
    var normalizedScore = totalW > 0 ? score / totalW : 0;

    return {
      ok: true,
      keeper: true,
      reason: 'KEEPER',
      trippedFlags: [],
      failedGates: [],
      explanations: [{ gate:'keeper', message:'PASSED ALL GATES' }],
      score: Math.round(normalizedScore * 1000) / 1000,
      index: Math.round(normalizedScore * 100)
    };
  }

  // ---- Frozen rubrics ------------------------------------------------------
  var IRON_BLOOM = {
    id: 'iron-bloom',
    version: '1.0',
    lane: 'Heavy / Decisive / One-Hitter-Quitter',
    ethos: 'Maximum force, minimum confusion.',
    gates: {
      leafFrameDiscipline:   { type:'boolean', failMessage:'FAIL: leaf/frame discipline' },
      flowerDensityIntegrity:{ type:'boolean', failMessage:'FAIL: flower density integrity' },
      aromaFirst:            { type:'enum', enum:['PASS','CAUTION','FAIL'], failMessage:'FAIL: aroma first nose' },
      aromaSecond:           { type:'enum', enum:['PASS','FAIL'], failMessage:'FAIL: aroma second nose' },
      onsetSpeed:            { type:'boolean', failMessage:'FAIL: onset speed' },
      redoseResistance:      { type:'boolean', failMessage:'FAIL: redose resistance' },
      pauseTest:             { type:'boolean', failMessage:'FAIL: pause test (final gate)' },
      bodyAuthority:         { type:'numeric_min', min:4, failMessage:'FAIL: body authority < 4' },
      mentalCompression:     { type:'numeric_min', min:4, failMessage:'FAIL: mental compression < 4' }
    },
    scales: {
      bodyAuthority:     { min:1, max:5, label:'Body authority (gravity)' },
      mentalCompression: { min:1, max:5, label:'Mental compression (signal)' }
    },
    weights: {
      structure: 0.15, aromaFirst: 0.10, aromaSecond: 0.10,
      bodyAuthority: 0.35, mentalCompression: 0.30
    },
    autoCullFlags: ['anxietyUrgency','mentalFog','chatterGoofy','redosePull','timeSlipSloppy'],
    terpeneDoctrine: {
      spine: ['caryophyllene','myrcene','pinene'],
      trace: ['limonene','humulene'],
      hardNo: ['candy dominance','loud novelty profiles','sloppy euphoria']
    }
  };

  var HOLD_FAST = {
    id: 'hold-fast',
    version: '1.0',
    lane: 'Regulated / Build / Steady',
    ethos: 'Stay steady under load. Calm power. No bullshit.',
    gates: {
      aromaIntegrity:  { type:'enum', enum:['PASS','CAUTION','FAIL'], failMessage:'FAIL: aroma integrity' },
      calmOnset:       { type:'boolean', failMessage:'FAIL: calm onset' },
      anxietyAbsent:   { type:'boolean', failMessage:'FAIL: anxiety present' },
      sedationAbsent:  { type:'boolean', failMessage:'FAIL: sedation present' },
      functionIntact:  { type:'boolean', failMessage:'FAIL: function not intact' },
      clarity:         { type:'numeric_min', min:4, failMessage:'FAIL: clarity < 4' },
      calmRegulation:  { type:'numeric_min', min:4, failMessage:'FAIL: calm regulation < 4' },
      bodySteadiness:  { type:'numeric_min', min:3, failMessage:'FAIL: body steadiness < 3' }
    },
    scales: {
      clarity:        { min:1, max:5, label:'Clarity (signal)' },
      calmRegulation: { min:1, max:5, label:'Calm regulation (no spike)' },
      bodySteadiness: { min:1, max:5, label:'Body steadiness (grounded, not heavy)' }
    },
    weights: {
      aromaIntegrity: 0.10, clarity: 0.35, calmRegulation: 0.35, bodySteadiness: 0.20
    },
    autoCullFlags: ['anxietyUrgency','fogHeavyHead','sedationDefault','scatterTaskSwitching'],
    terpeneDoctrine: {
      spine: ['caryophyllene','pinene'],
      support: ['limonene','linalool'],
      hardNo: ['candy dominance','fog-forward heaviness','racey edges']
    }
  };

  // ---- Observation inference from catalog ----------------------------------
  // Attempt to synthesize an observation from the catalog entry's state-engine
  // readout. UNKNOWN fields remain UNKNOWN per BLEND doctrine.
  function inferObservationFromCatalog(catalogEntry){
    var obs = { autoCullFlags: {} };
    var engine = window.LS_STATE_ENGINE;
    if (!engine || !catalogEntry) return obs;
    try {
      var full = engine.catalogToVectorFull(catalogEntry);
      var vec = full.vector;
      var axes = engine.axes(vec);
      var covs = engine.allCoverage(vec);

      // Body authority: scale BODY coverage to 1-5
      obs.bodyAuthority = 1 + Math.round(clamp(covs.BODY, 0, 1) * 4);
      // Mental compression: inverse of Edge, scaled
      obs.mentalCompression = 1 + Math.round(clamp(1 - axes.E, 0, 1) * 4);
      // Clarity: Q axis scaled
      obs.clarity = 1 + Math.round(clamp((axes.Q + 1) / 2, 0, 1) * 4);
      // Calm regulation: CALM coverage
      obs.calmRegulation = 1 + Math.round(clamp(covs.CALM, 0, 1) * 4);
      // Body steadiness: BODY coverage
      obs.bodySteadiness = 1 + Math.round(clamp(covs.BODY, 0, 1) * 4);

      // Aroma — use terpene keyboard archetype
      var tk = window.LS_TERPENE_KEYBOARD;
      var arch = tk ? tk.archetypeFor(catalogEntry) : null;
      if (arch){
        if (arch.color === 'YELLOW') obs.aromaFirst = 'CAUTION';
        else if (arch.color === 'ORANGE') obs.aromaFirst = 'CAUTION';
        else obs.aromaFirst = 'PASS';
        obs.aromaSecond = obs.aromaFirst === 'PASS' ? 'PASS' : 'PASS';
        obs.aromaIntegrity = obs.aromaFirst;
      } else {
        obs.aromaFirst = 'CAUTION';
        obs.aromaSecond = 'PASS';
        obs.aromaIntegrity = 'CAUTION';
      }

      // Structural signals (defaults for inferred obs)
      obs.leafFrameDiscipline = true;
      obs.flowerDensityIntegrity = true;

      // Behavioral gates inferred from state engine
      obs.calmOnset = covs.CALM >= 0.6 || covs.SLEEP >= 0.5;
      obs.anxietyAbsent = axes.E < 0.4;     // low Edge = low anxiety risk
      obs.sedationAbsent = covs.SLEEP < 0.7;
      obs.functionIntact = axes.Q > -0.3;   // Clarity above threshold
      obs.onsetSpeed = axes.V < 0.5;        // not too volatile
      obs.redoseResistance = covs.SLEEP > 0.55 || covs.BODY > 0.6;
      obs.pauseTest = covs.SLEEP > 0.5 || covs.CALM > 0.6;

      // Auto-cull flags — derive from edge signals
      if (axes.E > 0.5) obs.autoCullFlags.anxietyUrgency = true;
      if (axes.Q < -0.5) obs.autoCullFlags.fogHeavyHead = true;
      if (covs.SLEEP > 0.85) obs.autoCullFlags.sedationDefault = true;

      // Attach confidence from the state engine
      obs._confidence = full.confidence;
      obs._inferred = true;  // flag to show "inferred observation, not user-reported"
    } catch(e){}
    return obs;
  }

  window.LS_LENSES = {
    evaluate: evaluate,
    inferObservationFromCatalog: inferObservationFromCatalog,
    LENSES: {
      IRON_BLOOM: IRON_BLOOM,
      HOLD_FAST: HOLD_FAST
    }
  };
})();
