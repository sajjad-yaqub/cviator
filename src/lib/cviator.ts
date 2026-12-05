import { z } from "zod";

export const analysisSchema = z.object({
  score: z.number().min(0).max(100),
  covered: z.array(z.object({ requirement: z.string(), proof: z.string() })),
  partial: z.array(z.string()),
  missing: z.array(z.string()),
});
export type AnalysisResult = z.infer<typeof analysisSchema>;
export const questionSchema = z.object({ requirement: z.string(), type: z.enum(["partial", "missing"]), question: z.string() });
export type QuestionItem = z.infer<typeof questionSchema>;
export const answerSchema = z.object({ requirement: z.string(), question: z.string(), answer: z.string(), skipped: z.boolean() });
export type QuestionAnswer = z.infer<typeof answerSchema>;

export function parseModelJson(text: string): unknown {
  const body = text.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1] ?? text.trim();
  try { return JSON.parse(body); } catch {
    const start = body.search(/[\[{]/);
    const end = Math.max(body.lastIndexOf("}"), body.lastIndexOf("]"));
    if (start < 0 || end <= start) throw new Error("Groq returned an unreadable result. Please try again.");
    return JSON.parse(body.slice(start, end + 1));
  }
}

export function formatAnswers(answers: QuestionAnswer[]): string {
  return answers.map(item => `Requirement: ${item.requirement}\nQuestion: ${item.question}\nAnswer: ${item.skipped ? "I don't have this" : item.answer}`).join("\n\n");
}

export function fallbackQuestions(partial: string[], missing: string[]): QuestionItem[] {
  return [
    ...partial.map(requirement => ({ requirement, type: "partial" as const, question: `Have you worked with [${requirement}]? If so, describe where/how you used it.` })),
    ...missing.map(requirement => ({ requirement, type: "missing" as const, question: `Do you have experience with [${requirement}]? If so, please provide context or project examples.` })),
  ];
}

export function escapeCvText(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}