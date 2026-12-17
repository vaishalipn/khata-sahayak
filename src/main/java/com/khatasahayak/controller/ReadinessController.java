package com.khatasahayak.controller;

import com.khatasahayak.dto.ReadinessBreakdownDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.LedgerEntry;
import com.khatasahayak.entity.LoanAssessment;
import com.khatasahayak.entity.UploadedDocument;
import com.khatasahayak.service.DocumentGapService;
import com.khatasahayak.service.LedgerService;
import com.khatasahayak.service.ReadinessService;
import com.khatasahayak.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/readiness")
public class ReadinessController {

    private final UserService userService;
    private final LedgerService ledgerService;
    private final DocumentGapService documentGapService;
    private final ReadinessService readinessService;

    public ReadinessController(
            UserService userService,
            LedgerService ledgerService,
            DocumentGapService documentGapService,
            ReadinessService readinessService
    ) {
        this.userService = userService;
        this.ledgerService = ledgerService;
        this.documentGapService = documentGapService;
        this.readinessService = readinessService;
    }

    @PostMapping("/assess")
    public ResponseEntity<Map<String, Object>> saveAssessmentSnapshot(Authentication auth) {
        BusinessProfile actual = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> ledger = ledgerService.getEntriesForBusiness(actual.getId());
        List<UploadedDocument> docs = documentGapService.getDocumentsForBusiness(actual.getId());
        LoanAssessment saved = readinessService.assessAndPersist(actual, ledger, docs);
        return ResponseEntity.ok(Map.of(
                "id", saved.getId(),
                "score", saved.getReadinessScore(),
                "tier", saved.getReadinessTier(),
                "assessedAt", saved.getAssessedAt().toString()
        ));
    }

    @PostMapping("/fairness-check")
    public ResponseEntity<Map<String, Object>> counterfactualFairnessCheck(
            Authentication auth,
            @RequestBody Map<String, String> payload
    ) {
        BusinessProfile actual = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> ledger = ledgerService.getEntriesForBusiness(actual.getId());
        List<UploadedDocument> docs = documentGapService.getDocumentsForBusiness(actual.getId());

        ReadinessBreakdownDto actualScore = readinessService.computeReadiness(actual, ledger, docs);

        BusinessProfile simulated = new BusinessProfile();
        simulated.setId(actual.getId());
        simulated.setOwnerName(actual.getOwnerName());
        simulated.setBusinessName(actual.getBusinessName());
        simulated.setBusinessType(actual.getBusinessType());
        simulated.setYearsOperating(actual.getYearsOperating());
        simulated.setMonthlyAvgIncome(actual.getMonthlyAvgIncome());
        simulated.setMonthlyAvgExpense(actual.getMonthlyAvgExpense());
        simulated.setExistingLoansMonthlyEmi(actual.getExistingLoansMonthlyEmi());
        simulated.setRequestedAmount(actual.getRequestedAmount());
        simulated.setGenderCategory(payload.getOrDefault("genderCategory", "Male Entrepreneur"));
        simulated.setLocation(payload.getOrDefault("location", "Bengaluru Urban"));

        ReadinessBreakdownDto simScore = readinessService.computeReadiness(simulated, ledger, docs);

        return ResponseEntity.ok(Map.of(
                "actualScore", actualScore.getScore(),
                "simulatedScore", simScore.getScore(),
                "biasDelta", Math.abs(actualScore.getScore() - simScore.getScore()),
                "tier", simScore.getTier()
        ));
    }
}
