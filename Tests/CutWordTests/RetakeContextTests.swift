import Testing
@testable import CutWordCore

@Suite("Retake instructions in context")
struct RetakeContextTests {
    private func analyze(_ parts: [String]) -> (marked: String, subtitles: String) {
        let words = parts.enumerated().map { index, text in
            WordToken(text: text, start: Double(index) * 0.2, end: Double(index) * 0.2 + 0.18)
        }
        let duration = Double(words.count) * 0.2
        let result = SmartCutDetector.analyzeTranscript(tokens: words, duration: duration, silenceSpans: [])
        let plan = SmartCutDetector.compileEditPlan(tokens: result.tokens, clauses: result.clauses,
            silenceSpans: [], duration: duration, config: CutWordConfig())
        let marked = result.tokens.filter { $0.autoCutReason == .ngRepeat }.map(\.text).joined()
        return (marked, plan.captionCues.map(\.plainText).joined())
    }

    @Test("A cue inside a sentence is dialogue", arguments: [
        "别把这段剪掉。", "别把这段掐掉。", "这段剪掉会影响意思。", "这段剪掉？", "“这段剪掉”。",
        "请大家再来一遍。", "他刚才念错了。",
        "这段剪掉以后会怎样？", "我说的是“这段剪掉”。", "Take two minutes.", "let me restart the app."
    ])
    func preserveDialogue(_ line: String) {
        for parts in [[line], line.map { String($0) }] {
            let result = analyze(parts)
            #expect(result.marked.isEmpty)
        }
    }

    @Test("Do not use a negated cue as a bridge to cut an earlier price")
    func preservePriceAndInstruction() {
        let result = analyze(["售价三十元。", "别把这段剪掉。", "售价四十元。"])
        #expect(result.marked.isEmpty)
        #expect(result.subtitles == "售价三十元。别把这段剪掉。售价四十元。")
    }

    @Test("Keep both prices with per-word timing and speech recognizer currency formatting")
    func preserveTranscribedPrices() {
        let parts = [
            ("售", 0.42, 0.66), ("价", 0.66, 0.90), (" ¥30，", 0.90, 1.76),
            ("别", 2.46, 2.70), ("把", 2.70, 2.88), ("这", 2.88, 3.12), ("段", 3.12, 3.30),
            ("掐", 3.30, 3.60), ("掉", 3.60, 3.84),
            ("售", 4.64, 4.92), ("价", 4.92, 5.10), (" ¥40", 5.10, 5.58), ("。", 5.58, 5.66)
        ]
        let words = parts.map { WordToken(text: $0.0, start: $0.1, end: $0.2) }
        let r = SmartCutDetector.analyzeTranscript(tokens: words, duration: 6.2, silenceSpans: [])
        let edit = SmartCutDetector.compileEditPlan(tokens: r.tokens, clauses: r.clauses,
            silenceSpans: [], duration: 6.2, config: CutWordConfig())
        let text = edit.captionCues.map(\.plainText).joined()
        #expect(edit.cutNGClauseCount == 0)
        #expect(text.contains("¥30"))
        #expect(text.contains("别把这段掐掉"))
        #expect(text.contains("¥40"))
    }

    @Test("A joined restart needs a matching new take")
    func joinedRestart() {
        let good = analyze(["今天给大家实测一款本地剪辑不对重来", "今天给大家实测一款完全免费的本地剪辑工具。"])
        #expect(good.marked == "今天给大家实测一款本地剪辑不对重来")
        let quote = analyze(["录制时可以说不对重来。", "这就是今天的用法。"])
        #expect(quote.marked.isEmpty)
    }

    @Test("Standalone editing instructions still work")
    func keepAnExplicitRestart() {
        let result = analyze(["售价三十元。", "这段剪掉。", "售价四十元。"])
        #expect(result.marked == "售价三十元。这段剪掉。")
        #expect(result.subtitles == "售价四十元。")
    }
}
