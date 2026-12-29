'use strict';
// Do not accept a project, the current address, or any free-form text here.
// Links work even when the standalone editor was opened as a local file.
function setupDemoShare(button, english, sync) {
  button.hidden = typeof navigator.share !== 'function';
  if (button.hidden) return;
  const title = english ? 'CutWord by Yang He' : '剪字 CutWord · 贺洋';
  const text = english
    ? (sync
      ? 'A line straddles a cut. Which words should stay? Try retiming two caption tracks with CutWord by Yang He.'
      : 'Cut a false start without losing the correct departure time. Try a bilingual edit with CutWord by Yang He.')
    : (sync
      ? '一句译文横跨剪口，哪几个字该留？试试贺洋做的剪字，用现成片段把两轨字幕对回去。'
      : '删掉一句口误，别把正确的发船时间也删了。试试贺洋做的剪字，按字幕剪一段双语口播。');
  const url = 'https://wang-builds.github.io/cutword/' +
    (sync ? 'sync.html' : '') + (english ? '#en' : '#zh');
  button.title = english
    ? 'Share a public demo only. No edits, files, or subtitles.'
    : '只分享公开示例，不含你的文件、字幕和修改。';
  button.onclick = async () => {
    try {
      await navigator.share({title, text, url});
    } catch (error) {
      if (error?.name === 'AbortError') return;
      // Don't silently write to a clipboard if the system share sheet is blocked.
      button.hidden = true;
      const copy = document.getElementById('share');
      copy.focus();
      copy.textContent = english ? 'Copy demo link instead' : '改用复制示例链接';
    }
  };
}
