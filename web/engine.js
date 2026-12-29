/* Plain subtitle timing. No DOM, network, external packages or floating-point seconds. */
const Cuts = (() => {
  'use strict';
  const MAX = 100 * 60 * 60 * 1000 - 1; // Last supported instant: 99:59:59.999.
  const blank = /^[ \t]*$/;
  const timing = /^([^ \t]+)[ \t]*-->[ \t]*([^ \t]+)(?:[ \t]+(.+))?$/;
  const stamp = /^(?:(\d{2}):)?([0-5]\d):([0-5]\d)([.,])(\d{3})$/;

  function millis(value, where) {
    if (!Number.isInteger(value) || value < 0 || value > MAX) {
      throw new RangeError(where + ': expected integer milliseconds in 00:00:00.000–99:59:59.999.');
    }
    return value;
  }

  function time(value) {
    const n = millis(value, 'Time');
    const two = x => String(x).padStart(2, '0');
    return two(Math.floor(n / 3600000)) + ':' + two(Math.floor(n / 60000) % 60) +
      ':' + two(Math.floor(n / 1000) % 60) + '.' + String(n % 1000).padStart(3, '0');
  }

  // Only position and category leave the parser. Never copy a user's line into an error.
  function problem(kind, line, message) {
    const err = new Error(message);
    if (line) Object.assign(err, {captionIssue: kind, captionLine: line});
    return err;
  }

  function readTime(token, vtt, where, line) {
    const m = stamp.exec(token);
    if (!m || (vtt ? m[4] !== '.' : !m[1])) {
      throw problem(vtt ? 'vttClock' : 'srtClock', line, where + ': invalid timestamp. Expected ' +
        (vtt ? '[HH:]MM:SS.mmm.' : 'HH:MM:SS,mmm.') + ' Maximum 99:59:59.999.');
    }
    return ((Number(m[1] || 0) * 60 + Number(m[2])) * 60 + Number(m[3])) * 1000 + Number(m[5]);
  }

  function checkCue(cue, previous, where, line) {
    if (!cue || typeof cue.text !== 'string' || !cue.text.trim()) {
      throw problem('emptyCue', line, where + ': missing subtitle text.');
    }
    millis(cue.start, where);
    millis(cue.end, where);
    if (cue.end <= cue.start) throw problem('duration', line, where + ': end must be after start.');
    if (cue.start < previous) throw problem('order', line, where + ': start times are out of order.');
  }

  // Import text and timing only. Cue IDs, settings and NOTE comments are not exported.
  function parse(source) {
    if (typeof source !== 'string') throw new TypeError('Line 1: expected UTF-8 subtitle text.');
    const lines = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
    const bad = lines.findIndex(s => /[\0\uFFFD]/.test(s));
    if (bad !== -1) throw problem('encoding', bad + 1, 'Line ' + (bad + 1) + ': check UTF-8 encoding.');
    const cues = [];
    let i = 0;
    const skipBlanks = () => { while (i < lines.length && blank.test(lines[i])) i++; };
    skipBlanks();
    const vtt = i < lines.length && /^WEBVTT(?:[ \t]|$)/.test(lines[i]);
    if (vtt) {
      if (lines[i].includes('-->')) throw problem('header', i + 1, 'Line ' + (i + 1) + ': invalid WebVTT header.');
      i++;
      while (i < lines.length && /^(?:Kind|Language):/.test(lines[i]) && !lines[i].includes('-->')) i++;
      if (i < lines.length && !blank.test(lines[i])) {
        throw problem('headerBlank', i + 1, 'Line ' + (i + 1) + ': expected a blank line after the WebVTT header.');
      }
      skipBlanks();
    }

    while (i < lines.length) {
      if (vtt && /^NOTE(?:[ \t]|$)/.test(lines[i])) {
        while (i < lines.length && !blank.test(lines[i])) {
          if (lines[i].includes('-->')) throw problem('note', i + 1, 'Line ' + (i + 1) + ': timing inside a NOTE. Check blank lines.');
          i++;
        }
        skipBlanks();
        continue;
      }
      const block = i + 1;
      // SRT sequence numbers are optional. VTT identifiers need not be numeric.
      if (vtt ? !lines[i].includes('-->') : /^\d+$/.test(lines[i].trim())) i++;
      const line = Math.min(i + 1, lines.length);
      const where = 'Cue ' + (cues.length + 1) + ', line ' + line;
      const m = i < lines.length && timing.exec(lines[i].trim());
      if (!m) throw problem(vtt ? 'vttRange' : 'srtRange', line, where + ': missing or invalid timing for block at line ' + block + '.');
      const start = readTime(m[1], vtt, where, line);
      const end = readTime(m[2], vtt, where, line);
      if (m[3] && m[3].split(/[ \t]+/).some(s => !/^[A-Za-z][\w-]*:[^\s]+$/.test(s) || s.includes('-->'))) {
        throw problem('settings', line, where + ': invalid cue settings.');
      }
      const from = ++i;
      while (i < lines.length && !blank.test(lines[i])) {
        if (lines[i].includes('-->')) {
          const next = timing.exec(lines[i].trim());
          if (!next || !stamp.test(next[1]) || !stamp.test(next[2])) {
            throw problem('arrow', i + 1, 'Line ' + (i + 1) + ': the arrow --> is reserved for timing. Check the text or the timestamps.');
          }
          if (i === from) throw problem('noBody', i + 1, 'Line ' + (i + 1) + ': add text beneath the previous timing and a blank line before this cue.');
          const numbered = !vtt && i > from + 1 && /^\d+$/.test(lines[i - 1].trim());
          const hint = numbered ? ' If line ' + i + ' is the next cue number, insert the blank line above it.' : '';
          throw problem(numbered ? 'joinedNumber' : 'joined', i + 1, 'Line ' + (i + 1) + ': unexpected timing. Separate cues with a blank line.' + hint);
        }
        if (vtt && /<(?:\d+:)?\d\d:\d\d\.\d+>/.test(lines[i])) {
          throw problem('karaoke', i + 1, 'Line ' + (i + 1) + ': inline word timestamps require a plain caption export.');
        }
        i++;
      }
      const cue = { start, end, text: lines.slice(from, i).join('\n') };
      checkCue(cue, cues.length ? cues[cues.length - 1].start : 0, where, line);
      cues.push(cue);
      skipBlanks();
    }
    if (!cues.length) throw problem('emptyFile', 1, 'Line 1: no subtitle cues found.');
    return cues;
  }

  function plan(primary, secondary = [], removed = new Set(), duration) {
    millis(duration, 'Duration');
    if (!Array.isArray(primary) || !Array.isArray(secondary)) throw new TypeError('Expected two cue arrays.');
    if (!(removed instanceof Set)) throw new TypeError('Expected a Set of primary cue indexes.');
    for (const index of removed) {
      if (!Number.isInteger(index) || index < 0 || index >= primary.length) {
        throw new RangeError('Invalid primary cue index.');
      }
    }

    const cuts = [];
    for (let i = 0; i < primary.length; i++) {
      const cue = primary[i];
      checkCue(cue, i ? primary[i - 1].start : 0, 'Primary cue ' + (i + 1));
      if (cue.end > duration) throw new RangeError('Primary cue ' + (i + 1) + ': beyond duration.');
      if (!removed.has(i)) continue;
      const last = cuts[cuts.length - 1];
      if (last && cue.start <= last.end) last.end = Math.max(last.end, cue.end);
      else cuts.push({ start: cue.start, end: cue.end });
    }

    const keep = [];
    const removedBefore = [];
    let cursor = 0, total = 0;
    for (const cut of cuts) {
      if (cursor < cut.start) keep.push({ start: cursor, end: cut.start });
      removedBefore.push(total);
      total += cut.end - cut.start;
      cursor = cut.end;
    }
    if (cursor < duration) keep.push({ start: cursor, end: duration });

    // Shift both endpoints by the amount removed before them. End times need
    // not be sorted, even when starts are. Avoid a full cut scan per cue.
    function project(t) {
      let lo = 0, hi = cuts.length;
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (cuts[mid].start < t) lo = mid + 1;
        else hi = mid;
      }
      if (!lo) return t;
      const c = cuts[lo - 1];
      return t - removedBefore[lo - 1] - (Math.min(t, c.end) - c.start);
    }

    function remap(track, isSecondary) {
      const out = [];
      for (let i = 0; i < track.length; i++) {
        const cue = track[i];
        if (isSecondary) {
          checkCue(cue, i ? track[i - 1].start : 0, 'Secondary cue ' + (i + 1));
          if (cue.end > duration) throw new RangeError('Secondary cue ' + (i + 1) + ': beyond duration.');
        }
        const start = project(cue.start), end = project(cue.end);
        if (end > start) {
          // A split phrase has no word timing. Keep the full wording once.
          out.push({ start, end, text: cue.text, index: i, review: end - start !== cue.end - cue.start });
        }
      }
      return out;
    }
    return { cuts, keep, length: duration - total, primary: remap(primary, false), secondary: remap(secondary, true) };
  }

  function serialize(cues, format = 'srt') {
    if (format !== 'srt' && format !== 'vtt') throw new Error('Expected srt or vtt.');
    if (!Array.isArray(cues)) throw new TypeError('Expected a cue array.');
    const srt = format === 'srt';
    const formatTime = t => srt ? time(t).replace('.', ',') : time(t);
    const blocks = [];
    for (let i = 0; i < cues.length; i++) {
      const cue = cues[i], where = 'Cue ' + (i + 1);
      checkCue(cue, i ? cues[i - 1].start : 0, where);
      const text = cue.text.replace(/\r\n?/g, '\n');
      if (text.split('\n').some(line => blank.test(line)) || text.includes('-->')) {
        throw new Error(where + ': remove blank lines or timing arrows from the text.');
      }
      blocks.push((srt ? (i + 1) + '\n' : '') +
        formatTime(cue.start) + ' --> ' + formatTime(cue.end) + '\n' + text);
    }
    return (srt ? '' : 'WEBVTT\n\n') + blocks.join('\n\n') + (blocks.length ? '\n' : '');
  }

  return Object.freeze({ parse, plan, serialize, time });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Cuts;
