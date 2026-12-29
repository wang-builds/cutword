# CutWord Web · 双语字幕剪辑

[中文示例](https://wang-builds.github.io/cutword/#zh) · [English demo](https://wang-builds.github.io/cutword/#en) · [Editor](../docs/index.html) · [字幕对时 / Sync](../docs/sync.html)

如果“重来”和下一句译文写在同一条字幕里，删掉“重来”的时间也无法判断该删几个英文词。剪字把这条译文单独挑出来，你可以改字、整条省略，或保留原文。复核后再导出。

1. 选一份已经校对过的 SRT 或基础 WebVTT，再选一份时间基准相同、分句可以不同的译文。视频可选。仅有字幕时可补填原片总秒数，保留没有台词的片尾。
2. 剪掉主字幕对应的时间段。点时间定位，切换「原片」与「剪后」核对。用「回看剪口」轮流检查。调整剪口会重置已经确认的复核，误操作可点「撤销」。
3. 用导出的 `keep.csv` 在 LosslessCut 导入原片的保留片段，按顺序合并。也可以按压缩包里的 `README.txt` 用 FFmpeg 重新编码。最后在剪后视频上加载新字幕，检查每个转场。网页只负责预览与导出字幕和剪辑清单。
4. 下载离线版后可直接打开 HTML。只需分发这一个文件。视频、字幕、剪辑记录留在浏览器内存中，刷新会清空。「复制示例链接」只复制固定网址。支持系统分享的浏览器还可以选「分享公开示例」，内容限于示例网址和固定介绍。请勿在公开反馈中上传私人素材。

## 导入时提示某一行有问题

先看提示指的是哪条字幕轨。直接粘贴的字幕可以点「定位到第几行」，检查光标前后。选了文件的话，在文本编辑器里改好，再选一次。载入失败会保留原来的剪辑。

例如，下面的时间码都正确，但两条字幕挤在了一起。

```srt
1
00:00:00,200 --> 00:00:01,500
请拿好小票。
2
00:00:01,500 --> 00:00:03,000
在二号窗口等我。
```

第 5 行出现了下一条的时间码。把光标放到第 4 行的编号 `2` 前按一次回车，重新载入。两句时间首尾相接，不用改时间码。如果数字本来就是台词，先确认下一句从哪里开始。

## Try the ferry edit

Two Chinese cues cover the wrong departure and a false start. The English translation puts the false start and the **correct** departure in a single caption. Open the demo and choose **Replay cut**. Then choose **Export → Review captions**, use the demo edit, and keep the corrected text. The 15-second example becomes 11.5 seconds. The second English cue now reads “Nine a.m. from the north pier.” at 2.300–5.300 seconds. The demo uses an original silent illustration.

## Find an import error

Check which track the message names. With pasted captions, choose **Go to line**. For a file, edit the original in a text editor and select it again. An unsuccessful import leaves the previous edit intact.

In the SRT example above, line 5 starts a new time range. Put the cursor before the cue number `2` on line 4 and press Enter once. The two timestamps can touch. If a number is part of the dialogue, check the boundary before adding a blank line.

## Files and limits

- Import one or two UTF-8 tracks up to 3 MB each. Start times must be ordered. Source time is limited to less than 100 hours. Use plain text. Cue IDs, layout settings and WebVTT comments are discarded. Inline tags are shown literally. Convert word-level karaoke tracks to plain captions first.
- Cut times are unions of half-open intervals from the main track. The engine subtracts elapsed removed milliseconds from each endpoint on both tracks. Empty cues disappear. Partial cues require review. Uncaptioned gaps stay. The side list samples the translation at each main cue's midpoint. Preview and export use both full timed tracks.
- Supply the full original duration for a cut list. A compatible local video supplies this automatically. Without it or a typed duration, only the subtitle files can be exported. A track with no captions left has no output file.
- Use `keep.csv` with the **original media** (start and end in seconds, then label). For FFmpeg, follow the command in the ZIP file with a copy named `input.mp4`. It writes `edited.mp4` without overwriting existing output. Use zero-based timestamps and uncheck audio if silent. This path uses the first video and optionally the first audio track. The new subtitle files belong on the **finished edit**.
- Browser seeking is approximate. Keyframes, short segments, frame rates and source timestamps affect rendered cuts. Check sync before delivery. Long lists can be expensive to re-encode. Keep backups and test a short section first.
- No server processing, analytics, account, external scripts or local persistence. The hosted page makes a normal request to GitHub Pages. Click **Save offline** to use the same HTML file without a connection. Use your own or authorized materials.

## 按清单给字幕对时

如果已经用其他软件剪好了视频，直接用[字幕对时](https://wang-builds.github.io/cutword/sync.html#zh)。点「下载示例原文件」可以拿到一份清单和两轨原字幕。示例里预填了正确的半句。导入自己的文件后，原文不做自动删词。

1. 用 LosslessCut 的项目导出功能选择 **Times in seconds (CSV)**，也可用剪字导出的 `keep.csv`。每行是原片里的开始秒数、结束秒数和可选名称。请核实这是按播放顺序列出的**保留段**。反选删除段、帧数和秒数清单外观可能一样。
2. 选择 CSV、原片主字幕和可选的第二轨，或直接粘贴。核对总长和区间。完整落在删除段的字幕消失，跨剪口的字幕逐句确认。保留部分分散在两段时分别核对。
3. 可选本地成片回放接缝。下载的 ZIP 包含有内容的字幕轨和 `review.txt`。记录只列复核状态和时间信息。原始文件名、片段标签、字幕正文不会写入这份记录。请把字幕正文文件按原素材的隐私要求保存。

## Use a keep list

[Open CutWord Sync](https://wang-builds.github.io/cutword/sync.html#en) and use **Get sample files** for the original tracks and CSV. In [LosslessCut](https://github.com/mifi/lossless-cut/blob/master/docs/index.md), export the project as **Times in seconds (CSV)**. Supply the actual source intervals retained in the finished edit, in playback order. For example, keeping seconds 0–4 and 7–12 moves a cue at 9.250–10.250 to 6.250–7.250. A cue at 6–8 needs review at 4–5 seconds.

```csv
Start,End,Name
0,4,Opening
7,12,Second part
```

- CSV is UTF-8, comma-separated, at most 1 MB. The header is optional. Quoted labels are allowed. Tag columns need a matching header. Empty start means zero, empty end means a marker which is skipped. Adjacent ranges join without a cut. Reordered or repeated clips follow the list. Use seconds, not frame numbers or a deletion list. Check export boundaries, especially with keyframe snapping.
- Limits are 10,000 intervals, at least 1 ms each, less than 100 hours total, 50,000 cues per input and output track, and 4 million UTF-16 code units of projected text per track. Timing is accumulated in microseconds and rounded at the output. Fragments rounded to zero are skipped and counted.
- Use normal-speed hard cuts without added material. Optional local playback compares duration and lets you check joins. Equal lengths alone do not establish sync. ZIPs include separate nonempty tracks and a review log. The log omits source filenames, clip labels and dialogue. Captions still contain your text.

## Build and test

From the repository root, use Python 3.9+ and Node.js 18+ without installing any packages.

```sh
python3 -IB web/build.py
node web/engine.test.cjs
node web/caption-help.test.cjs
node web/bundle.test.cjs
node web/exports.test.cjs
node web/retime.test.cjs
node web/share.test.cjs
git diff --exit-code -- docs/index.html docs/sync.html
```

The last command checks that both published pages match the source. Open `docs/index.html` or `docs/sync.html` in a modern browser. For optional integration tests use a writable scratch directory, the system `unzip` utility and a zero-based 30 fps H.264/AAC sample of at least 22 seconds with FFmpeg and ffprobe installed.

```sh
node web/bundle.test.cjs ./scratch
node web/exports.test.cjs ./sample.mp4 ./scratch
```

[MIT License](../LICENSE) · [Report a problem with anonymized timing examples](https://github.com/wang-builds/cutword/issues/new)
