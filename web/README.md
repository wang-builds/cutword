# CutWord Web · 双语字幕剪辑

[中文示例](https://wang-builds.github.io/cutword/#zh) · [English demo](https://wang-builds.github.io/cutword/#en) · [Single HTML file](../docs/index.html)

如果“重来”和下一句译文写在同一条字幕里，删掉“重来”的时间也无法判断该删几个英文词。剪字把这条译文单独挑出来，你可以改字、整条省略，或保留原文。复核后再导出。

1. 选一份已经校对过的 SRT 或基础 WebVTT，再选一份时间基准相同、分句可以不同的译文。视频可选。仅有字幕时可补填原片总秒数，保留没有台词的片尾。
2. 剪掉主字幕对应的时间段。点时间定位，切换「原片」与「剪后」核对。用「回看剪口」轮流检查。调整剪口会重置已经确认的复核，误操作可点「撤销」。
3. 用导出的 `keep.csv` 在 LosslessCut 导入原片的保留片段，按顺序合并。也可以按压缩包里的 `README.txt` 用 FFmpeg 重新编码。最后在剪后视频上加载新字幕，检查每个转场。网页只负责预览与导出字幕和剪辑清单。
4. 下载离线版后可直接打开 HTML。只需分发这一个文件。视频、字幕、剪辑记录留在浏览器内存中，刷新会清空。分享示例只复制固定链接。请勿在公开反馈中上传私人素材。

## Try the ferry edit

Two Chinese cues cover the wrong departure and a false start. The English translation puts the false start and the **correct** departure in a single caption. Open the demo and choose **Replay cut**. Then choose **Export → Review captions**, use the demo edit, and keep the corrected text. The 15-second example becomes 11.5 seconds. The second English cue now reads “Nine a.m. from the north pier.” at 2.300–5.300 seconds. The demo uses an original silent illustration.

## Files and limits

- Import one or two UTF-8 tracks up to 3 MB each. Start times must be ordered. Source time is limited to less than 100 hours. Use plain text. Cue IDs, layout settings and WebVTT comments are discarded. Inline tags are shown literally. Convert word-level karaoke tracks to plain captions first.
- Cut times are unions of half-open intervals from the main track. The engine subtracts elapsed removed milliseconds from each endpoint on both tracks. Empty cues disappear. Partial cues require review. Uncaptioned gaps stay. The side list samples the translation at each main cue's midpoint. Preview and export use both full timed tracks.
- Supply the full original duration for a cut list. A compatible local video supplies this automatically. Without it or a typed duration, only the subtitle files can be exported. A track with no captions left has no output file.
- Use `keep.csv` with the **original media** (start and end in seconds, then label). For FFmpeg, follow the command in the ZIP file with a copy named `input.mp4`. It writes `edited.mp4` without overwriting existing output. Use zero-based timestamps and uncheck audio if silent. This path uses the first video and optionally the first audio track. The new subtitle files belong on the **finished edit**.
- Browser seeking is approximate. Keyframes, short segments, frame rates and source timestamps affect rendered cuts. Check sync before delivery. Long lists can be expensive to re-encode. Keep backups and test a short section first.
- No server processing, analytics, account, external scripts or local persistence. The hosted page makes a normal request to GitHub Pages. Click **Save offline** to use the same HTML file without a connection. Use your own or authorized materials.

## Build and test

From the repository root, use Python 3.9+ and Node.js 18+ without installing any packages.

```sh
python3 -IB web/build.py
node web/engine.test.cjs
node web/bundle.test.cjs
node web/exports.test.cjs
git diff --exit-code -- docs/index.html
```

The last command checks that the published page matches the source. Open `docs/index.html` in a modern browser. For optional integration tests use a writable scratch directory, the system `unzip` utility and a zero-based 30 fps H.264/AAC sample of at least 22 seconds with FFmpeg and ffprobe installed.

```sh
node web/bundle.test.cjs ./scratch
node web/exports.test.cjs ./sample.mp4 ./scratch
```

[MIT License](../LICENSE) · [Report a problem with anonymized timing examples](https://github.com/wang-builds/cutword/issues/new)
