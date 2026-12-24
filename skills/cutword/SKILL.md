---
name: cutword
description: Edit talking-head videos (MP4/MOV) offline on Apple Silicon macOS by automatically cutting silences, Chinese/English filler words, and NG repeated bad takes, plus burning Karaoke subtitles or exporting calibrated .srt and FCPXML. Use when the user wants to clean up spoken video/audio, remove pauses or stutters, generate word-level subtitles, or export an edited timeline for Final Cut Pro / Premiere / DaVinci / CapCut.
---

# CutWord CLI Skill (`cutword`)

CutWord processes speech on Apple Silicon Macs running macOS 14 or later. The system may need to download a language pack before first use. Keep the original media and choose new output names. Review the edit before delivery.

## Installation check

```bash
command -v cutword || ls /Applications/CutWord.app/Contents/MacOS/cutword
```

If only the app bundle is installed, run `export PATH="/Applications/CutWord.app/Contents/MacOS:$PATH"` in this shell. If neither is installed, see [Releases](https://github.com/wang-builds/cutword/releases) or the build instructions. Keep macOS security protections enabled.

## Core Commands

### 1. One-Click Auto Clean + Export (MP4 + SRT + FCPXML)

Automatically transcribes with character-level timestamps, removes silences (`>= 0.45s` while keeping `120ms` natural breath padding), strips filler words (`嗯`, `啊`, `那个`, `就是说`, `uh`, `um`), detects NG repeated bad takes, and exports hardware-accelerated MP4:

```bash
cutword auto input.mp4 \
  --out output_clean.mp4 \
  --srt output_clean.srt \
  --fcpxml output_clean.fcpxml
```

Useful flags:
- `--no-burn-captions`: Export pure stitched MP4 without burned-in Karaoke captions (ideal when importing `output_clean.mp4` + `output_clean.srt` into CapCut / Jianying / Premiere).
- `--locale zh-CN` (default) or `--locale en-US`: Set speech recognition locale.
- `--min-silence 0.45`: Minimum silence gap in seconds to cut (default `0.45`).
- `--padding 0.12`: Breath padding kept around spoken words in seconds (default `0.12`).
- `--keep-fillers`: Keep filler words (`嗯/啊/那个`).
- `--keep-ng`: Keep repeated NG takes.

### 2. Inspect Transcript & Cut Plan Only (JSON)

When you want to inspect what `CutWord` will cut before rendering video:

```bash
cutword analyze input.mp4 --json > analysis.json
```

### 3. Generate Built-in Test Video

Generate a local demo MP4 containing synthetic Chinese speech, filler words, NG retakes, and long pauses for testing:

```bash
cutword demo --out sample_raw.mp4
```
