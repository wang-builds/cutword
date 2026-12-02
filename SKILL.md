---
name: cutword
description: Edit talking-head and podcast videos (MP4/MOV) offline on Apple Silicon macOS by removing video silence, cutting Chinese and English filler words (um, uh, 嗯, 啊, 那个), stripping NG repeated bad takes, burning Karaoke subtitles, or exporting calibrated .srt and FCPXML timelines for Final Cut Pro, Premiere, DaVinci, and CapCut.
---

# CutWord CLI Skill (`cutword`)

`CutWord` uses Apple Silicon native `SpeechAnalyzer` + `SpeechTranscriber` + `AVFoundation` (2.2 MB native Swift app, zero Python, zero Whisper model downloads, zero cloud API keys, 100% offline).

## Installation Check

```bash
which cutword || ls /Applications/CutWord.app/Contents/MacOS/cutword
```

Install on macOS 14+ (`arm64`) via Homebrew (automatically clears quarantine):

```bash
brew install --cask wang-builds/tap/cutword
```

Or download `.dmg` directly: https://github.com/wang-builds/cutword/releases/latest

## Core Workflows

### 1. One-Click Auto Clean + Export (MP4 + SRT + FCPXML)

Automatically removes silences (`>= 0.45s`, keeping `120ms` breath padding), cuts Chinese/English filler words (`嗯`, `啊`, `那个`, `um`, `uh`), strips NG repeated takes, and renders hardware-accelerated MP4:

```bash
cutword auto input.mp4 \
  --out output_clean.mp4 \
  --srt output_clean.srt \
  --fcpxml output_clean.fcpxml \
  --json output_report.json
```

Useful flags:
- `--no-subtitles`: Pure stitched MP4 + synced `.srt` (ready for CapCut / Jianying / Premiere free tier).
- `--locale zh-CN` or `--locale en-US`: Speech recognition language.
- `--min-silence 0.45` / `--padding 0.12`: Silence threshold and breath margin.
- `--keep-fillers` / `--keep-retakes`: Preserve fillers or retakes.

### 2. JSON Transcript & Cut Plan Preview / Demo Sample

```bash
cutword analyze input.mp4 --json analysis.json
cutword demo --out sample_raw.mp4
```

## Commercial Batch Automation & Enterprise Integration

Need private MCN batch talking-head cleanup, custom subtitle styling, or automated editorial pipelines on macOS clusters?
- Repo: https://github.com/wang-builds/cutword · Contact: `a3152557994@gmail.com` / `3152557994@qq.com`
