import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const PRIMARY_MODEL = "gemini-4-hydrogen";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractErrorDetails(err: unknown): { status: number; message: string; isTransient: boolean } {
  let rawMessage = err instanceof Error ? err.message : String(err || "Unknown AI service error");
  let status =
    typeof err === "object" && err !== null && "status" in err && typeof (err as { status?: unknown }).status === "number"
      ? (err as { status: number }).status
      : 500;

  // Unwrap JSON error payloads returned by the Google GenAI SDK
  try {
    const trimmed = rawMessage.trim();
    if (trimmed.startsWith("{")) {
      const parsed = JSON.parse(trimmed) as { error?: { code?: number; message?: string; status?: string } };
      if (parsed?.error) {
        if (typeof parsed.error.code === "number") status = parsed.error.code;
        if (parsed.error.message) rawMessage = parsed.error.message;
      }
    }
  } catch {
    // Keep original rawMessage if not JSON
  }

  const isTransient =
    status === 503 ||
    status === 429 ||
    /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|temporarily/i.test(rawMessage);

  if (isTransient && status === 500) {
    status = 503;
  }

  return { status, message: rawMessage, isTransient };
}

async function generateWithRetry(
  params: Omit<Parameters<typeof ai.models.generateContent>[0], "model">
) {
  const modelsToTry = [PRIMARY_MODEL, FALLBACK_MODEL];
  let lastError: unknown;

  for (let mIdx = 0; mIdx < modelsToTry.length; mIdx++) {
    const model = modelsToTry[mIdx];
    const maxAttempts = mIdx === 0 ? 3 : 2;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await ai.models.generateContent({
          ...params,
          model,
        });
      } catch (err) {
        lastError = err;
        const { isTransient, status, message } = extractErrorDetails(err);
        console.warn(
          `Gemini call failed (model=${model}, attempt=${attempt}/${maxAttempts}, status=${status}): ${message}`
        );

        if (!isTransient) {
          throw err;
        }

        if (attempt < maxAttempts) {
          const backoffMs = 700 * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 250);
          await sleep(backoffMs);
        }
      }
    }
  }

  throw lastError;
}

function parseModelJson<T>(rawText: string | undefined): T {
  const cleaned = (rawText ?? "{}")
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "");
  return JSON.parse(cleaned) as T;
}

function sendAgentError(res: express.Response, err: unknown, fallbackMessage: string) {
  const { status, message, isTransient } = extractErrorDetails(err);
  if (isTransient) {
    return res.status(503).json({
      error:
        "The AI model is experiencing high demand right now (503). We automatically retried with our backup model—please wait a few seconds and try again.",
      code: 503,
    });
  }
  return res.status(status >= 400 && status < 600 ? status : 500).json({
    error: message || fallbackMessage,
    code: status,
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "20mb" }));

  // 1. Document Intelligence Agent: OCR extraction from handwritten khata images or raw text
  app.post("/api/agents/extract-khata", async (req, res) => {
    try {
      const { imageBase64, mimeType, rawText, language } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        rawText?: string;
        language?: string;
      };

      if (!imageBase64 && !rawText) {
        return res.status(400).json({ error: "Please provide a khata image or text note to extract." });
      }

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (imageBase64 && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: imageBase64.replace(/^data:[^;]+;base64,/, ""),
          },
        });
      }

      parts.push({
        text: `You are the Document Intelligence Agent for Khata-Sahayak, an Indian micro-enterprise credit assistant.
Extract all financial entries from the provided ${imageBase64 ? "handwritten khata book / bill / receipt image" : "informal business note"}.
${rawText ? `Note text: "${rawText}"` : ""}
Preferred explanation language: ${language || "en"} (en=English, kn=Kannada, hi=Hindi).

Rules:
- Identify dates (format YYYY-MM-DD, infer current year 2026 if only DD/MM is written).
- Identify amounts in INR (numeric only).
- Identify customer or vendor name if visible, else "Walk-in / General".
- Categorise each entry strictly as "income", "expense", or "pending" (money owed by a customer / credit sale / udhaar).
- Assign an extraction confidence score between 55 and 99.
- Set flagUnclear=true if handwriting, date, or amount is ambiguous and needs entrepreneur confirmation.
- Keep descriptions crisp and human-readable.`,
      });

      const response = await generateWithRetry({
        contents: { parts },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              entries: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    date: { type: Type.STRING },
                    description: { type: Type.STRING },
                    customerName: { type: Type.STRING },
                    amount: { type: Type.NUMBER },
                    category: { type: Type.STRING },
                    confidence: { type: Type.NUMBER },
                    flagUnclear: { type: Type.BOOLEAN },
                    clarificationQuestion: { type: Type.STRING },
                  },
                  required: ["date", "description", "customerName", "amount", "category", "confidence", "flagUnclear"],
                },
              },
            },
            required: ["summary", "entries"],
          },
        },
      });

      const parsed = parseModelJson<Record<string, unknown>>(response.text);
      return res.json(parsed);
    } catch (err: unknown) {
      console.error("extract-khata error:", err);
      return sendAgentError(res, err, "Failed to extract khata records.");
    }
  });

  // 2. Voice Business Assistant Agent: Multilingual voice/text understanding + structured action proposal
  app.post("/api/agents/voice-assistant", async (req, res) => {
    try {
      const { transcript, language, businessProfile, recentTotals } = req.body as {
        transcript: string;
        language: "en" | "kn" | "hi";
        businessProfile: Record<string, unknown>;
        recentTotals: Record<string, unknown>;
      };

      if (!transcript?.trim()) {
        return res.status(400).json({ error: "Voice transcript or message is required." });
      }

      const langLabel = language === "kn" ? "Kannada (ಕನ್ನಡ)" : language === "hi" ? "Hindi (हिन्दी)" : "English";

      const response = await generateWithRetry({
        contents: `Entrepreneur message: "${transcript}"

Context:
Business Profile: ${JSON.stringify(businessProfile)}
Financial Totals: ${JSON.stringify(recentTotals)}

Instructions:
1. Respond warmly, clearly, and concisely in ${langLabel}. Keep it conversational and easy to read aloud (2-4 sentences).
2. If the user is reporting a sale, expense, or pending customer credit (udhaar) — e.g. "Ramesh owes me ₹4,000 from last month" or "Bought thread for ₹1,200" — set actionType="add_ledger" and populate proposedEntry so the user can confirm before saving.
3. If the user says a customer paid back money — set actionType="mark_paid" and populate customerName/amount.
4. Otherwise set actionType="none" and answer their question directly using their business context. Never claim a loan is approved or guaranteed.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              followUpQuestion: { type: Type.STRING },
              actionType: { type: Type.STRING },
              proposedEntry: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  description: { type: Type.STRING },
                  customerName: { type: Type.STRING },
                  amount: { type: Type.NUMBER },
                  category: { type: Type.STRING },
                },
              },
            },
            required: ["reply", "actionType"],
          },
        },
      });

      const parsed = parseModelJson<Record<string, unknown>>(response.text);
      return res.json(parsed);
    } catch (err: unknown) {
      console.error("voice-assistant error:", err);
      return sendAgentError(res, err, "Voice assistant could not process the request.");
    }
  });

  // 3. Payment Recovery Agent: Polite multilingual payment reminder generator
  app.post("/api/agents/payment-reminder", async (req, res) => {
    try {
      const { customerName, amount, daysOverdue, businessName, language } = req.body as {
        customerName: string;
        amount: number;
        daysOverdue: number;
        businessName: string;
        language: "en" | "kn" | "hi";
      };

      const langLabel = language === "kn" ? "Kannada (ಕನ್ನಡ)" : language === "hi" ? "Hindi (हिन्दी)" : "English";

      const response = await generateWithRetry({
        contents: `Write a short, polite, respectful WhatsApp payment reminder message in ${langLabel} from "${businessName}" to customer "${customerName}" regarding a pending payment of ₹${amount.toLocaleString("en-IN")} that has been pending for ${daysOverdue} days. Keep the tone warm, community-friendly, and non-threatening, suitable for Indian small businesses. Return only the message text.`,
      });

      return res.json({ message: (response.text ?? "").trim() });
    } catch (err: unknown) {
      console.error("payment-reminder error:", err);
      return sendAgentError(res, err, "Failed to generate reminder message.");
    }
  });

  // 4. Scheme Matching Agent: Personalized eligibility explanation
  app.post("/api/agents/explain-schemes", async (req, res) => {
    try {
      const { businessProfile, financials, schemes, language } = req.body;
      const langLabel = language === "kn" ? "Kannada" : language === "hi" ? "Hindi" : "English";

      const response = await generateWithRetry({
        contents: `You are the Government Scheme Matching Agent for Khata-Sahayak.
Respond in ${langLabel}.
Business Profile: ${JSON.stringify(businessProfile)}
Financial Summary: ${JSON.stringify(financials)}
Curated Verified Schemes: ${JSON.stringify(schemes)}

For each scheme ID, provide:
- matchLevel: "Strong Fit" | "Moderate Fit" | "Needs Document Preparation"
- whyQualifies: 1-2 clear sentences tied to their actual profile & revenue
- unmetRequirements: list of missing criteria or documents before applying
- recommendedNextStep: 1 concrete action.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              advisorSummary: { type: Type.STRING },
              evaluations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    schemeId: { type: Type.STRING },
                    matchLevel: { type: Type.STRING },
                    whyQualifies: { type: Type.STRING },
                    unmetRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
                    recommendedNextStep: { type: Type.STRING },
                  },
                  required: ["schemeId", "matchLevel", "whyQualifies", "unmetRequirements", "recommendedNextStep"],
                },
              },
            },
            required: ["advisorSummary", "evaluations"],
          },
        },
      });

      const parsed = parseModelJson<Record<string, unknown>>(response.text);
      return res.json(parsed);
    } catch (err: unknown) {
      console.error("explain-schemes error:", err);
      return sendAgentError(res, err, "Scheme analysis failed.");
    }
  });

  // 5. Loan Rejection Recovery Agent: Plain-language diagnosis & corrective plan
  app.post("/api/agents/rejection-recovery", async (req, res) => {
    try {
      const { letterText, imageBase64, mimeType, language, currentDocs } = req.body as {
        letterText?: string;
        imageBase64?: string;
        mimeType?: string;
        language?: string;
        currentDocs?: unknown[];
      };

      if (!letterText && !imageBase64) {
        return res.status(400).json({ error: "Provide rejection/clarification letter text or upload an image." });
      }

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (imageBase64 && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: imageBase64.replace(/^data:[^;]+;base64,/, ""),
          },
        });
      }

      const langLabel = language === "kn" ? "Kannada" : language === "hi" ? "Hindi" : "English";
      parts.push({
        text: `You are the Loan Rejection Recovery Agent for Khata-Sahayak.
Analyze this bank/NBFC rejection or clarification notice and respond in ${langLabel}.
${letterText ? `Letter text:\n${letterText}` : ""}
Currently available documents: ${JSON.stringify(currentDocs || [])}

Explain in simple, encouraging language:
1. primaryReason: Exact reason the lender delayed or rejected the file.
2. plainExplanation: Simple explanation without banking jargon.
3. weakOrMissingEvidence: Specific documents or financial proofs lacking.
4. correctiveSteps: Step-by-step action checklist to prepare a stronger v2 application pack.`,
      });

      const response = await generateWithRetry({
        contents: { parts },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              primaryReason: { type: Type.STRING },
              plainExplanation: { type: Type.STRING },
              weakOrMissingEvidence: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctiveSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["primaryReason", "plainExplanation", "weakOrMissingEvidence", "correctiveSteps"],
          },
        },
      });

      const parsed = parseModelJson<Record<string, unknown>>(response.text);
      return res.json(parsed);
    } catch (err: unknown) {
      console.error("rejection-recovery error:", err);
      return sendAgentError(res, err, "Could not analyze rejection letter.");
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Khata-Sahayak server listening on http://localhost:${PORT}`);
  });
}

startServer();
