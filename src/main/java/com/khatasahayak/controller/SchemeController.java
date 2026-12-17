package com.khatasahayak.controller;

import com.khatasahayak.dto.FinancialSummaryDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.LedgerEntry;
import com.khatasahayak.entity.UploadedDocument;
import com.khatasahayak.entity.User;
import com.khatasahayak.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/schemes")
public class SchemeController {

    private final UserService userService;
    private final LedgerService ledgerService;
    private final FinancialAnalysisService financialAnalysisService;
    private final DocumentGapService documentGapService;
    private final SchemeService schemeService;

    public SchemeController(
            UserService userService,
            LedgerService ledgerService,
            FinancialAnalysisService financialAnalysisService,
            DocumentGapService documentGapService,
            SchemeService schemeService
    ) {
        this.userService = userService;
        this.ledgerService = ledgerService;
        this.financialAnalysisService = financialAnalysisService;
        this.documentGapService = documentGapService;
        this.schemeService = schemeService;
    }

    @PostMapping("/evaluate")
    public ResponseEntity<Map<String, Object>> evaluateSchemes(Authentication auth) {
        User user = userService.getUserByEmail(auth.getName());
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> ledger = ledgerService.getEntriesForBusiness(business.getId());
        List<UploadedDocument> docs = documentGapService.getDocumentsForBusiness(business.getId());
        FinancialSummaryDto summary = financialAnalysisService.computeSummary(ledger);

        String advisorSummary = schemeService.runSchemeEvaluation(business, summary, docs, user.getPreferredLanguage());
        return ResponseEntity.ok(Map.of(
                "advisorSummary", advisorSummary,
                "status", "evaluated"
        ));
    }

    @PostMapping("/watch")
    public ResponseEntity<Map<String, String>> runChangeWatcher(Authentication auth) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        String msg = schemeService.runSchemeChangeWatcher(business);
        return ResponseEntity.ok(Map.of("message", msg));
    }
}
