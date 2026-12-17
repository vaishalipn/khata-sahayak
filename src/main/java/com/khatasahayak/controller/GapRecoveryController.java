package com.khatasahayak.controller;

import com.khatasahayak.dto.ReadinessBreakdownDto;
import com.khatasahayak.dto.RejectionDiagnosisDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.GapCloserReport;
import com.khatasahayak.entity.LedgerEntry;
import com.khatasahayak.entity.UploadedDocument;
import com.khatasahayak.entity.User;
import com.khatasahayak.service.*;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api")
public class GapRecoveryController {

    private final UserService userService;
    private final DocumentGapService documentGapService;
    private final LedgerService ledgerService;
    private final ReadinessService readinessService;
    private final LoanApplicationService loanApplicationService;

    public GapRecoveryController(
            UserService userService,
            DocumentGapService documentGapService,
            LedgerService ledgerService,
            ReadinessService readinessService,
            LoanApplicationService loanApplicationService
    ) {
        this.userService = userService;
        this.documentGapService = documentGapService;
        this.ledgerService = ledgerService;
        this.readinessService = readinessService;
        this.loanApplicationService = loanApplicationService;
    }

    @PostMapping("/documents/{id}/upload")
    public ResponseEntity<Map<String, Object>> uploadDocument(
            Authentication auth,
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file
    ) throws Exception {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        UploadedDocument saved = documentGapService.uploadDocument(business, id, file);
        return ResponseEntity.ok(Map.of(
                "id", saved.getId(),
                "fileName", saved.getFileName(),
                "status", saved.getStatus().name()
        ));
    }

    @GetMapping("/files/documents/{id}")
    public ResponseEntity<Resource> serveOwnedDocument(
            Authentication auth,
            @PathVariable Long id
    ) throws Exception {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        UploadedDocument doc = documentGapService.getOwnedDocument(business, id);
        Resource resource = documentGapService.loadDocumentResource(doc);

        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
        if (doc.getContentType() != null && !doc.getContentType().isBlank()) {
            try {
                mediaType = MediaType.parseMediaType(doc.getContentType());
            } catch (Exception ignored) {}
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + doc.getFileName() + "\"")
                .body(resource);
    }

    @PostMapping("/gap-closer/audit")
    public ResponseEntity<Map<String, Object>> runGapAudit(Authentication auth) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<UploadedDocument> docs = documentGapService.getDocumentsForBusiness(business.getId());
        int duplicates = ledgerService.countDuplicateEntries(business.getId());
        long unconfirmed = ledgerService.countUnconfirmedEntries(business.getId());

        GapCloserReport saved = documentGapService.recordGapAudit(business, docs, duplicates, unconfirmed);
        return ResponseEntity.ok(Map.of(
                "id", saved.getId(),
                "missingDocsCount", saved.getMissingDocsCount(),
                "duplicateTxCount", saved.getDuplicateTxCount(),
                "unconfirmedTxCount", saved.getUnconfirmedTxCount(),
                "createdAt", saved.getCreatedAt().toString()
        ));
    }

    @PostMapping("/recovery/analyze")
    public ResponseEntity<RejectionDiagnosisDto> analyzeRejection(
            Authentication auth,
            @RequestParam(value = "letterText", required = false) String letterText,
            @RequestParam(value = "image", required = false) MultipartFile image
    ) throws Exception {
        if ((letterText == null || letterText.isBlank()) && (image == null || image.isEmpty())) {
            throw new IllegalArgumentException("Provide a rejection letter text or upload an image.");
        }
        User user = userService.getUserByEmail(auth.getName());
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> ledger = ledgerService.getEntriesForBusiness(business.getId());
        List<UploadedDocument> docs = documentGapService.getDocumentsForBusiness(business.getId());
        ReadinessBreakdownDto readiness = readinessService.computeReadiness(business, ledger, docs);

        byte[] bytes = (image != null && !image.isEmpty()) ? image.getBytes() : null;
        String mime = (image != null && !image.isEmpty()) ? image.getContentType() : null;

        RejectionDiagnosisDto diagnosis = loanApplicationService.analyzeAndSaveRejection(
                business, letterText, bytes, mime, docs, user.getPreferredLanguage(), readiness);
        return ResponseEntity.ok(diagnosis);
    }

    @PostMapping("/journey/toggle/{step}")
    public ResponseEntity<Map<String, Object>> toggleJourneyStage(
            Authentication auth,
            @PathVariable int step
    ) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> ledger = ledgerService.getEntriesForBusiness(business.getId());
        List<UploadedDocument> docs = documentGapService.getDocumentsForBusiness(business.getId());
        ReadinessBreakdownDto readiness = readinessService.computeReadiness(business, ledger, docs);

        Set<Integer> completed = loanApplicationService.toggleStage(business, step, readiness);
        return ResponseEntity.ok(Map.of("completedStages", completed));
    }
}
