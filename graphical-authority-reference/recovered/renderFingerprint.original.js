function renderFingerprint(values) {
  if (!Array.isArray(values) || values.length < 3) return '';

  const uplift = Math.max(0, Math.min(100, Number(values[0]) || 0));
  const calm = Math.max(0, Math.min(100, Number(values[1]) || 0));
  const sed = Math.max(0, Math.min(100, Number(values[2]) || 0));
  const clarity = Math.max(0, Math.min(100, Number(values[3]) || 0));
  const steady = Math.max(0, Math.min(100, Number(values[4]) || 0));

  const s = 80;
  const pad = 10;
  const top = { x: 40, y: pad + 2 };
  const left = { x: pad + 4, y: 68 };
  const right = { x: 66, y: 68 };
  const centroid = { x: (top.x + left.x + right.x) / 3, y: (top.y + left.y + right.y) / 3 };

  const sum = Math.max(1, uplift + calm + sed);
  const wu = uplift / sum;
  const wc = calm / sum;
  const ws = sed / sum;

  const bary = {
    x: (top.x * wu) + (left.x * wc) + (right.x * ws),
    y: (top.y * wu) + (left.y * wc) + (right.y * ws)
  };

  const presence = Math.max(0, Math.min(1, sum / 300));
  const dominance = Math.max(0, Math.min(1, (Math.max(uplift, calm, sed) - Math.min(uplift, calm, sed)) / 100));
  const stretch = Math.max(0.86, Math.min(1.28, 0.62 + (presence * 1.05) + (dominance * 0.52)));

  const point = {
    x: centroid.x + ((bary.x - centroid.x) * stretch),
    y: centroid.y + ((bary.y - centroid.y) * stretch)
  };

  return `
    <svg class="visualDisc" viewBox="0 0 80 80" width="80" height="80" aria-label="Blend triangle position" role="img">
      <rect x="1" y="1" width="78" height="78" rx="18" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.10)" stroke-width="1"/>
      <polygon points="${top.x},${top.y} ${left.x},${left.y} ${right.x},${right.y}" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.26)" stroke-width="1.4"/>
      <line x1="${top.x}" y1="${top.y}" x2="${centroid.x}" y2="${centroid.y}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
      <line x1="${left.x}" y1="${left.y}" x2="${centroid.x}" y2="${centroid.y}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
      <line x1="${right.x}" y1="${right.y}" x2="${centroid.x}" y2="${centroid.y}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
      <circle cx="${centroid.x}" cy="${centroid.y}" r="3.4" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
      <line x1="${point.x}" y1="${point.y}" x2="${top.x}" y2="${top.y}" stroke="rgba(255,214,74,0.20)" stroke-width="1"/>
      <line x1="${point.x}" y1="${point.y}" x2="${left.x}" y2="${left.y}" stroke="rgba(124,196,255,0.20)" stroke-width="1"/>
      <line x1="${point.x}" y1="${point.y}" x2="${right.x}" y2="${right.y}" stroke="rgba(168,112,255,0.20)" stroke-width="1"/>
      <circle cx="${point.x}" cy="${point.y}" r="${5.1 + (steady * 0.01)}" fill="rgba(255,255,255,0.10)"/>
      <circle cx="${point.x}" cy="${point.y}" r="${3.1 + (clarity * 0.012)}" fill="rgba(255,255,255,0.96)" stroke="rgba(20,22,26,0.70)" stroke-width="1.1"/>
      <circle cx="${point.x}" cy="${point.y}" r="${5.0 + (clarity * 0.012)}" fill="none" stroke="rgba(255,255,255,${0.12 + clarity/700})" stroke-width="1"/>
      <circle cx="${top.x}" cy="${top.y}" r="2.4" fill="rgba(255,214,74,0.95)"/>
      <circle cx="${left.x}" cy="${left.y}" r="2.4" fill="rgba(124,196,255,0.95)"/>
      <circle cx="${right.x}" cy="${right.y}" r="2.4" fill="rgba(168,112,255,0.95)"/>
    </svg>
  `;
}

