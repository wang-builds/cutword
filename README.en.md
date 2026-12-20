<div align="center">

<img src="docs/media/app-icon-1024.png" width="108" alt="CutWord Icon" />

# CutWord (剪字)

**Edit a spoken video by editing its transcript.** Review retakes and pauses on your Mac, then hand off a rough cut with subtitles timed to the new edit.

Processing runs on Apple Silicon. First use may require downloading a system speech model.

[![Release](https://img.shields.io/github/v/release/wang-builds/cutword?color=10b981&label=Download%20DMG)](https://github.com/wang-builds/cutword/releases/latest)
[![Platform](https://img.shields.io/badge/macOS-14%2B%20Apple%20Silicon-111827?logo=apple)](https://github.com/wang-builds/cutword/releases/latest)
[![Swift](https://img.shields.io/badge/Swift-6.2%20Native-F05138?logo=swift&logoColor=white)](Package.swift)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[**简体中文**](README.md) · [**English**](README.en.md) · [**Download `.dmg` (2.2 MB)**](https://github.com/wang-builds/cutword/releases/download/v1.1.0/CutWord-1.1.0-macos-arm64.dmg)

</div>

**See the cut** · Our built-in synthetic Mandarin clip went from 22.5 to 13.2 seconds with six subtitle cues. [Inspect the edit](docs/sample/README.md) · [Read the SRT](docs/sample/cut.srt)

**For teams** · [Discuss a paid pilot](mailto:a3152557994@gmail.com?subject=CutWord%20pilot&body=Current%20bottleneck%0AWeekly%20volume%2C%20duration%20and%20language%0AEditing%20tool%20and%20output%20format%0AWhat%20must%20be%20kept%0AOptional%20budget%20range). Tell me what slows you down and what file your editor needs. No footage needed for the first email. [Pilot checklist](docs/sample/pilot.md)

- **16kHz Acoustic Silence Trimming** — Automatically cuts dead air (`≥ 0.45s`) while keeping `120ms` natural breath padding and `8ms` click-free audio crossfades.
- **Automatic Bad-Take & Filler Removal** — Detects aborted retakes and filler words (`um`, `uh`, `嗯`, `啊`, `那个`), keeping only your clean final take.
- **Click Words to Cut Video Instantly** — Left-click any word to toggle cut/keep with zero-render `AVMutableComposition` preview; right-click to fix typos.
- **3 Zero-Paywall Export Formats** — Export burned-in karaoke MP4 (`VideoToolbox`), clean MP4 + calibrated `.srt` (for CapCut/Premiere/Resolve), or lossless `FCPXML v1.10`.
- **2.2 MB Native Bundle + CLI & Agent Skill** — Powered by macOS's built-in Apple Neural Engine, complete with `cutword auto` CLI and [`SKILL.md`](skills/cutword/SKILL.md) for AI coding agents.

---

<div align="center">
  <img src="docs/media/demo.gif" width="100%" alt="CutWord Live Demo" />
</div>

## When to use it

Start with a single speaker and a clean recording. Review names, prices, negations and intentional pauses before handing off the cut. Multiple speakers, background music and accents may require more manual corrections.

<div align="center">
  <img src="docs/media/app-studio.png" width="100%" alt="CutWord Native macOS Studio" />
</div>

## Features

- **16kHz Acoustic Silence Trimming**: Automatically removes dead air (`≥ 0.45s`) while preserving `120ms` natural breath padding and applying `8ms` audio cross-fades at every splice to eliminate clicks/pops.
- **NG Bad-Take & Filler Word Detection**: Automatically flags filler words (`uh`, `um`, `嗯`, `啊`, `那个`, `就是说`) and repeated aborted takes, keeping only your final clean delivery.
- **Click Words to Cut Video**: Click any token to toggle cut/keep with instant zero-render `AVMutableComposition` preview; right-click any token to fix homophone typos.
- **3 Export Workflows**:
  1. **Karaoke Subtitled MP4** (`CoreImage` dynamic word highlight + `VideoToolbox` hardware acceleration)
  2. **Clean MP4 + Calibrated `.srt`** (drag straight into CapCut, Premiere Pro, or DaVinci Resolve)
  3. **Lossless `FCPXML v1.10`** (native timeline + caption lane for Final Cut Pro & DaVinci Resolve)
- **Built-in CLI + AI Agent Skill**: Includes `cutword` CLI and [`skills/cutword/SKILL.md`](skills/cutword/SKILL.md) for Claude Code, Cursor, Codex, and Antigravity.

## Install

Requires an Apple Silicon Mac running **macOS 14 (Sonoma) or newer** (`macOS 26+` uses the modern `SpeechAnalyzer` engine; `macOS 14/15` automatically falls back to on-device `SFSpeechRecognizer`).

```bash
# Build from source
git clone https://github.com/wang-builds/cutword.git
cd cutword
./scripts/package_app.sh
```

For a direct download, use [Releases](https://github.com/wang-builds/cutword/releases/latest). If macOS cannot verify the developer, check the source before proceeding or build from source.

## CLI Quickstart

```bash
export PATH="/Applications/CutWord.app/Contents/MacOS:$PATH"

# Auto-clean pauses, fillers & NG takes, and export subtitled MP4 + SRT + FCPXML
cutword auto input.mp4 --out clean.mp4 --srt clean.srt --fcpxml clean.fcpxml

# Generate a built-in spoken test video
cutword demo --out sample_raw.mp4
```

## Custom Development & Commercial Inquiries

CutWord remains free and open source. A paid pilot can test one authorized clip against your workflow. We agree on the fee, revision scope, essential lines and target editor before starting.

I deliver a rough MP4, a timed SRT and notes on words that need human review. We check the essential lines, subtitle timing and import in the agreed editor. Batch processing and integration are scoped separately.

[Discuss a paid pilot](mailto:a3152557994@gmail.com?subject=CutWord%20pilot&body=Current%20bottleneck%0AWeekly%20volume%2C%20duration%20and%20language%0AEditing%20tool%20and%20output%20format%0AWhat%20must%20be%20kept%0AOptional%20budget%20range) · [a3152557994@gmail.com](mailto:a3152557994@gmail.com) · [Public discussion](https://github.com/wang-builds/cutword/discussions)

Please keep private footage and contact details out of public discussions.

## More projects

[Portfolio](https://wang-builds.github.io/portfolio/) · [Order reconciliation](https://github.com/wang-builds/crossflow-agent) · [Document checks](https://github.com/wang-builds/docaudit-agent)

## License

Released under the [MIT License](LICENSE).
