package com.khatasahayak.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.khatasahayak.dto.LedgerEntryDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.LedgerEntry;
import com.khatasahayak.entity.OcrExtraction;
import com.khatasahayak.entity.UploadedDocument;
import com.khatasahayak.entity.User;
import com.khatasahayak.model.OcrStatus;
import com.khatasahayak.model.ProvenanceType;
import com.khatasahayak.repository.OcrExtractionRepository;
import com.khatasahayak.service.AgentLogService;
import com.khatasahayak.service.DocumentGapService;
import com.khatasahayak.service.GeminiService;
import com.khatasahayak.service.LedgerService;
import com.khatasahayak.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/khata")
public class KhataController {

    private final UserService userService;
    private final LedgerService ledgerService;
    private final GeminiService geminiService;
    private final DocumentGapService documentGapService;
    private final OcrExtractionRepository ocrExtractionRepository;
    private final AgentLogService agentLogService;
    private final ObjectMapper objectMapper;

    public KhataController(
            UserService userService,
            LedgerService ledgerService,
            GeminiService geminiService,
            DocumentGapService documentGapService,
            OcrExtractionRepository ocrExtractionRepository,
            AgentLogService agentLogService,
            ObjectMapper objectMapper
    ) {
        this.userService = userService;
        this.ledgerService = ledgerService;
        this.geminiService = geminiService;
        this.documentGapService = documentGapService;
        this.ocrExtractionRepository = ocrExtractionRepository;
        this.agentLogService = agentLogService;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/extract")
    public ResponseEntity<Map<String, Object>> extractKhata(
            Authentication auth,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "rawText", required = false) String rawText
    ) throws Exception {
        if ((image == null || image.isEmpty()) && (rawText == null || rawText.isBlank())) {
            throw new IllegalArgumentException("Upload a handwritten bill/khata image or enter informal notes.");
        }
        User user = userService.getUserByEmail(auth.getName());
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());

        UploadedDocument storedImage = null;
        byte[] bytes = null;
        String mime = null;
        if (image != null && !image.isEmpty()) {
            bytes = image.getBytes();
            mime = image.getContentType();
            storedImage = documentGapService.storeOcrBillImage(business, image);
        }

        OcrExtraction ocrRecord = new OcrExtraction();
        ocrRecord.setUser(user);
        ocrRecord.setBusiness(business);
        ocrRecord.setUploadedDocument(storedImage);
        ocrRecord.setRawText(rawText);

        try {
            Map<String, Object> result = geminiService.extractKhataEntries(bytes, mime, rawText, user.getPreferredLanguage());
            ocrRecord.setStatus(OcrStatus.PENDING_REVIEW);
            ocrRecord.setExtractedJson(objectMapper.writeValueAsString(result));

            Object entriesObj = result.get("entries");
            if (entriesObj instanceof List<?> list && !list.isEmpty() && list.get(0) instanceof Map<?, ?> first) {
                ocrRecord.setBillNumber(asString(first.get("billNumber")));
                ocrRecord.setCustomerName(asString(first.get("customerName")));
                ocrRecord.setQuantity(asDecimal(first.get("quantity")));
                ocrRecord.setRate(asDecimal(first.get("rate")));
                ocrRecord.setTotalAmount(asDecimal(first.get("totalAmount") != null ? first.get("totalAmount") : first.get("amount")));
                ocrRecord.setDiscount(asDecimal(first.get("discount")));
                ocrRecord.setNetAmount(asDecimal(first.get("netAmount") != null ? first.get("netAmount") : first.get("amount")));
                ocrRecord.setPaymentStatus(asString(first.get("paymentStatus")));
            }
            OcrExtraction savedOcr = ocrExtractionRepository.save(ocrRecord);
            agentLogService.log(business, "Document Intelligence Agent", "OCR_EXTRACT",
                    "Extracted structured bill/khata data via Gemini Vision OCR.", false);

            Map<String, Object> response = new LinkedHashMap<>(result);
            response.put("ocrExtractionId", savedOcr.getId());
            if (storedImage != null) {
                response.put("imageDocumentId", storedImage.getId());
                response.put("imageUrl", "/api/files/documents/" + storedImage.getId());
            }
            return ResponseEntity.ok(response);
        } catch (Exception ex) {
            ocrRecord.setStatus(OcrStatus.FAILED);
            ocrRecord.setErrorMessage(ex.getMessage());
            ocrExtractionRepository.save(ocrRecord);
            agentLogService.log(business, "Document Intelligence Agent", "OCR_FAILED",
                    "Gemini OCR failed: " + ex.getMessage(), false);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of(
                    "error", ex.getMessage() != null ? ex.getMessage() : "Gemini OCR extraction failed.",
                    "ocrExtractionId", ocrRecord.getId()
            ));
        }
    }

    @PostMapping("/confirm")
    public ResponseEntity<Map<String, Object>> confirmExtractedEntries(
            Authentication auth,
            @RequestBody List<@Valid LedgerEntryDto> entries
    ) {
        if (entries == null || entries.isEmpty()) {
            throw new IllegalArgumentException("No extracted entries provided for confirmation.");
        }
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> saved = ledgerService.confirmExtractedBatch(business, entries);
        return ResponseEntity.ok(Map.of("savedCount", saved.size()));
    }

    @GetMapping("/entries/{id}")
    public ResponseEntity<Map<String, Object>> getEntryDetail(
            Authentication auth,
            @PathVariable Long id
    ) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        LedgerEntry e = ledgerService.getEntryById(business, id);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", e.getId());
        out.put("entryDate", e.getEntryDate().toString());
        out.put("billNumber", e.getBillNumber() != null ? e.getBillNumber() : "");
        out.put("description", e.getDescription());
        out.put("customerName", e.getCustomerName());
        out.put("quantity", e.getQuantity());
        out.put("rate", e.getRate());
        out.put("amount", e.getAmount());
        out.put("discount", e.getDiscount());
        out.put("netAmount", e.getNetAmount());
        out.put("category", e.getCategory().name());
        out.put("paymentStatus", e.getPaymentStatus().name());
        out.put("sourceType", e.getSourceType().name());
        out.put("provenance", e.getProvenance().getDisplayLabel());
        out.put("confidence", e.getConfidence());
        out.put("sourceDoc", e.getSourceDoc() != null ? e.getSourceDoc() : "");
        out.put("paid", e.getPaid());
        return ResponseEntity.ok(out);
    }

    @PostMapping("/entries")
    public ResponseEntity<Map<String, Object>> addEntry(
            Authentication auth,
            @Valid @RequestBody LedgerEntryDto dto
    ) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        LedgerEntry saved = ledgerService.addEntry(business, dto, ProvenanceType.USER_REPORTED);
        return ResponseEntity.ok(Map.of("id", saved.getId(), "status", "created"));
    }

    @PutMapping("/entries/{id}")
    public ResponseEntity<Map<String, Object>> updateEntry(
            Authentication auth,
            @PathVariable Long id,
            @RequestBody LedgerEntryDto dto
    ) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        LedgerEntry updated = ledgerService.updateEntry(business, id, dto);
        return ResponseEntity.ok(Map.of("id", updated.getId(), "status", "updated"));
    }

    @DeleteMapping("/entries/{id}")
    public ResponseEntity<Map<String, Object>> deleteEntry(
            Authentication auth,
            @PathVariable Long id
    ) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        ledgerService.deleteEntry(business, id);
        return ResponseEntity.ok(Map.of("status", "deleted"));
    }

    private String asString(Object val) {
        return val != null ? String.valueOf(val) : null;
    }

    private BigDecimal asDecimal(Object val) {
        if (val == null) return null;
        try {
            return new BigDecimal(String.valueOf(val).replaceAll("[^0-9.-]", ""));
        } catch (Exception e) {
            return null;
        }
    }
}
