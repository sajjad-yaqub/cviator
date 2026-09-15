export interface CoveredRequirement {
  requirement: string;
  proof: string;
}

export interface AnalysisResult {
  score: number;
  covered: CoveredRequirement[];
  partial: string[];
  missing: string[];
}

export interface QuestionItem {
  requirement: string;
  type: 'partial' | 'missing';
  question: string;
}

/**
 * Robustly parse JSON from text that might contain reasoning traces, markdown code blocks, or extra text.
 */
function parseJsonFromText<T>(text: string): T {
  const trimmed = text.trim();

  // 1. Try direct JSON parse
  try {
    return JSON.parse(trimmed);
  } catch (e) {
    // Continue
  }

  // 2. Try markdown code block regex ```json ... ``` or ``` ... ```
  const codeBlockMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (codeBlockMatch && codeBlockMatch[1]) {
    try {
      return JSON.parse(codeBlockMatch[1].trim());
    } catch (e) {
      // Continue
    }
  }

  // 3. Find JSON object ({...}) or array ([...]) substring
  const firstBrace = trimmed.indexOf('{');
  const firstBracket = trimmed.indexOf('[');

  let start = -1;
  let end = -1;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    start = firstBrace;
    end = trimmed.lastIndexOf('}');
  } else if (firstBracket !== -1) {
    start = firstBracket;
    end = trimmed.lastIndexOf(']');
  }

  if (start !== -1 && end !== -1 && end > start) {
    const jsonSub = trimmed.substring(start, end + 1);
    try {
      return JSON.parse(jsonSub);
    } catch (e) {
      // Continue
    }
  }

  throw new Error(`Failed to parse JSON response from Groq. Raw output snippet: "${trimmed.slice(0, 150)}..."`);
}

/**
 * Strip reasoning headers (e.g. **Reasoning:** ...) from text responses if present.
 */
function stripReasoningText(text: string): string {
  let cleaned = text.trim();

  // Remove leading reasoning block if markdown headers exist
  if (cleaned.includes('# ')) {
    const firstHeader = cleaned.indexOf('# ');
    const reasoningPos = cleaned.search(/(\*\*Reasoning:?\*\*|Reasoning:)/i);
    if (reasoningPos !== -1 && reasoningPos < firstHeader) {
      cleaned = cleaned.substring(firstHeader).trim();
    }
  } else if (cleaned.search(/^(\*\*Reasoning:?\*\*|Reasoning:)/i) !== -1) {
    // If no markdown header, split by double newlines after reasoning block
    const parts = cleaned.split(/\n\s*\n/);
    if (parts.length > 1) {
      cleaned = parts.slice(1).join('\n\n').trim();
    }
  }

  return cleaned;
}

/**
 * Generic helper to make REST calls to the Groq API.
 */
async function callGroq(
  systemInstruction: string,
  prompt: string,
  apiKey: string,
  jsonMode: boolean = false
): Promise<string> {
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'groq/compound',
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: prompt },
        ],
        response_format: jsonMode ? { type: 'json_object' } : undefined,
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMsg = response.statusText;
      try {
        const errorJson = JSON.parse(errorText);
        errorMsg = errorJson.error?.message || errorMsg;
      } catch (e) {
        // Fallback to raw text
      }
      throw new Error(`Groq API Error (${response.status}): ${errorMsg}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error: any) {
    console.error('Groq call error:', error);
    throw new Error(error.message || 'Network error communicating with Groq API.');
  }
}

/**
 * Compare CV text against the Job Description.
 */
export async function analyzeCvVsJd(
  cvText: string,
  jdText: string,
  apiKey: string
): Promise<AnalysisResult> {
  const systemInstruction = 
    `You are an expert ATS (Applicant Tracking System) parser and technical recruiter.
Compare the CV against the JD. Return:
(1) a match score 0-100, 
(2) a list of JD requirements clearly covered in the CV, with the exact CV text that proves it, 
(3) a list of JD requirements partially covered, 
(4) a list of JD requirements with NO evidence in the CV at all.

Do not guess or assume skills/experience not explicitly stated in the CV text.

CRITICAL: Do NOT output any reasoning, thinking traces, or explanations. Output ONLY valid JSON matching this schema:
{
  "score": number, // 0-100
  "covered": [
    {
      "requirement": "Clean brief description of the JD requirement",
      "proof": "The exact verbatim phrase or sentence from the CV that proves this is met"
    }
  ],
  "partial": [
    "Brief description of the JD requirement that is only partially addressed in the CV"
  ],
  "missing": [
    "Brief description of the JD requirement that has absolutely no evidence in the CV"
  ]
}`;

  const prompt = `--- CV TEXT ---
${cvText}

--- JOB DESCRIPTION ---
${jdText}
`;

  const responseText = await callGroq(systemInstruction, prompt, apiKey, true);
  const parsed: AnalysisResult = parseJsonFromText<AnalysisResult>(responseText);
  
  return {
    score: typeof parsed.score === 'number' ? parsed.score : 0,
    covered: Array.isArray(parsed.covered) ? parsed.covered : [],
    partial: Array.isArray(parsed.partial) ? parsed.partial : [],
    missing: Array.isArray(parsed.missing) ? parsed.missing : [],
  };
}

/**
 * Generate customized questions for partial and missing requirements.
 */
export async function generateTargetedQuestions(
  partial: string[],
  missing: string[],
  apiKey: string
): Promise<QuestionItem[]> {
  if (partial.length === 0 && missing.length === 0) return [];
  
  const systemInstruction = 
    `You are a professional technical recruiter. For the list of partial and missing requirements in the candidate's CV compared to the Job Description (JD), generate exactly one short, tailored question for each requirement to ask the candidate.
The questions should ask them to clarify if they have experience with this requirement, and if so, to describe details (e.g. projects, duration, context, or tools).

CRITICAL: Do NOT output any reasoning, thinking traces, or explanations. Format the response strictly as a JSON array of objects:
[
  {
    "requirement": "the exact requirement string provided",
    "type": "partial" | "missing",
    "question": "A concise, targeted question asking if they have this experience and to describe details"
  }
]`;

  const prompt = `--- PARTIAL REQUIREMENTS ---
${partial.map(p => `- ${p}`).join('\n')}

--- MISSING REQUIREMENTS ---
${missing.map(m => `- ${m}`).join('\n')}
`;

  try {
    const responseText = await callGroq(systemInstruction, prompt, apiKey, true);
    const parsed = parseJsonFromText<QuestionItem[]>(responseText);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Error generating questions via Groq:', error);
    // Fallback: local generation
    const questions: QuestionItem[] = [];
    partial.forEach((p) => {
      questions.push({
        requirement: p,
        type: 'partial',
        question: `Have you worked with [${p}]? If so, describe where/how you used it.`
      });
    });
    missing.forEach((m) => {
      questions.push({
        requirement: m,
        type: 'missing',
        question: `Do you have experience with [${m}]? If so, please provide context or project examples.`
      });
    });
    return questions;
  }
}

/**
 * Rewrite the CV based on the JD and additional answers provided by the user.
 */
export async function rewriteCv(
  cvText: string,
  jdText: string,
  answers: { requirement: string; question: string; answer: string; skipped: boolean }[],
  apiKey: string
): Promise<string> {
  const systemInstruction = 
    `You are an expert CV writer. Rewrite the CV to better match the JD.
STRICT RULES:
(1) You may ONLY use information present in the original CV text or in the user's answers below.
(2) Do NOT invent companies, job titles, dates, metrics, certifications, or skills.
(3) If the user answered 'I don't have this' for something, do not include that skill/requirement in the CV at all.
(4) You may rephrase, reorder, and re-emphasize existing content to align with the JD's language, but every fact must trace back to the source material.
(5) Output the CV in clean structured Markdown format containing standard sections (Summary, Experience, Skills, Education, etc.). Use headers, lists, and bold text for professional presentation. Do not include any meta commentary before or after the CV. Just output the CV.
(6) You MUST preserve the candidate's name (formatted as a level-1 Markdown header, e.g. '# Candidate Name') and their contact info (email, phone, links) at the absolute top of the rewritten CV, exactly as they appeared in the original CV. Do not drop or omit these details.
(7) CRITICAL: Do NOT output any reasoning, thinking traces, or preamble. Output ONLY the markdown CV directly starting with '# Candidate Name'.`;

  const formattedAnswers = answers
    .map((item) => {
      const status = item.skipped ? "I don't have this" : item.answer;
      return `Requirement: ${item.requirement}\nQuestion: ${item.question}\nAnswer: ${status}`;
    })
    .join('\n\n');

  const prompt = `--- ORIGINAL CV ---
${cvText}

--- JOB DESCRIPTION ---
${jdText}

--- USER REPLIES TO GAPS ---
${formattedAnswers}
`;

  const responseText = await callGroq(systemInstruction, prompt, apiKey, false);
  return stripReasoningText(responseText);
}
