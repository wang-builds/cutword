const CutFiles = (() => {
  'use strict';

  // Accept only millisecond ranges, never file names, text or arbitrary expressions.
  function ranges(keep) {
    if (!Array.isArray(keep) || !keep.length) throw new RangeError('No segments to keep');
    const result = [];
    let previousEnd = 0;
    for (const part of keep) {
      const { start, end } = part || {};
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) ||
          start < previousEnd || end <= start || !Number.isSafeInteger(end * 1000)) {
        throw new RangeError('Expected ordered, non-overlapping millisecond ranges');
      }
      result.push({ start, end });
      previousEnd = end;
    }
    return result;
  }

  function seconds(ms) {
    return Math.floor(ms / 1000) + '.' + String(ms % 1000).padStart(3, '0');
  }

  // LosslessCut CSV: seconds, seconds, label. No field names or byte order mark.
  function csv(keep) {
    return ranges(keep).map(({ start, end }, i) =>
      seconds(start) + ',' + seconds(end) + ',Keep ' + String(i + 1).padStart(3, '0')
    ).join('\n') + '\n';
  }

  // A balanced decision tree avoids a linear-depth expression for long projects.
  // Both video expressions below work in integer microseconds (AVTB).
  function lookup(parts, clock, value, from = 0, until = parts.length) {
    if (until - from === 1) return value(parts[from]);
    const mid = Math.floor((from + until) / 2);
    const before = lookup(parts, clock, value, from, mid);
    const after = lookup(parts, clock, value, mid, until);
    return 'if(lt(' + clock + ',' + parts[mid].start * 1000 + '),' + before + ',' + after + ')';
  }

  function filter(keep, audio) {
    const parts = ranges(keep);
    const lines = [];
    const single = parts.length === 1;
    const bounds = part => 'start=' + seconds(part.start) + ':end=' + seconds(part.end);
    if (single) {
      lines.push('[0:v:0]settb=AVTB,trim=' + bounds(parts[0]) + ',setpts=PTS-STARTPTS[vout]');
    } else {
      // Joining independently rounded frame durations accumulates errors at each cut.
      // Instead, subtract the exact removed time before each retained video frame.
      let elapsed = 0;
      for (const part of parts) {
        part.shift = (part.start - elapsed) * 1000;
        elapsed += part.end - part.start;
      }
      const select = lookup(parts, 'pts', p =>
        'gte(pts,' + p.start * 1000 + ')*lt(pts,' + p.end * 1000 + ')');
      const shift = lookup(parts, 'PTS', p => String(p.shift));
      lines.push("[0:v:0]settb=AVTB,select='" + select + "',setpts='PTS-" + shift +
        "',setpts=PTS-STARTPTS[vout]");
    }
    if (audio) {
      const inputs = [];
      parts.forEach((part, i) => {
        const label = single ? '[aout]' : '[a' + i + ']';
        lines.push('[0:a:0]atrim=' + bounds(part) + ',asetpts=PTS-STARTPTS' + label);
        inputs.push(label);
      });
      if (!single) lines.push(inputs.join('') + 'concat=n=' + parts.length + ':v=0:a=1[aout]');
    }
    return lines.join(';\n') + '\n';
  }

  function command(audio) {
    return 'ffmpeg -n -i input.mp4 -filter_complex_script cut.ffscript -map "[vout]"' +
      (audio ? ' -map "[aout]" -c:a aac' : ' -an') +
      ' -c:v libx264 -crf 18 -movflags +faststart edited.mp4';
  }

  return { csv, filter, command };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CutFiles;
