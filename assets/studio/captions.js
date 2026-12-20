// Lay out crisp, readable Thai subtitles per recorded line (V6).
// Splits long lines on [marker] beats, natural Thai clauses (spaces), and word boundaries,
// keeping each subtitle card concise (default 1 line in 16:9, <=2 balanced lines in 9:16)
// and snapping card changes onto natural speech pauses from levels.json.
const fs = require('fs');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
GlobalFonts.registerFromPath('Mitr-Medium.ttf', 'Dialog');
const context = createCanvas(1, 1).getContext('2d');
context.font = '27px Dialog';

const job = JSON.parse(fs.readFileSync('story.json', 'utf8').replace(/^\uFEFF/, ''));
const style = job.captionStyle || {};
const isPortrait = job.aspect === '9:16';
const maxWidth = style.maxWidth ?? (isPortrait ? 404 : 660);
const hardWidth = isPortrait ? 444 : 820;
const maxRows = style.maxRows ?? (isPortrait ? 2 : 1);
const maxCardChars = style.maxCardChars ?? (isPortrait ? 32 : 38);
const minCardFrames = style.minFrames ?? 36; // >= 0.6s per card

const words = new Intl.Segmenter('th', { granularity: 'word' });
const glyphs = new Intl.Segmenter('th', { granularity: 'grapheme' });

const measure = text => context.measureText(text).width;
const fits = (text, lim = maxWidth) => measure(text) <= lim;
// Count visible Thai base characters (excluding combining vowels/tone marks & spaces)
const baseChars = text => text.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e\s]/g, '').length;
const weight = text => Math.max(1, [...glyphs.segment(text.replace(/\s/g, ''))].length);

function wrapGreedy(text, lim = maxWidth) {
  const rows = [];
  for (const paragraph of text.split('\n')) {
    let row = '';
    function append(part) {
      if (row && !fits(row + part, lim)) {
        rows.push(row.trim());
        row = '';
      }
      row += part;
    }
    for (const { segment } of words.segment(paragraph)) {
      if (fits(segment, lim)) append(segment);
      else for (const glyph of glyphs.segment(segment)) append(glyph.segment);
    }
    if (row.trim()) rows.push(row.trim());
  }
  return rows.filter(Boolean);
}

// Balanced 2-line wrap so line 1 & line 2 have even widths (no 1-word orphans).
function wrapBalanced(text, lim = maxWidth, forceSplit = false) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (!forceSplit && fits(clean, lim)) return [clean];
  const tokens = [...words.segment(clean)].map(s => s.segment);
  let best = null;
  let bestDiff = Infinity;
  let left = '';
  for (let i = 0; i < tokens.length - 1; i++) {
    left += tokens[i];
    const l = left.trim();
    const r = tokens.slice(i + 1).join('').trim();
    if (!l || !r) continue;
    const lw = measure(l), rw = measure(r);
    if (lw <= lim && rw <= lim) {
      // Slight preference for splitting on a space (clause boundary)
      const clauseBonus = tokens[i].trim() === '' || tokens[i + 1].trim() === '' ? -45 : 0;
      const score = Math.abs(lw - rw) + clauseBonus;
      if (score < bestDiff) {
        bestDiff = score;
        best = [l, r];
      }
    }
  }
  return best || wrapGreedy(clean, lim);
}

// Split an overly long single clause into balanced concise chunks at Thai word boundaries.
function splitLongClause(clause, lim = maxWidth) {
  const clean = clause.trim();
  if (!clean) return [];
  // If 2 balanced chunks fit cleanly, always prefer an even split over greedy (prevents 1-word tails like "ฟ้า").
  if (baseChars(clean) <= maxCardChars * 2) {
    const bal = wrapBalanced(clean, lim, true);
    if (bal.length === 2 && baseChars(bal[0]) <= maxCardChars && baseChars(bal[1]) <= maxCardChars) {
      return bal;
    }
  }
  const tokens = [...words.segment(clean)].map(s => s.segment);
  const chunks = [];
  let cur = '';
  for (const tok of tokens) {
    const next = cur + tok;
    const okW = fits(next.trim(), lim);
    const okC = baseChars(next) <= maxCardChars;
    if (cur.trim() && (!okW || !okC)) {
      chunks.push(cur.trim());
      cur = tok.trimStart();
    } else {
      cur = next;
    }
  }
  if (cur.trim()) chunks.push(cur.trim());
  // Rebalance tiny trailing orphan chunk (< 10 base chars) with previous chunk
  if (chunks.length >= 2 && baseChars(chunks[chunks.length - 1]) < 10) {
    const merged = chunks[chunks.length - 2] + chunks[chunks.length - 1];
    const bal = wrapBalanced(merged, lim, true);
    if (bal.length === 2) {
      chunks.splice(chunks.length - 2, 2, bal[0], bal[1]);
    }
  }
  return chunks.filter(Boolean);
}

// Partition a segment into short readable subtitle cards (respecting maxRows, maxWidth, maxCardChars, and duration).
function buildCards(text, dur) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const maxCards = Math.max(1, Math.floor(dur / minCardFrames));

  // If it already fits cleanly on 1 line within maxCardChars, done!
  if (fits(clean, maxWidth) && baseChars(clean) <= maxCardChars) {
    return [clean];
  }
  // If duration only allows 1 card, format cleanly on <=2 balanced lines within hardWidth
  if (maxCards === 1) {
    const rows = wrapBalanced(clean, fits(clean, hardWidth) ? maxWidth : hardWidth);
    return [rows.slice(0, 2).join('\n')];
  }

  // Split by Thai clause spaces first
  const rawClauses = clean.split(/\s+/).filter(Boolean);
  const units = [];
  for (const cl of rawClauses) {
    if (maxRows === 1 && (!fits(cl, maxWidth) || baseChars(cl) > maxCardChars)) {
      units.push(...splitLongClause(cl, maxWidth));
    } else if (maxRows >= 2 && (baseChars(cl) > maxCardChars * 1.45 || wrapBalanced(cl, maxWidth).length > 2)) {
      units.push(...splitLongClause(cl, maxWidth));
    } else {
      units.push(cl);
    }
  }

  // Greedily pack short adjacent clauses into cards
  const cards = [];
  let cur = '';
  const canFitCard = s => {
    if (baseChars(s) > maxCardChars) return false;
    if (maxRows === 1) return fits(s, maxWidth);
    return wrapBalanced(s, maxWidth).length <= maxRows;
  };

  for (const u of units) {
    const cand = cur ? cur + ' ' + u : u;
    if (cur && !canFitCard(cand)) {
      cards.push(cur);
      cur = u;
    } else {
      cur = cand;
    }
  }
  if (cur) cards.push(cur);

  // Merge smallest adjacent pair if cards exceed duration budget maxCards
  while (cards.length > maxCards && cards.length > 1) {
    let bestI = 0, bestLen = Infinity;
    for (let i = 0; i < cards.length - 1; i++) {
      const m = cards[i] + ' ' + cards[i + 1];
      const len = measure(m);
      if (len < bestLen) { bestLen = len; bestI = i; }
    }
    cards.splice(bestI, 2, cards[bestI] + ' ' + cards[bestI + 1]);
  }

  // Merge tiny orphan last card (<= 6 base chars) if it fits comfortably with previous card
  if (cards.length >= 2 && baseChars(cards[cards.length - 1]) <= 6) {
    const merged = cards[cards.length - 2] + ' ' + cards[cards.length - 1];
    if (fits(merged, hardWidth) && wrapBalanced(merged, maxWidth).length <= 2) {
      cards.splice(cards.length - 2, 2, merged);
    }
  }

  // Format each card into <=2 balanced lines (never overflowing hardWidth)
  return cards.map(card => {
    if (fits(card, maxWidth)) return card;
    const rows = wrapBalanced(card, maxWidth);
    if (rows.length <= 2) return rows.join('\n');
    const wide = wrapBalanced(card, hardWidth);
    return wide.slice(0, 2).join('\n');
  });
}

const MARKER_STRIP_RE = /\[([A-Za-z0-9_-]+)\]/g;

function splitByMarkers(rawText, cue) {
  const markers = cue.markers || {};
  const parts = [];
  let lastIdx = 0;
  let segStart = cue.start;
  const rx = new RegExp(MARKER_STRIP_RE.source, 'g');
  let m;
  while ((m = rx.exec(rawText)) !== null) {
    const mName = m[1];
    const mFrame = markers[mName];
    const segText = rawText.slice(lastIdx, m.index).replace(MARKER_STRIP_RE, '').replace(/\s+/g, ' ').trim();
    if (typeof mFrame === 'number' && mFrame > segStart + 18 && mFrame < cue.end - 18 && segText) {
      parts.push({ text: segText, start: segStart, end: mFrame });
      segStart = mFrame;
      lastIdx = m.index + m[0].length;
    }
  }
  const tail = rawText.slice(lastIdx).replace(MARKER_STRIP_RE, '').replace(/\s+/g, ' ').trim();
  if (tail) {
    parts.push({ text: tail, start: segStart, end: cue.end });
  } else if (parts.length) {
    parts[parts.length - 1].end = cue.end;
  }
  if (!parts.length) {
    return [{ text: cue.text, start: cue.start, end: cue.end }];
  }
  // Merge any segment that's too short (< 26 frames) with its neighbor
  const merged = [];
  for (const seg of parts) {
    if (merged.length && (seg.end - seg.start < 26 || baseChars(seg.text) < 5)) {
      const prev = merged[merged.length - 1];
      prev.text = (prev.text + ' ' + seg.text).trim();
      prev.end = seg.end;
    } else if (!merged.length && parts.length > 1 && (seg.end - seg.start < 26 || baseChars(seg.text) < 5)) {
      parts[1].text = (seg.text + ' ' + parts[1].text).trim();
      parts[1].start = seg.start;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged.length ? merged : [{ text: cue.text, start: cue.start, end: cue.end }];
}

const levels = fs.existsSync('levels.json') ? JSON.parse(fs.readFileSync('levels.json', 'utf8')) : null;
function snapToPause(ideal, minF, maxF, dur) {
  if (!levels || maxF <= minF) return Math.max(minF, Math.min(maxF, ideal));
  const win = Math.min(24, Math.max(4, Math.round(dur * 0.2)));
  const lo = Math.max(minF, ideal - win);
  const hi = Math.min(maxF, ideal + win);
  let best = Math.max(minF, Math.min(maxF, ideal)), bestScore = Infinity;
  for (let f = lo; f <= hi; f++) {
    const v = levels[f] ?? 0;
    const dist = Math.abs(f - ideal) / (win + 1);
    const score = v + dist * 0.08;
    if (score < bestScore) { bestScore = score; best = f; }
  }
  return best;
}

const output = [];
for (const cue of JSON.parse(fs.readFileSync('dialogue.json', 'utf8'))) {
  const lineSpec = job.dialogue[cue.line] || {};
  const manual = Boolean(lineSpec.pages);
  if (manual) {
    const rows = wrapBalanced(cue.text, hardWidth);
    if (rows.length > 2) throw Error('Split manual page in dialogue ' + cue.line);
    output.push({ ...cue, text: rows.join('\n') });
    continue;
  }

  const rawText = lineSpec.text || cue.text;
  const segments = splitByMarkers(rawText, cue);

  for (const seg of segments) {
    const segDur = seg.end - seg.start;
    const pages = buildCards(seg.text, segDur);
    const total = pages.reduce((sum, p) => sum + weight(p), 0);
    const minStep = Math.min(18, Math.max(1, Math.floor(segDur / (pages.length + 1))));
    let start = seg.start, used = 0;
    for (let pi = 0; pi < pages.length; pi++) {
      const text = pages[pi];
      used += weight(text);
      const isLast = pi === pages.length - 1;
      let end = isLast ? seg.end : seg.start + Math.round(segDur * used / total);
      if (!isLast) {
        const rem = pages.length - pi - 1;
        end = snapToPause(end, start + minStep, seg.end - rem * minStep, segDur);
      }
      if (end <= start) throw Error('Subtitle page too short in dialogue ' + cue.line);
      output.push({ ...cue, text, start, end });
      start = end;
    }
  }
}
fs.writeFileSync('dialogue.json', JSON.stringify(output, null, 2));
