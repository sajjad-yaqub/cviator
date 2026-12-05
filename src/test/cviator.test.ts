import { describe, expect, it } from "vitest";
import { analysisSchema, escapeCvText, fallbackQuestions, formatAnswers, parseModelJson } from "@/lib/cviator";

describe("Imported CV workflow", () => {
  it("parses a fenced score result with concrete evidence", () => {
    const result = analysisSchema.parse(parseModelJson('```json\n{"score":75,"covered":[{"requirement":"React","proof":"Built React apps"}],"partial":[],"missing":["SQL"]}\n```'));
    expect(result.score).toBe(75);
    expect(result.covered[0]?.proof).toBe("Built React apps");
    expect(result.missing).toEqual(["SQL"]);
  });
  it("rejects scores outside 0–100", () => {
    expect(analysisSchema.safeParse({ score: 101, covered: [], partial: [], missing: [] }).success).toBe(false);
  });
  it("sends skipped requirements as absent, never the previous answer", () => {
    const text = formatAnswers([{ requirement: "SQL", question: "Used SQL?", answer: "Ten years", skipped: true }]);
    expect(text).toContain("Answer: I don't have this");
    expect(text).not.toContain("Ten years");
  });
  it("retains all gaps when falling back to local questions", () => {
    expect(fallbackQuestions(["React"], ["SQL"]).map(item => [item.requirement, item.type])).toEqual([["React", "partial"], ["SQL", "missing"]]);
  });
  it("prevents CV content from injecting executable markup", () => {
    expect(escapeCvText('<img src=x onerror="alert(1)">')).toBe("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  });
});