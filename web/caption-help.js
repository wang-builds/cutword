'use strict';
// Shared by both standalone editors. No subtitle, path or file name in an alert.
const CaptionHelp = (() => {
  function forTrack(error, prefix, english, fieldId) {
    const line = error.captionLine;
    if (!line) return new Error(prefix + error.message);
    const hints = {
      encoding: '有无法识别的字符。请把字幕另存为 UTF-8。',
      header: '请把 WEBVTT 文件头单独放在一行。',
      headerBlank: '请在 WEBVTT 文件头和第一条字幕之间留一个空行。',
      note: '注释里出现了时间码。请检查 NOTE 和下一条字幕之间的空行。',
      vttRange: '缺少有效的时间段。示例 00:00.000 --> 00:01.500',
      srtRange: '缺少有效的时间段。示例 00:00:00,000 --> 00:00:01,500',
      srtClock: '检查小时、分、秒和三位毫秒。示例 00:00:01,500',
      vttClock: '毫秒前用小数点，保留三位。示例 00:01.500',
      settings: '时间码后有无法识别的设置。请核对这一行，或导出基础字幕。',
      karaoke: '正文里有逐字时间码。请先导出普通字幕。',
      arrow: '正文里的 --> 会被当作时间标记。请核对时间码，正文可改用 →。',
      noBody: '两行时间码之间没有正文。请补上上一条的文字和空行。',
      joinedNumber: '又出现了时间码。如果第 ' + (line - 1) + ' 行是下一条的编号，请在编号前补一行空白。',
      joined: '又出现了时间码。请在两条字幕之间留一个空行。有编号时，空行放在编号前。',
      emptyCue: '时间码下面缺少字幕正文。请补上文字或检查空行位置。',
      order: '起点早于前一条字幕。请检查开始时间和字幕顺序。',
      duration: '结束时间必须晚于开始时间。',
      emptyFile: '没有读到字幕。请检查文件里是否有时间码和正文。'
    };
    const hint = hints[error.captionIssue];
    const message = !english && hint ? '第 ' + line + ' 行附近，' + hint : error.message;
    const out = new Error(prefix + message);
    if (fieldId) {
      out.pasteId = fieldId;
      out.jumpLine = error.captionIssue === 'joinedNumber' ? line - 1 : line;
    } else {
      out.message += english ? ' Edit the file and choose it again.' : ' 请修改文件后重新选择。';
    }
    return out;
  }

  // Textareas normalize CRLF and CR to LF. A line can be empty or contain emoji.
  function offset(text, line) {
    let start = 0;
    for (let i = 1; i < line; ++i) {
      const end = text.indexOf('\n', start);
      if (end === -1) return text.length;
      start = end + 1;
    }
    return start;
  }

  // WebKit can focus the right offset while displaying the top of the textarea.
  // Measure wrapped lines at the same width without touching selection or undo history.
  function reveal(area, at) {
    if (area.scrollHeight <= area.clientHeight) return;
    const probe = area.cloneNode(false);
    probe.removeAttribute('id');
    probe.removeAttribute('name');
    probe.tabIndex = -1;
    probe.setAttribute('aria-hidden', 'true');
    Object.assign(probe.style, {
      position:'absolute', visibility:'hidden', pointerEvents:'none',
      boxSizing:'border-box', width:area.clientWidth + 'px', border:'0',
      overflow:'hidden', minHeight:'0', height:'0', margin:'0'
    });
    area.after(probe);
    try {
      probe.value = 'x';
      const one = probe.scrollHeight;
      probe.value = area.value.slice(0, at) + 'x';
      const lineTop = probe.scrollHeight - one;
      area.scrollTop = Math.max(0, lineTop - Math.max(0, (area.clientHeight - one) / 2));
    } finally {
      probe.remove();
    }
  }

  function locate(alert, error, english) {
    const line = error.jumpLine;
    if (!line) return;
    const area = document.getElementById(error.pasteId);
    if (!area) return;
    const jump = document.createElement('button');
    jump.type = 'button';
    jump.className = 'jump-line';
    jump.textContent = english ? 'Go to line ' + line : '定位到第 ' + line + ' 行';
    jump.onclick = () => {
      const panel = area.closest('details');
      if (panel) panel.open = true;
      const at = offset(area.value, line);
      area.setSelectionRange(at, at);
      area.focus({preventScroll:true});
      reveal(area, at);
      area.scrollIntoView({block:'center'});
    };
    alert.append(' ', jump);
  }

  // A fresh edit can invalidate both the line number and the hint.
  function clearOnEdit(dialog, alert) {
    dialog.addEventListener('input', () => {
      if (!alert.querySelector('.jump-line')) return;
      alert.replaceChildren();
      alert.hidden = true;
    });
  }

  return Object.freeze({forTrack, offset, locate, clearOnEdit});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CaptionHelp;
