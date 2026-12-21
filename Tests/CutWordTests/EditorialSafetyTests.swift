import Testing
@testable import CutWordCore

@Suite("Meaning and word boundaries")
struct EditorialSafetyTests {
    private func plan(_ phrases: [String]) -> EditPlan {
        let raw = phrases.enumerated().map { index, text in
            WordToken(text: text, start: Double(index), end: Double(index) + 0.6)
        }
        let a = SmartCutDetector.analyzeTranscript(tokens: raw, duration: Double(phrases.count), silenceSpans: [])
        return SmartCutDetector.compileEditPlan(tokens: a.tokens, clauses: a.clauses,
            silenceSpans: [], duration: Double(phrases.count), config: CutWordConfig())
    }

    @Test func preserveParallelQuestionsAndTheirBridge() {
        let p = plan(["Why choose this route?", "Look at the map,", "Why climb this mountain?"])
        #expect(p.cutNGClauseCount == 0)
        #expect(p.captionCues.contains { $0.plainText == "Look at the map," })
    }

    @Test func keepAContrastAndCompletedRepetition() {
        #expect(plan(["not because it is easy,", "but because it is hard."]).cutNGClauseCount == 0)
        #expect(plan(["We have a plan.", "We have a plan."]).cutNGClauseCount == 0)
        #expect(plan(["今天我们收货。", "今天我们退货。"]).cutNGClauseCount == 0)
        #expect(plan(["今天开会。", "今天开会讨论报价。"]).cutNGClauseCount == 0)
    }

    @Test func preserveContentBetweenRelatedClauses() {
        #expect(plan(["we go", "we govern together"]).cutNGClauseCount == 0)
        #expect(plan(["we build", "only on request", "we build test rigs."]).cutNGClauseCount == 0)
    }

    @Test func stillTrimAnUnfinishedTake() {
        #expect(plan(["we build", "we build test rigs."]).cutNGClauseCount == 1)
        #expect(plan(["明天出发", "明天出发去上海。"]).cutNGClauseCount == 1)
    }

    @Test func keepFillerControlsSeparateFromRetakes() {
        let p = plan(["明天出发", "嗯", "明天出发去上海。"])
        #expect(p.cutNGClauseCount == 1)
        #expect(p.cutFillerCount == 1)
    }

    @Test func captionWrappingCountsSpacesAndTrimsLineStarts() {
        let raw = ["Hello", " world", " again."].enumerated().map { index, text in
            WordToken(text: text, start: Double(index) * 0.3, end: Double(index + 1) * 0.3)
        }
        let a = SmartCutDetector.analyzeTranscript(tokens: raw, duration: 0.9, silenceSpans: [])
        let p = SmartCutDetector.compileEditPlan(tokens: a.tokens, clauses: a.clauses,
            silenceSpans: [], duration: 0.9, config: CutWordConfig())
        #expect(p.captionCues.map(\.plainText) == ["Hello world", "again."])
        #expect(SubtitleExporter.formatSRT(cues: p.captionCues).contains("Hello world"))
    }

    @Test func preserveTokenSpacingInCaptions() {
        let raw = [" We"," go"," home.","我们","回家。"].enumerated().map { index, text in
            WordToken(text: text, start: Double(index) * 0.3, end: Double(index + 1) * 0.3)
        }
        let a = SmartCutDetector.analyzeTranscript(tokens: raw, duration: 1.5, silenceSpans: [])
        let p = SmartCutDetector.compileEditPlan(tokens: a.tokens, clauses: a.clauses,
            silenceSpans: [], duration: 1.5, config: CutWordConfig())
        #expect(p.captionCues.map(\.plainText) == ["We go home.", "我们回家。"])
    }

    @Test func doNotDropPricesNegationsOrInstructions() {
        for lines in [
            ["今天的套餐包含早餐。", "今天的套餐不含晚餐。"],
            ["本月收入三万元。", "本月支出两万元。"],
            ["本周五发货。", "本周六发货。"],
            ["第一步核对订单。", "第二步核对运单。"],
            ["这笔订单能退。", "这笔订单不能退。"]
        ] {
            let edit = plan(lines)
            #expect(edit.cutNGClauseCount == 0)
            #expect(edit.captionCues.map(\.plainText).joined() == lines.joined())
        }
    }

    @Test func honorExplicitPriceCorrection() {
        let edit = plan(["这件商品售价三十元。", "不对重来。", "这件商品售价四十元。"])
        #expect(edit.cutNGClauseCount == 2)
        #expect(edit.captionCues.map(\.plainText).joined() == "这件商品售价四十元。")
    }
}
