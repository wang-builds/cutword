# “别把这段掐掉”，为什么 30 元也没了？

贺洋 · 2026 年 12 月 29 日 · 剪字 Mac 版

测试用的是一条合成口播，两个价格都是编的。要测的只有一件事，软件能不能保留一句带“别”的话。

> 售价三十元。别把这段掐掉。售价四十元。

## 同一条录音，两次实际导出

[旧代码 5048b70](https://github.com/wang-builds/cutword/tree/5048b703d3010d1d5de790cae213c863dceb033c) 导出的文件约 1.18 秒，字幕只剩一条。

```srt
1
00:00:00,120 --> 00:00:01,060
售价 ¥40
```

改过判断后，实测文件约 4.38 秒。三句都留下来了。

```srt
1
00:00:00,120 --> 00:00:01,460
售价 ¥30，

2
00:00:01,700 --> 00:00:03,080
别把这段掐掉

3
00:00:03,320 --> 00:00:04,260
售价 ¥40
```

我核对了这次识别出来的文字和起止时间，两版逐项相同。旧逻辑在短句里找到“这段掐掉”，把中间一句当成重录口令。它又拿口令前后的话来比，两句报价太像了，第一句也被标成了废稿。

现在先看口令是否独立成句。“这段掐掉以后会怎样？”要读完再判断。识别器有时把“不对重来”连在上一句末尾，这时还会检查后面有没有接着重说。代价是没有断好句的口令可能留下来。

## 怎样再测一次

在装好 Swift 6.2 或更高版本的 Mac 上，进入项目根目录。固定文本和时间点的测试不需要下载素材。

```sh
swift test --filter RetakeContextTests
```

[查看测试里的逐字时间](../../Tests/CutWordTests/RetakeContextTests.swift) · [查看判断逻辑](../../Sources/CutWordCore/SmartCutDetector.swift)

想比较新旧实现，可以在旧提交的独立副本里放入同一份测试文件。旧版在这条带价格的逐字样本上标出两段重录，修正后是零段。测试固定了识别结果，不依赖某一次语音转写。

下面是这次合成录音和导出成片的复测方法。需要本地 Tingting 中文声音、可用的中文离线语音识别和 FFmpeg。命令把临时文件放在一个新目录，保留原始素材。

```sh
work="$(mktemp -d)"
say -v Tingting -r 185 -o "$work/voice.aiff" '售价三十元。[[slnc 550]]别把这段掐掉。[[slnc 550]]售价四十元。'
ffmpeg -nostdin -i "$work/voice.aiff" -af 'adelay=420:all=1,apad=pad_dur=0.5' -c:a aac "$work/voice.m4a"
ffmpeg -nostdin -f lavfi -i color=s=480x270:r=25 -i "$work/voice.m4a" -map 0:v -map 1:a -c:v libx264 -pix_fmt yuv420p -c:a copy -shortest "$work/input.mp4"
swift build --product cutword
.build/debug/cutword auto "$work/input.mp4" --no-burn-captions --out "$work/out.mp4" --srt "$work/out.srt"
cat "$work/out.srt"
```

**有个坑还在。** 换成“剪掉”时，这台 Mac 曾转写成“减掉”。另一条想让它删的口令也被听错了。不同声音、转写模型和断句会影响结果。剪报价、日期、承诺时，请回听剪点前后各一句。想自己决定留哪句，可以加 `--keep-ng` 关闭自动重录删减。

这次修复在源代码主分支里。已发布的 1.1.0 和 1.1.1 预览安装包没有重打，网页的手动字幕编辑也不走这套判断。测试与整理有 AI 协助。未使用客户素材。

## In English

A synthetic Mandarin clip said “30 yuan. Don’t cut this part. 40 yuan.” The old Mac build interpreted the negated instruction as a retake. Two similar price statements surrounded it, so only the last price survived. The same clip exported at 1.18 seconds before and 4.38 seconds after the source change.

The new logic checks the full clause before acting. It may leave more false starts for manual review. The transcript can still be wrong, especially with homophones. The fix is on the main branch only. The existing installers and the manual web editor are unchanged.
