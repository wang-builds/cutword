<div align="center">

<img src="docs/media/app-icon-1024.png" width="108" alt="CutWord Icon" />

# CutWord (剪字)

**Cut a false start by deleting a subtitle line. Keep both languages in sync.**

[**Cut by transcript**](https://wang-builds.github.io/cutword/#en) · [**Retime captions for an existing edit**](https://wang-builds.github.io/cutword/sync.html#en) · [Mac app](https://github.com/wang-builds/cutword/releases/latest) · [简体中文](README.md)

Already have captions? Try the silent sample or load your own SRT or WebVTT. No upload or signup. Save the single HTML file to work offline.

</div>

[![CutWord Web showing the correct departure time inside a partially cut translation](docs/media/cutword-web-en.png)](https://wang-builds.github.io/cutword/#en)

New to retiming? [Practice five clicks in ClickDrill](https://wang-builds.github.io/clickdrill/cutword-en.html), then return to CutWord to export the sample captions.

In the demo, “Let me start over” and the correct ferry departure share one English caption. Deleting the entire caption would lose the right answer. Click **Replay cut**, then **Export → Review captions** to keep the departure and drop the false start.

The web editor exports retimed subtitles and a cut list for LosslessCut or FFmpeg. Use the Mac app below for speech recognition and direct MP4 export.

## Already finished the video?

[Open the retiming tool](https://wang-builds.github.io/cutword/sync.html#en) with a LosslessCut keep list and up to two source subtitle tracks. The two languages can have different line breaks and cue timings. Check partial lines against your local video, then save separate subtitles and timing notes.

[![The 3.5-second cut leaves a partial English caption. Review the remaining words before saving.](docs/media/cutword-sync-en.png)](https://wang-builds.github.io/cutword/sync.html#en)

In the demo, choose **Keep text** and **Download ZIP**. The sample includes a suggested edit. With your own material you decide which words remain. Use [the actual kept ranges in seconds](web/README.md#use-a-keep-list) for straight cuts at normal speed and verify the joins before delivery.

If a pasted track fails to load, choose **Go to line** to inspect the problem. [See an SRT with correct timestamps and a missing blank line](web/README.md#find-an-import-error).

## Native Mac app

Review retakes and pauses on Apple Silicon with macOS 14 or later. First use may require downloading a system speech model.

[**Download stable 1.1.0 (.dmg)**](https://github.com/wang-builds/cutword/releases/download/v1.1.0/CutWord-1.1.0-macos-arm64.dmg)

[**Try the 1.1.1 preview**](https://github.com/wang-builds/cutword/releases/tag/v1.1.1-rc.1) for fewer false retake flags and improved English caption spacing. The preview is ad hoc signed and has no Apple notarization. macOS may block it. [Tests and source instructions](docs/sample/speech.md)

“Don’t cut this part” erased a price in a synthetic Mandarin clip. [Compare both subtitle exports](docs/sample/negation.md#in-english) or [share a line that should survive a cut](https://github.com/wang-builds/cutword/discussions/1). This fix is in the Mac source only. Existing installers are unchanged.

I’m [Yang He](https://github.com/a3152557994-ship-it). In a test speech, CutWord flagged the first of three “We choose to go” lines as a retake. The speaker was building emphasis. All three belonged there.

The preview keeps complete repeated sentences unless it detects a retake cue. That leaves a little more for you to review. [Compare the four cuts with timecodes](docs/sample/speech.md).

[Inspect the Mandarin sample](docs/sample/README.md) · [Discuss a tricky cut](https://github.com/wang-builds/cutword/discussions/1) · [Hire me for a rough cut](docs/sample/pilot.md)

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
- **NG Bad-Take & Filler Word Detection**: Automatically flags filler words (`uh`, `um`, `嗯`, `啊`, `那个`, `就是说`) and possible retakes for you to review.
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

[Email me about a clip](mailto:a3152557994@gmail.com?subject=CutWord%20editing) at a3152557994@gmail.com. Tell me which part of the edit takes the most time. No footage needed for the first email.

## More projects

[Portfolio](https://wang-builds.github.io/portfolio/) · [Order reconciliation](https://github.com/wang-builds/crossflow-agent) · [Document checks](https://github.com/wang-builds/docaudit-agent)

## License

Released under the [MIT License](LICENSE).
