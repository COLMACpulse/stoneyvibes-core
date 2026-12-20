export const dimensions = ['aromaPreference', 'bodyComfort', 'mentalClarity', 'calm', 'creativeSatisfaction', 'overallComfort'];
export function evaluate(p, rows) {
    if (!p.id || !p.name || !rows.length)
        throw Error('Profile and observations required');
    if (new Set(rows.map(r => r.id)).size !== rows.length || rows.some(r => !r.id || !r.sampleId || r.sampleId !== rows[0].sampleId))
        throw Error('Use unique observations from one sample');
    const valid = (x) => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 10;
    for (const r of rows) {
        if (!r.values || !(r.adverse === null || (Array.isArray(r.adverse) && r.adverse.every(x => typeof x === 'string'))))
            throw Error('Invalid observation');
        for (const x of Object.values(r.values))
            if (!valid(x))
                throw Error('Invalid observation value');
    }
    let total = 0, covered = 0, match = 0, repeatWeight = 0, dispersion = 0;
    const details = [];
    for (const d of dimensions) {
        const w = p.weights[d] ?? 0, t = p.targets[d];
        if (!valid(w))
            throw Error('Invalid weight');
        if (!w)
            continue;
        if (!valid(t))
            throw Error('Invalid target');
        total += w;
        const xs = rows.map(r => r.values[d]).filter(valid);
        const n = xs.length;
        const c = n / rows.length;
        covered += w * c;
        const a = n ? xs.reduce((s, x) => s + 1 - Math.abs(x - t) / 10, 0) / n : null;
        if (a !== null)
            match += w * c * a;
        const mean = n ? xs.reduce((s, x) => s + x, 0) / n : 0;
        const sd = n > 1 ? Math.sqrt(xs.reduce((s, x) => s + (x - mean) ** 2, 0) / n) : null;
        if (sd !== null) {
            repeatWeight += w * c;
            dispersion += w * c * sd / 5;
        }
        details.push({ dimension: d, target: t, observed: n, affinity: a, mean: n ? mean : null, sd });
    }
    if (!total)
        throw Error('At least one positive weight required');
    const adverse = rows.flatMap(r => (r.adverse ?? []).map(message => ({ observationId: r.id, message })));
    const pct = (x) => Math.round(1000 * x) / 10;
    return { profileId: p.id, sampleId: rows[0].sampleId, affinity: covered ? pct(match / covered) : null, coverage: pct(covered / total), consistency: repeatWeight ? pct(1 - dispersion / repeatWeight) : null, repeatCoverage: pct(repeatWeight / total), observations: rows.length, adverse, adverseUnknown: rows.filter(r => r.adverse === null).length, details };
}
