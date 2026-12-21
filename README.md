<div align="center">

<img src="docs/media/app-icon-1024.png" width="108" alt="CutWord Icon" />

# CutWord · 剪字

**说错一句又重录？在 Mac 上按文字剪口播，保留满意的那一遍，再把粗剪视频和对齐的字幕交给剪辑师。**

剪字在 Apple Silicon 上本地处理。首次使用可能需要联网下载系统语音包。

[关注作者贺洋 · Yang He](https://github.com/a3152557994-ship-it) · [讨论容易剪错的句子](https://github.com/wang-builds/cutword/discussions)

[![Release](https://img.shields.io/github/v/release/wang-builds/cutword?color=10b981&label=Download%20DMG)](https://github.com/wang-builds/cutword/releases/latest)
[![Platform](https://img.shields.io/badge/macOS-14%2B%20Apple%20Silicon-111827?logo=apple)](https://github.com/wang-builds/cutword/releases/latest)
[![Swift](https://img.shields.io/badge/Swift-6.2%20Native-F05138?logo=swift&logoColor=white)](Package.swift)
[![Offline](https://img.shields.io/badge/Privacy-100%25%20On--Device-059669)](#技术架构)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[**简体中文**](README.md) · [**English**](README.en.md) · [**下载正式版 1.1.0 (.dmg)**](https://github.com/wang-builds/cutword/releases/download/v1.1.0/CutWord-1.1.0-macos-arm64.dmg) · [**命令行与 AI Agent Skill**](#命令行与-ai-agent-skill) · [**商务合作 / 企业定制**](#商务合作与企业定制)

[**试用 1.1.1 预览版**](https://github.com/wang-builds/cutword/releases/tag/v1.1.1-rc.1) · 减少误删刻意重复的句子，修正英文字幕空格。仅有临时签名，未经 Apple 公证，系统可能拦截。[对照测试与源码运行方法](docs/sample/speech.md)

</div>

**先看样例** · 一段内置合成口播从 22.5 秒剪到 13.2 秒，导出 6 条字幕。[查看删掉了哪一句](docs/sample/README.md) · [检查字幕时间码](docs/sample/cut.srt)

**团队试做** · [询问付费试做](mailto:a3152557994@gmail.com?subject=CutWord%20%E8%AF%95%E5%81%9A&body=%E7%9B%AE%E5%89%8D%E6%9C%80%E8%B4%B9%E6%97%B6%E9%97%B4%E7%9A%84%E6%AD%A5%E9%AA%A4%EF%BC%9A%0A%E6%AF%8F%E5%91%A8%E6%95%B0%E9%87%8F%E3%80%81%E6%97%B6%E9%95%BF%E5%92%8C%E8%AF%AD%E8%A8%80%EF%BC%9A%0A%E4%BD%BF%E7%94%A8%E7%9A%84%E5%89%AA%E8%BE%91%E8%BD%AF%E4%BB%B6%E5%8F%8A%E4%BA%A4%E4%BB%98%E6%A0%BC%E5%BC%8F%EF%BC%9A%0A%E9%AA%8C%E6%94%B6%E6%97%B6%E5%BF%85%E9%A1%BB%E4%BF%9D%E7%95%99%E7%9A%84%E5%86%85%E5%AE%B9%EF%BC%9A%0A%E5%8F%AF%E9%80%89%E9%A2%84%E7%AE%97%E8%8C%83%E5%9B%B4%EF%BC%9A)。[看看如何验收](docs/sample/pilot.md) · 先说最费时的一步和交付格式，无需发送原片。

**同一句话说三遍，应该剪掉两遍吗？** 一段演讲中，旧逻辑把刻意的重复和转折当成了重录。[按时间码看四处误判](docs/sample/speech.md)。修正已进入主分支源码。请回听标记处，再决定删哪一句。

---

<div align="center">
  <img src="docs/media/demo.gif" width="100%" alt="CutWord 实机演示动图" />
</div>

> **💡 科技博主 / 开发者 实测提示**：打开软件无需自备口播素材，直接点击右上角 **「一键载入实测废片」**，本机即刻生成一段含「冷场停顿 + 说错重录 NG 句 + 口癖词」的测试视频并完成自动精剪，开箱即可验证效果。

---

## 什么时候适合用剪字

适合需要把重复录制的口播先整理成粗剪，再交给剪辑师包装的团队。素材在本机处理，先预览删除位置，特别是人名、价格、否定词和有意停顿。多人对话、方言和背景音乐会影响识别，交付前仍需人工核对。

<div align="center">
  <img src="docs/media/app-studio.png" width="100%" alt="CutWord macOS 原生工作台实机截图" />
</div>

---

## 核心特性

- **✂️ 毫秒级气口切除 + 自然呼吸留白 + 防爆音过渡**  
  基于 `16kHz PCM` 声学能量扫描，自动切除 `≥ 0.45s`（可滑块实时调节）的冷场静音；智能保留字词首尾 `120ms` 自然呼吸气口，并在每一处跳剪接缝自动施加 `8ms` 音频淡入淡出斜坡，降低剪点处的爆音风险。
- **🔁 中文同音感知「NG 重录废句」自动识别**  
  针对口播高频出现的 *「今天给大家实测一款本地剪辑……不对重来……今天给大家实测一款完全免费的本地口播文字剪辑工具」*，内置中文常见同音字归一与前缀相似度比对，标出可能要删的前一遍。遇到排比或强调，请手动确认。
- **🧹 中英口癖水词一键标橙剔除**  
  自动识别独立口癖与犹豫词（`嗯`、`啊`、`呃`、`那个`、`就是说`、`怎么说呢`、`um`、`uh` 等），保留人工复核入口。
- **📝 真正的「删字即剪片」+ 实时无损跳接预览**  
  - **左键点任意字词**：立即切换「划除 / 保留」对应时间轴视频片段，左侧 `AVMutableComposition` 播放器**零等待实时预览跳接效果**（无需先渲染导出）。  
  - **右键点任意字词**：秒改同音错别字，实时同步到烧录字幕与导出 `.srt`。
- **按工作流选择输出**
  1. 直接查看带逐字高亮字幕的 MP4。
  2. 需要继续排版时，导出无字幕 MP4 和匹配的 SRT 字幕。
  3. 需要继续调整切点时，试用 FCPXML 时间轴，并保留原始素材文件。请先在目标剪辑软件和版本上验证导入。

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

`CutWord.app` 内置了完整的无头命令行工具 `cutword`（可从 `/Applications/CutWord.app/Contents/MacOS/cutword` 调用），非常适合批量自动化剪辑或交给 AI 编程助手调用：

```bash
export PATH="/Applications/CutWord.app/Contents/MacOS:$PATH"

# 1. 一键全自动精剪口播视频（切气口 + 删口癖 + 删 NG 废句 + 烧录高亮字幕 + 导出 SRT 与 FCPXML）
cutword auto raw_talking.mp4 \
  --out clean_subtitled.mp4 \
  --srt clean.srt \
  --fcpxml clean.fcpxml

# 2. 仅导出纯净精剪无字幕 MP4 + 对齐好的 SRT（适合拖进剪映/PR 加自定义花字）
cutword auto raw_talking.mp4 --no-subtitles --out clean_pure.mp4 --srt clean.srt

# 3. 仅输出逐字时间戳与废片切点 JSON 报告（不渲染视频）
cutword analyze raw_talking.mp4 --json > report.json

# 4. 在本地生成一段含口误与停顿的测试口播视频
cutword demo --out sample_raw.mp4
```

### 接入 Claude Code / Cursor / Codex / Antigravity

仓库内置标准 Agent Skill 文件 [`skills/cutword/SKILL.md`](skills/cutword/SKILL.md)，复制到你的 Agent 技能目录后，直接对 AI 说 **「帮我把桌面那条口播视频的气口和说错重录的废话剪掉，顺便出个字幕版」** 即可全自动完成：

```bash
mkdir -p ~/.claude/skills/cutword && cp skills/cutword/SKILL.md ~/.claude/skills/cutword/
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

[询问付费试做](mailto:a3152557994@gmail.com?subject=CutWord%20%E8%AF%95%E5%81%9A&body=%E7%9B%AE%E5%89%8D%E6%9C%80%E8%B4%B9%E6%97%B6%E9%97%B4%E7%9A%84%E6%AD%A5%E9%AA%A4%EF%BC%9A%0A%E6%AF%8F%E5%91%A8%E6%95%B0%E9%87%8F%E3%80%81%E6%97%B6%E9%95%BF%E5%92%8C%E8%AF%AD%E8%A8%80%EF%BC%9A%0A%E4%BD%BF%E7%94%A8%E7%9A%84%E5%89%AA%E8%BE%91%E8%BD%AF%E4%BB%B6%E5%8F%8A%E4%BA%A4%E4%BB%98%E6%A0%BC%E5%BC%8F%EF%BC%9A%0A%E9%AA%8C%E6%94%B6%E6%97%B6%E5%BF%85%E9%A1%BB%E4%BF%9D%E7%95%99%E7%9A%84%E5%86%85%E5%AE%B9%EF%BC%9A%0A%E5%8F%AF%E9%80%89%E9%A2%84%E7%AE%97%E8%8C%83%E5%9B%B4%EF%BC%9A) · [a3152557994@gmail.com](mailto:a3152557994@gmail.com) · [3152557994@qq.com](mailto:3152557994@qq.com) · [公开讨论](https://github.com/wang-builds/cutword/discussions)

也可直接发邮件给 [a3152557994@gmail.com](mailto:a3152557994@gmail.com)。公开讨论请用虚构台词，避免透露个人信息或未授权素材。

---

## 更多作品

[软件实施与客户培训案例](https://wang-builds.github.io/portfolio/) · [订单核对](https://github.com/wang-builds/crossflow-agent) · [文档核查](https://github.com/wang-builds/docaudit-agent)

## 开源协议与自媒体分享说明

本项目采用 [**MIT License**](LICENSE) 永久开源免费。  
非常欢迎 **B 站 UP 主、抖音/小红书创作者、独立开发者周刊与技术社区** 实测、录屏分享或二次开发（附上本仓库链接 `https://github.com/wang-builds/cutword` 即可）。如果你遇到了特定方言或口误句式没被识别出来，欢迎直接提 Issue！
