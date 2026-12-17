package com.khatasahayak.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.khatasahayak.dto.FinancialSummaryDto;
import com.khatasahayak.dto.RejectionDiagnosisDto;
import com.khatasahayak.dto.VoiceChatResponseDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.GovernmentScheme;
import com.khatasahayak.entity.UploadedDocument;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.model:gemini-2.5-flash}")
    private String model;

    @Value("${gemini.api.fallback-model:gemini-3.5-flash-lite}")
    private String fallbackModel;

    @Value("${gemini.api.base-url:https://generativelanguage.googleapis.com/v1beta/models}")
    private String baseUrl;

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public GeminiService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    /**
     * Module 2: Handwritten Khata / Bill OCR Extraction using Gemini Multimodal API.
     * Extracts full invoice/bill structure: billNumber, entryDate, customerName, description,
     * quantity, rate, amount, totalAmount, discount, netAmount, paymentStatus, category, confidence.
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> extractKhataEntries(byte[] imageBytes, String mimeType, String rawText, String language)
            throws Exception {
        ensureApiKey();

        List<Map<String, Object>> parts = new ArrayList<>();
        if (imageBytes != null && imageBytes.length > 0) {
            parts.add(Map.of(
                    "inlineData", Map.of(
                            "mimeType", mimeType != null ? mimeType : "image/jpeg",
                            "data", Base64.getEncoder().encodeToString(imageBytes)
                    )
            ));
        }

        String prompt = """
                You are the Document Intelligence Agent for Khata-Sahayak, an Indian micro-enterprise credit assistant.
                Perform accurate OCR extraction on the provided %s.
                %s
                Preferred explanation language: %s (en=English, kn=Kannada, hi=Hindi).

                Return strict JSON with this exact structure:
                {
                  "summary": "Brief 1-sentence summary of extracted items and bill header",
                  "entries": [
                    {
                      "billNumber": "Bill/Receipt number if shown or empty string",
                      "entryDate": "YYYY-MM-DD",
                      "customerName": "Customer or vendor name, or Walk-in Customer",
                      "description": "Concise item or service description",
                      "quantity": 1,
                      "rate": 1500,
                      "amount": 1500,
                      "totalAmount": 1500,
                      "discount": 0,
                      "netAmount": 1500,
                      "paymentStatus": "PAID | UNPAID | PARTIAL",
                      "category": "INCOME | EXPENSE | PENDING",
                      "confidence": 92,
                      "flagUnclear": false,
                      "clarificationQuestion": "Optional question if handwriting is ambiguous"
                    }
                  ]
                }
                Rules:
                - Extract every legible line item or transaction from the image/text. Never invent fake transactions.
                - Dates must be YYYY-MM-DD (assume year 2026 if only DD/MM is written).
                - quantity, rate, amount, totalAmount, discount, netAmount must be numeric INR values.
                - If discount is not present, set discount=0 and netAmount=totalAmount.
                - category must be strictly INCOME, EXPENSE, or PENDING (udhaar / credit due / unpaid).
                - paymentStatus must be strictly PAID, UNPAID, or PARTIAL.
                - Confidence score between 50 and 99.
                """.formatted(
                imageBytes != null ? "handwritten khata book / bill / receipt image" : "informal business note",
                (rawText != null && !rawText.isBlank()) ? "Additional note text: \"" + rawText + "\"" : "",
                language != null ? language : "en"
        );

        parts.add(Map.of("text", prompt));
        String jsonStr = callGemini(parts, true);
        return objectMapper.readValue(jsonStr, Map.class);
    }

    /**
     * Module 3: Multilingual Voice Business Assistant (EN / KN / HI).
     */
    public VoiceChatResponseDto chatWithAssistant(
            String transcript,
            String language,
            BusinessProfile profile,
            FinancialSummaryDto summary
    ) throws Exception {
        ensureApiKey();

        String langName = "kn".equals(language) ? "Kannada" : "hi".equals(language) ? "Hindi" : "English";

        String prompt = """
                You are Khata-Sahayak, a warm, helpful voice-first AI credit assistant for Indian small businesses.
                Respond in %s. Keep your reply concise (2-4 sentences) so it can be read aloud clearly.
                Never claim a loan is approved or guaranteed.

                Business Profile:
                Owner: %s, Business: %s (%s), Location: %s, Requested Loan: INR %s
                Current Financial Totals:
                Total Income: INR %s, Total Expense: INR %s, Pending Customer Dues: INR %s, Net Cash Flow: INR %s

                Entrepreneur Message: "%s"

                Return strict JSON:
                {
                  "reply": "Conversational response in %s",
                  "followUpQuestion": "Optional clarifying question or empty string",
                  "actionType": "add_ledger | mark_paid | none",
                  "proposedEntry": {
                    "entryDate": "2026-12-11",
                    "description": "Transaction description",
                    "customerName": "Customer name",
                    "amount": 4000,
                    "category": "INCOME | EXPENSE | PENDING"
                  }
                }
                If the user reports a sale, expense, or udhaar (e.g. "Ramesh owes me 4000"), set actionType="add_ledger" and populate proposedEntry.
                If the user says a customer paid back dues, set actionType="mark_paid" and put the customerName in proposedEntry.
                Otherwise set actionType="none" and proposedEntry=null.
                """.formatted(
                langName,
                profile.getOwnerName(), profile.getBusinessName(), profile.getBusinessType(),
                profile.getLocation(), profile.getRequestedAmount(),
                summary.getTotalIncome(), summary.getTotalExpense(),
                summary.getTotalPending(), summary.getNetCashFlow(),
                transcript, langName
        );

        String jsonStr = callGemini(List.of(Map.of("text", prompt)), true);
        return objectMapper.readValue(jsonStr, VoiceChatResponseDto.class);
    }

    /**
     * Module 3 & 4: Polite Multilingual WhatsApp Payment Reminder Generator.
     */
    public String generatePaymentReminder(
            String customerName,
            BigDecimal amount,
            long daysOverdue,
            String businessName,
            String language
    ) throws Exception {
        ensureApiKey();

        String langName = "kn".equals(language) ? "Kannada (ಕನ್ನಡ)"
                : "hi".equals(language) ? "Hindi (हिन्दी)" : "English";

        String prompt = String.format(
                "Write a short, polite, respectful WhatsApp payment reminder message in %s from \"%s\" to customer \"%s\" " +
                        "regarding a pending payment of ₹%s that has been overdue for %d days. " +
                        "Keep the tone warm, community-friendly, and non-threatening. Return only the message text.",
                langName, businessName, customerName, amount.toPlainString(), daysOverdue
        );

        return callGemini(List.of(Map.of("text", prompt)), false).trim();
    }

    /**
     * Module 6: Personalized Government Scheme Eligibility Explanations.
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> evaluateSchemesWithAi(
            BusinessProfile profile,
            FinancialSummaryDto summary,
            List<GovernmentScheme> schemes,
            String language
    ) throws Exception {
        ensureApiKey();

        String langName = "kn".equals(language) ? "Kannada" : "hi".equals(language) ? "Hindi" : "English";
        StringBuilder schemeListText = new StringBuilder();
        for (GovernmentScheme s : schemes) {
            schemeListText.append(String.format("- schemeCode=%s, name=%s, limit=%s, rules=%s, docs=%s%n",
                    s.getSchemeCode(), s.getName(), s.getMaxLimitLabel(), s.getEligibilityRules(), s.getRequiredDocs()));
        }

        String prompt = """
                You are the Government Scheme Matching Agent for Khata-Sahayak. Respond in %s.
                Business: %s (%s), Years Operating: %d, Ownership: %s, Requested Amount: INR %s, Purpose: %s
                Financials: Recorded Income INR %s, Net Cash Flow INR %s, Expense Ratio %d%%

                Verified Schemes:
                %s

                Return strict JSON:
                {
                  "advisorSummary": "2-sentence personalized recommendation",
                  "evaluations": [
                    {
                      "schemeCode": "PMMY_MUDRA",
                      "matchLevel": "Strong Fit | Moderate Fit | Needs Document Preparation",
                      "whyQualifies": "1-2 sentences referencing actual profile and cash flow",
                      "unmetRequirements": "Comma-separated unmet items or None",
                      "recommendedNextStep": "1 concrete next step"
                    }
                  ]
                }
                """.formatted(
                langName,
                profile.getBusinessName(), profile.getBusinessType(), profile.getYearsOperating(),
                profile.getGenderCategory(), profile.getRequestedAmount(), profile.getLoanPurpose(),
                summary.getTotalIncome(), summary.getNetCashFlow(), summary.getExpenseToIncomeRatio(),
                schemeListText
        );

        String jsonStr = callGemini(List.of(Map.of("text", prompt)), true);
        return objectMapper.readValue(jsonStr, Map.class);
    }

    /**
     * Module 7: Loan Rejection / Clarification Letter Diagnosis.
     */
    public RejectionDiagnosisDto analyzeRejectionLetter(
            String letterText,
            byte[] imageBytes,
            String mimeType,
            List<UploadedDocument> currentDocs,
            String language
    ) throws Exception {
        ensureApiKey();

        List<Map<String, Object>> parts = new ArrayList<>();
        if (imageBytes != null && imageBytes.length > 0) {
            parts.add(Map.of(
                    "inlineData", Map.of(
                            "mimeType", mimeType != null ? mimeType : "image/jpeg",
                            "data", Base64.getEncoder().encodeToString(imageBytes)
                    )
            ));
        }

        StringBuilder docSummary = new StringBuilder();
        for (UploadedDocument d : currentDocs) {
            docSummary.append(d.getName()).append(" (").append(d.getStatus()).append("); ");
        }

        String langName = "kn".equals(language) ? "Kannada" : "hi".equals(language) ? "Hindi" : "English";
        String prompt = """
                You are the Loan Rejection Recovery Agent for Khata-Sahayak. Respond in %s.
                Analyze this lender rejection or clarification notice and explain clearly without jargon.
                %s
                Current entrepreneur document status: %s

                Return strict JSON:
                {
                  "primaryReason": "Short title of main issue",
                  "plainExplanation": "Encouraging plain-language explanation",
                  "weakOrMissingEvidence": ["Missing item 1", "Missing item 2"],
                  "correctiveSteps": ["Action step 1", "Action step 2", "Action step 3"]
                }
                """.formatted(
                langName,
                (letterText != null && !letterText.isBlank()) ? "Letter text:\n" + letterText : "",
                docSummary
        );

        parts.add(Map.of("text", prompt));
        String jsonStr = callGemini(parts, true);
        return objectMapper.readValue(jsonStr, RejectionDiagnosisDto.class);
    }

    private String callGemini(List<Map<String, Object>> parts, boolean expectJson) throws Exception {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("contents", List.of(Map.of("parts", parts)));
        if (expectJson) {
            body.put("generationConfig", Map.of("responseMimeType", "application/json"));
        }
        String payload = objectMapper.writeValueAsString(body);

        List<String> modelsToTry = (fallbackModel != null && !fallbackModel.isBlank() && !fallbackModel.equals(model))
                ? List.of(model, fallbackModel)
                : List.of(model);

        Exception lastError = null;
        for (int mIdx = 0; mIdx < modelsToTry.size(); mIdx++) {
            String targetModel = modelsToTry.get(mIdx);
            int maxAttempts = (mIdx == 0) ? 3 : 2;

            for (int attempt = 1; attempt <= maxAttempts; attempt++) {
                String endpoint = String.format("%s/%s:generateContent?key=%s", baseUrl, targetModel, apiKey);
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(endpoint))
                        .timeout(Duration.ofSeconds(45))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(payload))
                        .build();

                HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
                int status = response.statusCode();

                if (status >= 200 && status < 300) {
                    JsonNode root = objectMapper.readTree(response.body());
                    JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
                    if (textNode.isMissingNode() || textNode.asText().isBlank()) {
                        throw new IllegalStateException("Gemini API returned an empty response.");
                    }
                    String raw = textNode.asText().trim();
                    if (expectJson && raw.startsWith("```")) {
                        raw = raw.replaceAll("^```json\\s*", "").replaceAll("^```\\s*", "").replaceAll("\\s*```$", "");
                    }
                    return raw;
                }

                lastError = new IllegalStateException("Gemini API returned HTTP " + status + ": " + response.body());
                boolean isTransient = (status == 503 || status == 429);
                if (!isTransient) {
                    throw lastError;
                }
                if (attempt < maxAttempts) {
                    Thread.sleep(700L * (1L << (attempt - 1)));
                }
            }
        }

        throw lastError != null ? lastError : new IllegalStateException("Gemini API is temporarily unavailable (503).");
    }

    private void ensureApiKey() {
        if (!isConfigured()) {
            throw new IllegalStateException(
                    "GEMINI_API_KEY environment variable is not set. Configure GEMINI_API_KEY before calling AI features."
            );
        }
    }
}
