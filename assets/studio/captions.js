// Lay out Thai subtitles once per recorded line, independently of picture edits.
const fs = require('fs');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
GlobalFonts.registerFromPath('Mitr-Medium.ttf', 'Dialog');
const context = createCanvas(1, 1).getContext('2d');
context.font = '27px Dialog';
const job = JSON.parse(fs.readFileSync('story.json', 'utf8'));
const width = job.aspect === '9:16' ? 444 : 820;
const words = new Intl.Segmenter('th', { granularity: 'word' });
const glyphs = new Intl.Segmenter('th', { granularity: 'grapheme' });
const fits = text => context.measureText(text).width <= width;

function wrap(text) {
  const rows = [];
  for (const paragraph of text.split('\n')) {
    let row = '';
    function append(part) {
      if (row && !fits(row + part)) {
        rows.push(row.trim());
        row = '';
      }
      row += part;
    }
    for (const {segment} of words.segment(paragraph)) {
      if (fits(segment)) append(segment);
      else for (const glyph of glyphs.segment(segment)) append(glyph.segment);
    }
    if (row.trim()) rows.push(row.trim());
  }
  return rows.filter(Boolean);
}

const output = [];
for (const cue of JSON.parse(fs.readFileSync('dialogue.json', 'utf8'))) {
  const rows = wrap(cue.text);
  if (job.dialogue[cue.line].pages && rows.length > 2)
    throw Error('Split manual page in dialogue ' + cue.line);
  const pages = [];
  for (let i = 0; i < rows.length; i += 2)
    pages.push(rows.slice(i, i + 2).join('\n'));
  const weight = text => [...glyphs.segment(text.replace(/\s/g, ''))].length;
  const total = pages.reduce((sum, page) => sum + weight(page), 0);
  let start = cue.start, used = 0;
  for (const text of pages) {
    used += weight(text);
    const end = cue.start + Math.round((cue.end - cue.start) * used / total);
    if (end <= start) throw Error('Subtitle page too short in dialogue ' + cue.line);
    output.push({...cue, text, start, end});
    start = end;
  }
}
fs.writeFileSync('dialogue.json', JSON.stringify(output, null, 2));
