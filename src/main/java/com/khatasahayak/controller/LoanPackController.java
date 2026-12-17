package com.khatasahayak.controller;

import com.khatasahayak.dto.FinancialSummaryDto;
import com.khatasahayak.dto.ReadinessBreakdownDto;
import com.khatasahayak.entity.*;
import com.khatasahayak.service.*;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/loan-pack")
public class LoanPackController {

    private final UserService userService;
    private final LedgerService ledgerService;
    private final FinancialAnalysisService financialAnalysisService;
    private final DocumentGapService documentGapService;
    private final ReadinessService readinessService;
    private final SchemeService schemeService;
    private final LoanApplicationService loanApplicationService;
    private final PdfReportService pdfReportService;
    private final AgentLogService agentLogService;

    public LoanPackController(
            UserService userService,
            LedgerService ledgerService,
            FinancialAnalysisService financialAnalysisService,
            DocumentGapService documentGapService,
            ReadinessService readinessService,
            SchemeService schemeService,
            LoanApplicationService loanApplicationService,
            PdfReportService pdfReportService,
            AgentLogService agentLogService
    ) {
        this.userService = userService;
        this.ledgerService = ledgerService;
        this.financialAnalysisService = financialAnalysisService;
        this.documentGapService = documentGapService;
        this.readinessService = readinessService;
        this.schemeService = schemeService;
        this.loanApplicationService = loanApplicationService;
        this.pdfReportService = pdfReportService;
        this.agentLogService = agentLogService;
    }

    @PostMapping("/approve")
    public ResponseEntity<Map<String, Object>> approveFile(
            Authentication auth,
            @RequestBody Map<String, Boolean> payload
    ) {
        boolean approved = Boolean.TRUE.equals(payload.get("approved"));
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> ledger = ledgerService.getEntriesForBusiness(business.getId());
        List<UploadedDocument> docs = documentGapService.getDocumentsForBusiness(business.getId());
        ReadinessBreakdownDto readiness = readinessService.computeReadiness(business, ledger, docs);

        LoanApplication app = loanApplicationService.setFileApproved(business, approved, readiness);
        return ResponseEntity.ok(Map.of("fileApproved", app.getFileApproved(), "status", app.getStatus().name()));
    }

    @GetMapping("/pdf")
    public ResponseEntity<byte[]> downloadPdf(Authentication auth) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> ledger = ledgerService.getEntriesForBusiness(business.getId());
        List<UploadedDocument> docs = documentGapService.getDocumentsForBusiness(business.getId());
        FinancialSummaryDto summary = financialAnalysisService.computeSummary(ledger);
        ReadinessBreakdownDto readiness = readinessService.computeReadiness(business, ledger, docs);
        List<SchemeEvaluation> evaluations = schemeService.getEvaluationsForBusiness(business.getId());

        byte[] pdfBytes = pdfReportService.generateLoanPackPdf(
                business, summary, readiness, docs, evaluations, ledger);

        agentLogService.log(business, "Application Management Agent", "PDF_EXPORT",
                "Generated and downloaded Bank-Ready Loan Preparation PDF dossier.", false);

        String safeFileName = business.getBusinessName().toLowerCase().replaceAll("[^a-z0-9]+", "_")
                + "_loan_pack.pdf";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment().filename(safeFileName).build());
        return ResponseEntity.ok().headers(headers).body(pdfBytes);
    }
}
