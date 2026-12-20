# 口播粗剪实测 · A rough cut you can check

原片 **22.525 秒**，导出 MP4 **13.205 秒**。这是一次内置中文合成样例的文件时长，约短 41%。不代表剪辑工时或真人素材的平均结果。

| 原片语音区间（秒） | 识别内容 | 处理 |
|---|---|---|
| 0.84–1.52 | 大家好， | 保留 · keep |
| 2.34–6.30 | 今天给大家实测一款本地剪辑不对重来 | 略去重录前一句 · retake |
| 7.46–12.68 | 今天给大家实测一款完全免费的本地口播文字剪辑工具。 | 保留 · keep |
| 13.52–14.76 | 那个就是说 | 略去口癖 · filler |
| 15.60–17.04 | 不用装复杂的环境 | 保留 · keep |
| 17.42–18.72 | 也不用开会员 | 保留 · keep |
| 19.12–22.32 | 删文字就能直接剪视频并导出字幕 | 保留 · keep |

[检查成片的 6 条字幕](cut.srt) · 先对照第二遍完整表达，再看最后一条字幕是否落在成片时长内。表中为语音位置，剪辑会保留少量换气时间。

**Reproduce on Mac** · This built-in synthetic Mandarin example runs 22.525 s before editing and 13.205 s after export. Inspect the second take and the six subtitle cues. The ranges above show source speech, excluding breath padding. Timing and recognition may vary by system and voice.

使用本例的命令，在空目录中运行。需先安装剪字命令行工具和中文语音包。

```bash
cutword demo --out raw.mp4
cutword analyze raw.mp4 --json > report.json
cutword auto raw.mp4 --out cut.mp4 --srt cut.srt --fcpxml cut.fcpxml
```

2026-12-20 · Apple Silicon · macOS 27.3 · CutWord 1.1.0

[返回项目](../../README.md) · [English](../../README.en.md)
