<div align="center">

<img src="docs/media/app-icon-1024.png" width="108" alt="CutWord Icon" />

# CutWord · 剪字

**剪掉一句口误，两种语言的字幕一起调时间。**

[**按字幕剪视频**](https://wang-builds.github.io/cutword/#zh) · [**视频剪好了，给字幕对时**](https://wang-builds.github.io/cutword/sync.html#zh) · [Mac 版](https://github.com/wang-builds/cutword/releases/latest) · [English](README.en.md)

有现成的 SRT 或 WebVTT 字幕就能用。免注册，素材留在本机。也可以把整个网页存成一个文件，断网再剪。

</div>

[![剪字网页版，标出被剪到一半的英文字幕](docs/media/cutword-web.png)](https://wang-builds.github.io/cutword/#zh)

渡船到底是八点开，还是九点开？示例里，中文把“不对，重来”单独写了一句，英文却把它和正确的开船时间写在一起。整条删掉，九点也跟着没了。

第一次遇到这种情况？[用五步截图练一遍](https://wang-builds.github.io/clickdrill/cutword-zh.html)。练习由点练制作。做完可以直接回到剪字，用示例导出字幕。

点**回看剪口**，再点**导出 → 先复核字幕**。删去英文里的口误，就能保留正确的时间和码头。网页版导出两份新字幕和剪辑清单，用 LosslessCut 或 FFmpeg 生成视频。

**[贺洋的挑错本](https://wang-builds.github.io/portfolio/notes/cut/)**　录音里明明说了“别把这段掐掉”，为什么前面报的价也没了？[看同一条合成录音的两次导出](docs/sample/negation.md)。这是 Mac 版源码里的修复，现有安装包没换。

## 已经有成片和原字幕？

[打开字幕对时](https://wang-builds.github.io/cutword/sync.html#zh)。把 LosslessCut 导出的保留片段清单和原来的字幕放进去，分句不同的两轨会各自匹配。最后可以选一段本地成片，检查每个接缝。试用时不用准备文件。

[![原片剪掉 3.5 秒，英文里保留九点出发这半句，时间从 2.300 秒开始](docs/media/cutword-sync.png)](https://wang-builds.github.io/cutword/sync.html#zh)

示例点「确认保留」即可下载中英两份字幕和复核记录。处理自己的字幕时，半句话该留哪些字由你确认。只适合正常速度的直切。请用[实际保留的起止秒数](web/README.md#按清单给字幕对时)，并核对成片。两种用法均可下载单页离线使用。

如果粘贴后提示下一条字幕缺少空行，点「定位到第几行」，光标会停在需要检查的位置。[看一份时间码都对、仍然导入失败的 SRT](web/README.md#导入时提示某一行有问题)。

## Mac 版 · 从语音识别到导出视频

手里只有视频时，可以用 Mac 版识别口播、检查重录和停顿，直接导出视频和字幕。适用于 Apple Silicon Mac，macOS 14 及以上。第一次可能需要下载系统语言包。

[**下载正式版 1.1.0 (.dmg)**](https://github.com/wang-builds/cutword/releases/download/v1.1.0/CutWord-1.1.0-macos-arm64.dmg) · [**命令行与 AI Agent Skill**](#命令行与-ai-agent-skill) · [**商务合作 / 企业定制**](#商务合作与企业定制)

[**试用 1.1.1 预览版**](https://github.com/wang-builds/cutword/releases/tag/v1.1.1-rc.1) · 减少误删刻意重复的句子，修正英文字幕空格。仅有临时签名，未经 Apple 公证，系统可能拦截。[对照测试与源码运行方法](docs/sample/speech.md)

我是[贺洋](https://github.com/a3152557994-ship-it)，剪字的维护者。测试用的演讲里，讲者连说三遍 “We choose to go”。剪字把第一遍标成了要删的重录。可这三遍恰好是整段演讲最想强调的地方。

我把重录判断改得保守了一点。没有明确的重录口令时，完整的重复句会留下来，你得多看一遍。[看这次测试的四处误判和修改前后对照](docs/sample/speech.md)。

[看中文样片的剪切记录](docs/sample/README.md) · [出一道容易误剪的台词题](https://github.com/wang-builds/cutword/discussions/1) · [找我试剪一条口播](docs/sample/pilot.md)

---

<div align="center">
  <img src="docs/media/demo.gif" width="100%" alt="CutWord 实机演示动图" />
</div>

不想先拿自己的素材试？打开应用，点右上角的「一键载入实测废片」。内置的中文合成样片里有一句“不对，重来”。听听前一句有没有删干净，下一句开头有没有被切掉。

---

## 什么时候适合用剪字

适合需要把重复录制的口播先整理成粗剪，再交给剪辑师包装的团队。素材在本机处理，先预览删除位置，特别是人名、价格、否定词和有意停顿。多人对话、方言和背景音乐会影响识别，交付前仍需人工核对。

<div align="center">
  <img src="docs/media/app-studio.png" width="100%" alt="CutWord macOS 原生工作台实机截图" />
</div>

---

## 剪完先听这三个地方

1. **说错重来**　先听标记前后的两句话。如果上一句只是故意强调，点一下对应文字就能保留。
2. **停顿和句尾**　默认检查至少 0.45 秒的静音，留白 0.12 秒。剪到尾音时，试着把留白调长。语速和录音环境不同，需要逐段回听。
3. **字幕**　右键改识别错的词。尤其要核对人名、价格和否定词。需要在其他软件里排版，可以导出不带字幕的 MP4 和单独的 SRT。导出 FCPXML 后请在目标编辑器里试导入，并保留原始素材。

## 安装指南

> 适用于 Apple Silicon Mac，最低目标为 macOS 14。系统语音识别需要相应语言包。首次使用可能要联网下载，macOS 14 和 15 使用旧版语音识别接口。

### 下载安装包

从 [GitHub Releases](https://github.com/wang-builds/cutword/releases/latest) 获取 DMG 文件，打开后将应用拖到「应用程序」。如系统提示无法验证开发者，请先核对发行来源，或自行从源代码构建。

### 从源码编译打包

零第三方依赖（`Package.swift` 仅调用系统原生框架），克隆后一行脚本即可生成 `.app` 与 `.dmg`：

```bash
git clone https://github.com/wang-builds/cutword.git
cd cutword
swift test
./scripts/package_app.sh
open dist/CutWord.app
```

---

## 命令行与 AI Agent Skill

`CutWord.app` 内置了完整的无头命令行工具 `cutword`（可从 `/Applications/CutWord.app/Contents/MacOS/cutword` 调用），可用下列命令处理一条视频。请先确认输出文件名没有被占用。

```bash
export PATH="/Applications/CutWord.app/Contents/MacOS:$PATH"

# 1. 导出口播粗剪、字幕和时间线
cutword auto raw_talking.mp4 \
  --out clean_subtitled.mp4 \
  --srt clean.srt \
  --fcpxml clean.fcpxml

# 2. 仅导出纯净精剪无字幕 MP4 + 对齐好的 SRT（适合拖进剪映/PR 加自定义花字）
cutword auto raw_talking.mp4 --no-burn-captions --out clean_pure.mp4 --srt clean.srt

# 3. 仅输出逐字时间戳与废片切点 JSON 报告（不渲染视频）
cutword analyze raw_talking.mp4 --json > report.json

# 4. 在本地生成一段含口误与停顿的测试口播视频
cutword demo --out sample_raw.mp4
```

### 接入 Claude Code / Cursor / Codex / Antigravity

[命令行使用说明](skills/cutword/SKILL.md)可以交给编程助手参考。下面的示例把说明复制到 Claude Code 的个人技能目录，已有同名文件时请先比较内容。

```bash
mkdir -p ~/.claude/skills/cutword && cp -n skills/cutword/SKILL.md ~/.claude/skills/cutword/
```

---

## 技术架构

```text
CutWord (Pure Swift 6.2 · Zero External Dependencies)
├── CutWordCore/
│   ├── AudioWaveformAnalyzer.swift  # AVAssetReader 16kHz 单声道 PCM 能量包络与静音区间检测
│   ├── SpeechEngine.swift           # SpeechAnalyzer + SpeechTranscriber 本地离线逐字时间戳提取
│   ├── SmartCutDetector.swift       # 分句聚类、中英口癖识别、同音字归一 NG 重录检测、时间轴编译器
│   ├── Exporters.swift              # AVMutableComposition 无缝拼接 + 8ms 防爆音 AudioMix + CoreImage 字幕烧录 + SRT/FCPXML
│   └── CutWordPipeline.swift        # 端到端分析流水线 + 内置 TTS 实测样片生成器
├── CutWordCLI/                      # `cutword` 命令行批处理工具 (demo / analyze / auto)
└── CutWordApp/                      # 原生 SwiftUI 暗色非线性文字剪辑工作台
```

---

## 商务合作与企业定制

剪字继续免费开源。需要把它接入现有制作流程，可以先谈一条样片的付费试做。

- **试做前**　约定一条获授权的样片、需保留的表达、输出格式、报价和修改范围。
- **交付**　按约定提供粗剪 MP4 和 SRT，标出需人工确认的词句。若要接入现有软件，先核对软件与版本。
- **验收**　对照保留清单，检查字幕首尾和剪切点，再由剪辑师在指定软件中试导入。批量处理和系统集成另行确认。

[yanghe.work@outlook.com](mailto:yanghe.work@outlook.com?subject=CutWord%20口播试剪) · 先说说哪一步最费时间，不用先发视频。[看一条试剪会交付什么](docs/sample/pilot.md)

---

## 更多作品

[软件实施与客户培训案例](https://wang-builds.github.io/portfolio/) · [订单核对](https://github.com/wang-builds/crossflow-agent) · [文档核查](https://github.com/wang-builds/docaudit-agent)

## 开源协议与自媒体分享说明

[MIT 许可证](LICENSE) · 欢迎分享使用过程和改进建议。如果某句话剪错了，欢迎用虚构台词[告诉我发生了什么](https://github.com/wang-builds/cutword/issues/new)。请勿公开客户原片或联系方式。
