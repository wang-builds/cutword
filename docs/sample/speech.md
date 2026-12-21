# 同一句话说三遍，该不该剪掉？

**这段演讲里，三遍都要留。** 同一个句子从第一次宣告到最后一次展开，语气一直在变化。如果只看文字相似度，很容易把强调当成重录。

下列改动已进入主分支和 [1.1.1 预览版](https://github.com/wang-builds/cutword/releases/tag/v1.1.1-rc.1)。正式版 1.1.0 仍使用旧逻辑。预览版未经 Apple 公证，系统可能拦截。

## 怎样检查剪辑有没有改变原意

素材取自 [NASA Video 的 1962 年莱斯大学演讲存档](https://commons.wikimedia.org/wiki/File:President_Kennedy%27s_Speech_at_Rice_University.ogv) 中 08:46.05 开始的 52.92 秒。这里只记录技术测试，未上传音视频。时间从截取片段起点算起。

| 原片位置 | 人工复核要点 | 旧逻辑的问题 |
| --- | --- | --- |
| 00:03.08 | 接连提出的问题分别在问什么？ | 两个问题开头相似，前一个被标为重录 |
| 00:05.98 | 中间是不是在引出下一个问题？ | 两次提问之间的引导句被连带标记 |
| 00:16.64 | 说话人是在重新录制，还是在强调？ | 刻意重复的第一遍被标记 |
| 00:32.04 | 转折前半句还在吗？ | 前半句的内容被标记，转折不完整 |

## 同一份输入，新旧算法分别怎么判

对同一段视频做两次英文识别，每次得到 115 个词元。两份结果的断句分别为 27 段和 26 段。每次都清除旧标记，保留相同的词、起止时间和静音区间，分别交给原版和修复版。

- 两次回放中，[原版](https://github.com/wang-builds/cutword/tree/c8b4cbf4872de6848c743a36c3f891a65350ffa8) 都标出了上表四段，修复版均保留了这四段。
- 内置中文合成样例里，带有明确重录口令的一段在两版中都被识别为重录。
- 英文字幕保留识别器给出的词间空格。换行后不保留行首空格。
- 没有明确口令时，修复版会保留完整的重复句。取舍是部分真实重录也会保留，需要编辑复核。

这是单段材料上的回归测试。更多口音、多人对话和嘈杂录音仍需另测。

## 换成中文，销售口播里的数字和否定词呢？

给旧版和新版传入同一组带时间的模拟台词，每句用一个词元。检查导出字幕有没有少掉一句。这里跳过了语音识别，只测删句逻辑。

- **两句都要留**。例如“本周五发货。本周六发货。”、“这笔订单能退。这笔订单不能退。”。五组刻意构造的近似句中，[原主分支](https://github.com/wang-builds/cutword/tree/bb552be48214ad95ddc1f4a5a7f53aeb8db4fd8c)有四组错删第一句。修复后五组都保持原文。
- **有重录口令**。输入“这件商品售价三十元。不对重来。这件商品售价四十元。”，修复后只保留最后一句。
- [复测代码和完整台词](../../Tests/CutWordTests/EditorialSafetyTests.swift)。实际录音的断句、数字识别和口误可能影响判断。请先听一遍涉及数字、否定词和转折的地方。

## 自己复测

先在 macOS 上准备好英文语音识别资源和 FFmpeg。把上面来源页的原始 OGV 文件放到空目录并命名为 `rice.ogv`，在该目录运行以下截取命令。

```sh
ffmpeg -ss 526.05 -i rice.ogv -t 52.92 -c:v libx264 -crf 15 -preset veryfast -c:a aac -b:a 192k -movflags +faststart talk.mp4
```

在主分支仓库根目录运行 `swift test` 和 `swift build --product cutword`。用构建出的命令行程序复测，以下示例假定素材就在当前目录。使用新文件名，避免覆盖原文件。

```sh
.build/debug/cutword analyze talk.mp4 --locale en-US --json > analysis.json
.build/debug/cutword auto talk.mp4 --locale en-US --min-silence 0.65 --padding 0.48 --no-burn-captions --out review.mp4 --srt review.srt
```

默认留白在这一段里会切短个别词尾。上面的参数把每侧留白调至 0.48 秒，实测时间线只缩短了掌声中间的 5.64 秒。输出约 47 秒，仍有识别错误。交付前要回听剪点，校对专名和数字，并按语意重新分行。只想让旧版先压缩停顿时，可另外加上 `--keep-ng --keep-fillers`。

[查看回归测试](../../Tests/CutWordTests/EditorialSafetyTests.swift) · [查看判定代码](../../Sources/CutWordCore/SmartCutDetector.swift)

## English summary

A repeated line can be intentional. Two transcript passes on the same speech both triggered four false retake flags on the baseline. The updated detector kept all four passages on each replay. It also preserves English word spacing in captions. Review the audio around cuts and proofread the transcript before delivery. The fix is available on the main branch and in the [1.1.1 preview](https://github.com/wang-builds/cutword/releases/tag/v1.1.1-rc.1). The stable 1.1.0 installer uses the earlier detector.
