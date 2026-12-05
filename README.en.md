<div align="center">

<img src="docs/media/app-icon-1024.png" width="108" alt="CutWord Icon" />

# CutWord (剪字)

**Recording a 3-minute talking-head video shouldn't mean 40 minutes of manually cutting awkward silences, "um/uh" fillers, and repeated bad takes — or paying monthly cloud subscriptions just to export captions.**  
CutWord cleans and edits spoken video like a text document, **100% offline on Apple Silicon in a 2.2 MB native Swift 6 app** (zero Python, zero 3 GB Whisper downloads, zero API keys).

[![Release](https://img.shields.io/github/v/release/wang-builds/cutword?color=10b981&label=Download%20DMG)](https://github.com/wang-builds/cutword/releases/latest)
[![Platform](https://img.shields.io/badge/macOS-14%2B%20Apple%20Silicon-111827?logo=apple)](https://github.com/wang-builds/cutword/releases/latest)
[![Swift](https://img.shields.io/badge/Swift-6.2%20Native-F05138?logo=swift&logoColor=white)](Package.swift)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[**简体中文**](README.md) · [**English**](README.en.md) · [**Download `.dmg` (2.2 MB)**](https://github.com/wang-builds/cutword/releases/download/v1.1.0/CutWord-1.1.0-macos-arm64.dmg)

</div>

- **16kHz Acoustic Silence Trimming** — Automatically cuts dead air (`≥ 0.45s`) while keeping `120ms` natural breath padding and `8ms` click-free audio crossfades.
- **Automatic Bad-Take & Filler Removal** — Detects aborted retakes and filler words (`um`, `uh`, `嗯`, `啊`, `那个`), keeping only your clean final take.
- **Click Words to Cut Video Instantly** — Left-click any word to toggle cut/keep with zero-render `AVMutableComposition` preview; right-click to fix typos.
- **3 Zero-Paywall Export Formats** — Export burned-in karaoke MP4 (`VideoToolbox`), clean MP4 + calibrated `.srt` (for CapCut/Premiere/Resolve), or lossless `FCPXML v1.10`.
- **2.2 MB Native Bundle + CLI & Agent Skill** — Powered by macOS's built-in Apple Neural Engine, complete with `cutword auto` CLI and [`SKILL.md`](skills/cutword/SKILL.md) for AI coding agents.

---

<div align="center">
  <img src="docs/media/demo.gif" width="100%" alt="CutWord Live Demo" />
</div>

## Why CutWord?

- **No Cloud Subscriptions**: Descript charges $16–$24/mo and uploads gigabytes of raw footage to the cloud.
- **No Paywalled Auto-Captions**: Mainstream consumer editors increasingly lock silence-cutting, filler removal, and SRT export behind VIP tiers.
- **No 3 GB Python Environments**: No Conda, no PyTorch, no multi-gigabyte Whisper weight downloads. `CutWord` runs directly on macOS's built-in Apple Neural Engine (`SpeechAnalyzer` + `SpeechTranscriber` + `AVFoundation` + `VideoToolbox`) in a **2.2 MB** native bundle.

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
# Option 1: Homebrew (installs CutWord.app + `cutword` CLI and clears quarantine automatically)
brew install --cask wang-builds/tap/cutword

# Option 2: Build from source (zero external dependencies)
git clone https://github.com/wang-builds/cutword.git
cd cutword
./scripts/package_app.sh
```

If downloading the `.dmg` directly from [Releases](https://github.com/wang-builds/cutword/releases/latest), clear macOS Gatekeeper quarantine once before first launch:

```bash
xattr -cr /Applications/CutWord.app
```

## CLI Quickstart

```bash
# Auto-clean pauses, fillers & NG takes, and export subtitled MP4 + SRT + FCPXML
cutword auto input.mp4 --out clean.mp4 --srt clean.srt --fcpxml clean.fcpxml

# Generate a built-in spoken test video to try CutWord in 5 seconds
cutword demo --out sample_raw.mp4
```

## Custom Development & Commercial Inquiries

Need custom batch video automation, private creator pipelines, or native macOS/iOS & AI Agent tooling for your team?  
Reach out directly at **`a3152557994@gmail.com`** or open a thread in [GitHub Discussions](https://github.com/wang-builds/cutword/discussions).

## More Privacy-First Indie Tools by Wang

- [**IslandPrompter**](https://github.com/wang-builds/island-prompter) — Dynamic-Island eye-contact teleprompter with native PiP overlay & offline voice tracking (MIT)
- [**PaperClean**](https://github.com/wang-builds/paper-clean) — 100% client-side exam sheet handwriting remover & A4 print formatter (MIT)
- [**PureScan**](https://apps.apple.com/app/id6837347918) · [**CleanShield**](https://apps.apple.com/app/id6836843272) · [**CupSnap**](https://apps.apple.com/app/id6837625024) · [**WaitCam**](https://apps.apple.com/app/id6837624010) — Zero-ad, 100% offline iOS utilities on the App Store

## License

Released under the [MIT License](LICENSE).
