/* STONEYVIBES — Edible State Engine v0.1
 * Author: Brendan (Col) — ported from edible-state-engine.js (ESM)
 * Exposed as window.EDIBLE_STATE_ENGINE.scoreEdibleState
 * Heuristic / user-calibrated / no fake precision
 */
(function(){
  'use strict';

  var DEFAULT_USER_MODIFIERS = { creative: 1.0, steady: 1.0, sleep: 1.0, fog: 1.0 };

  function clamp(value, min, max){ if (min==null) min=0; if (max==null) max=1; return Math.max(min, Math.min(max, value)); }
  function round(value, places){ if (places==null) places=3; var p = Math.pow(10, places); return Math.round(value * p) / p; }

  function getDeliveryBias(delivery){
    switch (String(delivery||'').toLowerCase()){
      case 'fast':
      case 'nano':
      case 'sublingual':
        return 0.15;
      case 'heavy':
      case 'traditional':
      case 'baked':
        return 0.85;
      case 'standard':
      default:
        return 0.50;
    }
  }

  function normalizeFormula(formula){
    formula = formula || {};
    var thcMg = Number(formula.thcMg || 0);
    var cbdMg = Number(formula.cbdMg || 0);
    var cbgMg = Number(formula.cbgMg || 0);
    var cbnMg = Number(formula.cbnMg || 0);

    var terpenes = formula.terpenes || {};
    var lim = clamp(Number(terpenes.limonene || 0));
    var pin = clamp(Number(terpenes.pinene || 0));
    var myr = clamp(Number(terpenes.myrcene || 0));
    var lin = clamp(Number(terpenes.linalool || 0));
    var car = clamp(Number(terpenes.caryophyllene || 0));

    var iThc = clamp(thcMg / 5.0);
    var sCbd = clamp(cbdMg / 2.0);
    var sCbg = clamp(cbgMg / 2.0);
    var sCbn = clamp(cbnMg / 2.0);

    var deliveryBias = getDeliveryBias(formula.delivery);

    var uplift = 0.65 * lim + 0.35 * pin;
    var calm = 0.55 * lin + 0.45 * car;
    var sed = 0.75 * myr + 0.25 * lin;
    var clear = 0.70 * pin + 0.30 * lim;

    return {
      raw: { thcMg: thcMg, cbdMg: cbdMg, cbgMg: cbgMg, cbnMg: cbnMg, lim: lim, pin: pin, myr: myr, lin: lin, car: car, delivery: formula.delivery || 'standard' },
      normalized: { iThc: iThc, sCbd: sCbd, sCbg: sCbg, sCbn: sCbn, uplift: uplift, calm: calm, sed: sed, clear: clear, deliveryBias: deliveryBias }
    };
  }

  function computeBaseScores(n){
    var iThc = n.iThc, sCbd = n.sCbd, sCbg = n.sCbg, sCbn = n.sCbn, uplift = n.uplift, calm = n.calm, sed = n.sed, clear = n.clear, deliveryBias = n.deliveryBias;

    var creative = 0.30*iThc + 0.25*uplift + 0.20*clear + 0.15*sCbg + 0.05*sCbd - 0.20*sed - 0.15*deliveryBias;
    var steady   = 0.22*iThc + 0.22*sCbd + 0.12*sCbg + 0.20*calm + 0.10*(n.car||0) + 0.05*clear - 0.10*sed - 0.08*deliveryBias;
    var sleep    = 0.20*iThc + 0.30*sCbn + 0.25*sed + 0.10*calm + 0.10*deliveryBias - 0.10*clear;
    var fog      = 0.35*iThc + 0.25*sed + 0.15*deliveryBias + 0.10*sleep + 0.05*sCbn - 0.10*clear - 0.05*sCbg;

    return { creative: creative, steady: steady, sleep: sleep, fog: fog };
  }

  function applyGuardrails(scores, raw){
    var adjusted = { creative: scores.creative, steady: scores.steady, sleep: scores.sleep, fog: scores.fog };
    var notes = [];
    if (raw.thcMg > 5){ adjusted.creative -= 0.15; adjusted.fog += 0.20; notes.push('THC above creative ceiling'); }
    if (raw.cbnMg > 0.5){ adjusted.creative -= 0.12; adjusted.sleep += 0.18; adjusted.fog += 0.08; notes.push('CBN shifts toward sleep'); }
    if (raw.myr > 0.45){ adjusted.creative -= 0.10; adjusted.fog += 0.12; notes.push('High myrcene drift risk'); }
    return { scores: adjusted, notes: notes };
  }

  function applyUserModifiers(scores, userModifiers){
    userModifiers = userModifiers || {};
    var m = {
      creative: userModifiers.creative != null ? userModifiers.creative : DEFAULT_USER_MODIFIERS.creative,
      steady:   userModifiers.steady   != null ? userModifiers.steady   : DEFAULT_USER_MODIFIERS.steady,
      sleep:    userModifiers.sleep    != null ? userModifiers.sleep    : DEFAULT_USER_MODIFIERS.sleep,
      fog:      userModifiers.fog      != null ? userModifiers.fog      : DEFAULT_USER_MODIFIERS.fog
    };
    return {
      creative: scores.creative * m.creative,
      steady:   scores.steady   * m.steady,
      sleep:    scores.sleep    * m.sleep,
      fog:      scores.fog      * m.fog
    };
  }

  function clampScores(scores){
    return { creative: clamp(scores.creative), steady: clamp(scores.steady), sleep: clamp(scores.sleep), fog: clamp(scores.fog) };
  }

  function computeTargetMatch(targetState, scores){
    var t = String(targetState || 'creative').toLowerCase();
    switch (t){
      case 'steady':
        return 1.00*scores.steady + 0.25*scores.creative - 0.40*scores.sleep - 0.50*scores.fog;
      case 'sleep':
        return 1.00*scores.sleep + 0.20*scores.steady - 0.35*scores.creative - 0.25*scores.fog;
      case 'creative':
      default:
        return 1.00*scores.creative + 0.35*scores.steady - 0.65*scores.sleep - 0.85*scores.fog;
    }
  }

  function toPercent01(value){ return Math.round(clamp(value) * 100); }

  function describeLikelyFeel(scores){
    var tags = [];
    if (scores.creative >= 0.65) tags.push('idea-friendly');
    if (scores.creative >= 0.50 && scores.fog < 0.40) tags.push('uplifted');
    if (scores.steady   >= 0.55) tags.push('stable');
    if (scores.sleep    >= 0.55) tags.push('sleep-biased');
    if (scores.fog      >= 0.50) tags.push('fog risk');
    if (scores.fog < 0.30 && scores.sleep < 0.35) tags.push('low body drag');
    if (scores.sleep < 0.25 && scores.creative > 0.45) tags.push('usable headspace');
    return tags.slice(0, 4);
  }

  function explainWhy(raw, n, scores, guardrailNotes){
    var reasons = [];
    if (raw.thcMg <= 5) reasons.push('low THC lane preserved');
    if (n.uplift >= 0.55) reasons.push('strong limonene/pinene uplift support');
    if (n.clear  >= 0.55) reasons.push('clarity-leaning terpene profile');
    if (raw.cbgMg > 0)   reasons.push('CBG-assisted clarity support');
    if (raw.cbdMg > 0)   reasons.push('CBD smoothing layer present');
    if (n.deliveryBias <= 0.2) reasons.push('fast delivery reduces edible heaviness');
    if (scores.sleep >= 0.5) reasons.push('sleep pressure is elevated');
    if (scores.fog   >= 0.5) reasons.push('fog/body drag risk is elevated');
    return reasons.concat(guardrailNotes || []);
  }

  function scoreEdibleState(input){
    input = input || {};
    var targetState = input.targetState || 'creative';
    var formula = input.formula || {};
    var userModifiers = input.userModifiers || DEFAULT_USER_MODIFIERS;

    var n = normalizeFormula(formula);
    n.normalized.car = n.raw.car;  // steady equation references caryophyllene directly

    var baseScores = computeBaseScores(n.normalized);
    var guarded = applyGuardrails(baseScores, n.raw);
    var userScores = applyUserModifiers(guarded.scores, userModifiers);
    var finalScores = clampScores(userScores);

    var matchRaw = computeTargetMatch(targetState, finalScores);
    var match = toPercent01((matchRaw + 1) / 2);
    var driftRisk = toPercent01(0.6 * finalScores.fog + 0.4 * finalScores.sleep);
    var bodyHeaviness = toPercent01(0.65 * finalScores.sleep + 0.35 * n.normalized.deliveryBias);

    return {
      targetState: targetState,
      match: match,
      driftRisk: driftRisk,
      bodyHeaviness: bodyHeaviness,
      scores: {
        creative: round(finalScores.creative),
        steady:   round(finalScores.steady),
        sleep:    round(finalScores.sleep),
        fog:      round(finalScores.fog)
      },
      normalized: {
        iThc: round(n.normalized.iThc),
        sCbd: round(n.normalized.sCbd),
        sCbg: round(n.normalized.sCbg),
        sCbn: round(n.normalized.sCbn),
        uplift: round(n.normalized.uplift),
        calm: round(n.normalized.calm),
        sed: round(n.normalized.sed),
        clear: round(n.normalized.clear),
        deliveryBias: round(n.normalized.deliveryBias)
      },
      likelyFeel: describeLikelyFeel(finalScores),
      reasons: explainWhy(n.raw, n.normalized, finalScores, guarded.notes)
    };
  }

  window.EDIBLE_STATE_ENGINE = { scoreEdibleState: scoreEdibleState };
})();
