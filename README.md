<div align="center">

<img src="docs/media/app-icon-1024.png" width="108" alt="CutWord Icon" />

# CutWord · 剪字

**录完口播全是停顿冷场、「嗯/啊/那个」口癖和说错重来的 NG 废句？不用开剪辑会员，也不用装 3 GB 的 Python + Whisper 环境——双击这个仅 `2.2 MB` 的 macOS 原生小工具，断网本地一秒切掉废片、删字即成片。**  
*Cut awkward silences, filler words ("um/uh"), and repeated bad takes from talking-head videos in seconds — 100% offline on Apple Silicon in a **2.2 MB** native Swift app (zero cloud subscriptions, zero paywalled captions, zero 3 GB Whisper downloads).*

作者 / Maintainer：**贺洋 (Yang He)** · Personal GitHub: [@a3152557994-ship-it](https://github.com/a3152557994-ship-it) · Apple App Store Developer: **Yang He**

[![Release](https://img.shields.io/github/v/release/wang-builds/cutword?color=10b981&label=Download%20DMG)](https://github.com/wang-builds/cutword/releases/latest)
[![Platform](https://img.shields.io/badge/macOS-14%2B%20Apple%20Silicon-111827?logo=apple)](https://github.com/wang-builds/cutword/releases/latest)
[![Swift](https://img.shields.io/badge/Swift-6.2%20Native-F05138?logo=swift&logoColor=white)](Package.swift)
[![Offline](https://img.shields.io/badge/Privacy-100%25%20On--Device-059669)](#技术架构)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[**简体中文**](README.md) · [**English**](README.en.md) · [**下载 macOS 安装包 (.dmg)**](https://github.com/wang-builds/cutword/releases/download/v1.1.0/CutWord-1.1.0-macos-arm64.dmg) · [**命令行与 AI Agent Skill**](#命令行与-ai-agent-skill) · [**商务合作 / 企业定制**](#商务合作与企业定制)

</div>

- **✂️ 毫秒级自动剪气口 (`16kHz` Silence Trim)**：自动切除 `≥0.45s` 冷场静音，保留 `120ms` 自然呼吸留白并加 `8ms` 音频淡入淡出，彻底消除硬切爆音。
- **🔁 NG 重录废句与口癖自动剔除 (Retake & Filler Removal)**：同音感知自动划除「说错重来」的前遍废句与 `嗯 / 啊 / 那个 / 就是说 / um / uh` 口癖水词。
- **📝 删字即剪片 + 零渲染实时预览 (Click-to-Cut Transcript)**：左键点任意字词秒切保留/剔除并实时跳接预览，右键直接修正同音错别字。
- **🎬 三路零门槛导出 (`MP4` / `.srt` / `FCPXML`)**：一键直出卡拉 OK 高亮字幕成片、校准 `.srt`（0 元拖入免费版剪映/PR/达芬奇）或无损 `FCPXML v1.10` 时间轴。
- **⚡ 2.2 MB 纯原生离线 + CLI 自动化**：直接调用 Apple Silicon 系统内置神经网络引擎（0 Python / 0 API Key），自带 `cutword auto` 命令行与 AI Agent Skill。

---

<div align="center">
  <img src="docs/media/demo.gif" width="100%" alt="CutWord 实机演示动图" />
</div>

> **💡 科技博主 / 开发者 5 秒实测提示**：打开软件无需自备口播素材，直接点击右上角 **「一键载入实测废片」**，本机即刻生成一段含「冷场停顿 + 说错重录 NG 句 + 口癖词」的测试视频并完成自动精剪，开箱即可验证效果。

---

## 为什么要做 CutWord？

录一条 3 分钟的口播视频，真正头疼的从来不是调色，而是**剪掉十几个换气停顿、口癖「嗯/啊/那个」，以及一遍遍说错重来的 NG 废句**：

| 常见方案 | 真实卡点 |
| :--- | :--- |
| **商业剪辑软件** | 「识别字幕」「智能剪气口」「去水词」相继锁入付费会员，且新版草稿文件已加密无法外部脚本直改 |
| **Descript 等海外工具** | 订阅制（$16–$24/月），需上传云端转写，对中文同音字与中式「不对重来」口误识别水土不服 |
| **Python + Whisper 开源脚本** | 动辄配置 Conda / PyTorch / FFmpeg 环境，还要下载 **1.5 GB ~ 3 GB** 模型权重，换台电脑又报错 |
| **CutWord · 剪字（本项目）** | 直接调用 Apple Silicon 系统内置神经网络语音引擎与硬件编解码，**整个 App 仅 2.2 MB**，双击即用、断网可跑、永久免费开源 |

<div align="center">
  <img src="docs/media/app-studio.png" width="100%" alt="CutWord macOS 原生工作台实机截图" />
</div>

---

## 核心特性

- **✂️ 毫秒级气口切除 + 自然呼吸留白 + 防爆音过渡**  
  基于 `16kHz PCM` 声学能量扫描，自动切除 `≥ 0.45s`（可滑块实时调节）的冷场静音；智能保留字词首尾 `120ms` 自然呼吸气口，并在每一处跳剪接缝自动施加 `8ms` 音频淡入淡出斜坡，彻底告别硬切「咔哒」爆音。
- **🔁 中文同音感知「NG 重录废句」自动识别**  
  针对口播高频出现的 *「今天给大家实测一款本地剪辑……不对重来……今天给大家实测一款完全免费的本地口播文字剪辑工具」*，内置中文常见同音字归一与前缀相似度比对，自动将前一遍废稿整句标红划除，精准保留最后一遍完整表达。
- **🧹 中英口癖水词一键标橙剔除**  
  自动识别独立口癖与犹豫词（`嗯`、`啊`、`呃`、`那个`、`就是说`、`怎么说呢`、`um`、`uh` 等），一秒收紧口播节奏。
- **📝 真正的「删字即剪片」+ 实时无损跳接预览**  
  - **左键点任意字词**：立即切换「划除 / 保留」对应时间轴视频片段，左侧 `AVMutableComposition` 播放器**零等待实时预览跳接效果**（无需先渲染导出）。  
  - **右键点任意字词**：秒改同音错别字，实时同步到烧录字幕与导出 `.srt`。
- **🚀 三路零门槛导出（完美兼容剪映 / Final Cut Pro / PR / 达芬奇）**  
  1. **一键直出动态高亮字幕成片 (`MP4`)**：`CoreImage` 渲染逐字卡拉 OK 金色高亮胶囊字幕 + `VideoToolbox` 硬件加速直出。  
  2. **导出纯净 MP4 + 校准 `.srt` 字幕（0 元平替会员字幕）**：将精剪后的无字幕 MP4 与重新校准好时间轴的 `.srt` 一起拖入**任意免费版剪映 / Premiere / 达芬奇**，0 成本直接套花字。  
  3. **导出无损 `FCPXML v1.10` 时间轴**：直接导入 Final Cut Pro 或 DaVinci Resolve，完整保留原素材画质、全部剪辑切点与独立字幕轨。

---

## 30 秒安装指南

> **系统要求**：Apple Silicon Mac（M1 / M2 / M3 / M4 / M5），系统版本 **macOS 14 (Sonoma) / 15 (Sequoia) / 26+ 全兼容**（`macOS 26+` 自动启用新一代 `SpeechAnalyzer` 神经网络逐字引擎；`macOS 14/15` 自动无缝回退系统离线 `SFSpeechRecognizer` 引擎）。

### 方式一：Homebrew 一键安装（推荐）

自动安装桌面版 `CutWord.app` 与终端命令行 `cutword`（Cask 脚本已内置自动清除未公证应用首次拦截属性）：

```bash
brew install --cask wang-builds/tap/cutword
```

### 方式二：直接下载 `.dmg` 安装包（2.2 MB）

1. 前往 [**Releases 页面下载最新版 `CutWord-1.1.0-macos-arm64.dmg`**](https://github.com/wang-builds/cutword/releases/download/v1.1.0/CutWord-1.1.0-macos-arm64.dmg)，拖入 `Applications` 文件夹。
2. 由于个人开源项目未购买每年 $99 的 Apple Developer ID 公证签名，首次打开若提示「无法验证开发者」，在终端执行一行命令即可放行：

```bash
xattr -cr /Applications/CutWord.app
```

### 方式三：从源码编译打包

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

`CutWord.app` 内置了完整的无头命令行工具 `cutword`（通过 Homebrew 安装后已自动加入 `PATH`），非常适合批量自动化剪辑或交给 AI 编程助手调用：

```bash
# 1. 一键全自动精剪口播视频（切气口 + 删口癖 + 删 NG 废句 + 烧录高亮字幕 + 导出 SRT 与 FCPXML）
cutword auto raw_talking.mp4 \
  --out clean_subtitled.mp4 \
  --srt clean.srt \
  --fcpxml clean.fcpxml

# 2. 仅导出纯净精剪无字幕 MP4 + 对齐好的 SRT（适合拖进剪映/PR 加自定义花字）
cutword auto raw_talking.mp4 --no-subtitles --out clean_pure.mp4 --srt clean.srt

# 3. 仅输出逐字时间戳与废片切点 JSON 报告（不渲染视频）
cutword analyze raw_talking.mp4 --json report.json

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

如果你所在的团队（MCN 机构、知识博主矩阵、企业内训或硬件厂商）有以下定制与合作需求，欢迎直接联系作者：

- **批量口播自动化流水线定制**：多机位批量粗剪、专属行业词库纠错、私有化 NAS / 本地工作站无人值守成片渲染；
- **macOS / iOS 原生音视频与 AI Agent 工具定制开发**：基于 Swift / Apple Silicon 本地模型或混合云工作流的专属商业软件研发；
- **产品推广合作与开源赞助**。

📬 **作者与直联邮箱**：**贺洋 (Yang He)** · `a3152557994@gmail.com` / `3152557994@qq.com`（邮件标题请注明「CutWord 交流/合作」，24 小时内必回） · 💬 也可直接在 [GitHub Discussions](https://github.com/wang-builds/cutword/discussions) 留言交流。

---

## 更多阿王出品独立效率工具

同样坚持 **轻量原生 · 本地离线优先 · 0 开屏广告** 的独立作品：

- 🗣️ [**IslandPrompter · 灵动提词**](https://github.com/wang-builds/island-prompter)（[在线即用](https://wang-builds.github.io/island-prompter/)）— 贴紧灵动岛防飘眼悬浮提词器，支持系统级真画中画置顶与本地语音跟读（MIT 开源）
- 📄 [**PaperClean · 净卷宝**](https://github.com/wang-builds/paper-clean)（[在线即用](https://wang-builds.github.io/paper-clean/)）— 浏览器本地像素算法秒去试卷红叉与手写笔迹，智能加宽解答留白并直连 A4 打印（MIT 开源）
- 🔍 [**PureScan · 配料照妖镜**](https://apps.apple.com/app/id6837347918)（iOS）— 免条形码 0.3 秒离线拍食品、护肤品、猫狗粮配料表避雷
- 🛡️ [**CleanShield · 净盾**](https://apps.apple.com/app/id6836843272)（iOS）— Safari 零权限静态网页去广告 + 原图分享前一键抹除照片 GPS 定位
- 🧋 [**CupSnap · 贴一杯**](https://apps.apple.com/app/id6837625024)（iOS）— 0 广告离线拍奶茶咖啡自动抠白边贴纸日历与小票识别
- 🎞️ [**WaitCam · 等片相机**](https://apps.apple.com/app/id6837624010)（iOS）— 拍完锁进暗房 12 小时延迟显影的复古胶卷仪式感相机

---

## 开源协议与自媒体分享说明

本项目采用 [**MIT License**](LICENSE) 永久开源免费。  
非常欢迎 **B 站 UP 主、抖音/小红书创作者、独立开发者周刊与技术社区** 实测、录屏分享或二次开发（附上本仓库链接 `https://github.com/wang-builds/cutword` 即可）。如果你遇到了特定方言或口误句式没被识别出来，欢迎直接提 Issue！
