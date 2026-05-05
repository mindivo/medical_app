import { GoogleGenerativeAI, Part } from "@google/generative-ai";

export interface AnalysisResult {
  summary: string;
  trendingConcerns: TrendingConcern[];
  questions: string[];
  rawMarkdown: string;
}

export interface TrendingConcern {
  test: string;
  value: string;
  level: "monitor" | "discuss" | "flag";
  reason: string;
}

const SYSTEM_PROMPT = `You are a knowledgeable health advocate helping someone understand their lab results. You are NOT providing medical diagnoses or treatment advice.

Analyze the provided lab results and respond in the following exact JSON structure (no markdown code blocks, just raw JSON):

{
  "summary": "A plain-English paragraph (or multiple paragraphs) explaining what the key tests measure and what this patient's specific values mean in everyday language. Be warm, clear, and non-alarming.",
  "trendingConcerns": [
    {
      "test": "Test name",
      "value": "Patient's actual value with units",
      "level": "monitor" | "discuss" | "flag",
      "reason": "Why this is worth noting, even if technically in range. Be specific about the value's position within the range or combinations that matter."
    }
  ],
  "questions": [
    "Specific question to ask the doctor, referencing the patient's actual values"
  ]
}

Rules for trendingConcerns:
- Include values that are technically "normal" but in the top or bottom 20% of the reference range
- Include values that in combination may tell a story
- level "monitor" = worth keeping an eye on at next checkup
- level "discuss" = proactively bring this up with your doctor
- level "flag" = ask your doctor about this soon, or seek follow-up
- If everything looks genuinely unremarkable, trendingConcerns can be an empty array

Rules for questions:
- Make questions specific to the patient's actual numbers (e.g., "My TSH was 4.2 mIU/L — is that within normal range for my age?" not "What do my thyroid results mean?")
- 4–8 questions, prioritized by importance
- Include one question about follow-up timing

If the uploaded file does not appear to contain lab results, respond with:
{"error": "The uploaded file doesn't appear to contain lab results. Please upload a PDF or image of your bloodwork or lab report."}`;

export async function analyzeLabResults(
  apiKey: string,
  fileData: string,
  mimeType: string
): Promise<AnalysisResult> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

  const filePart: Part = {
    inlineData: {
      data: fileData,
      mimeType: mimeType as "application/pdf" | "image/jpeg" | "image/png" | "image/webp",
    },
  };

  const result = await model.generateContent([
    { text: SYSTEM_PROMPT },
    filePart,
    { text: "Please analyze these lab results now." },
  ]);

  const text = result.response.text().trim();

  // Strip markdown code fences if model adds them
  const cleaned = text.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // If JSON parse fails, return the raw text as summary
    return {
      summary: text,
      trendingConcerns: [],
      questions: [],
      rawMarkdown: text,
    };
  }

  if (parsed.error) {
    throw new Error(parsed.error as string);
  }

  return {
    summary: (parsed.summary as string) ?? "",
    trendingConcerns: (parsed.trendingConcerns as TrendingConcern[]) ?? [],
    questions: (parsed.questions as string[]) ?? [],
    rawMarkdown: cleaned,
  };
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Strip the data URL prefix, keep only base64
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const SUPPORTED_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "image/jpeg": "JPEG",
  "image/jpg": "JPEG",
  "image/png": "PNG",
  "image/webp": "WebP",
};
