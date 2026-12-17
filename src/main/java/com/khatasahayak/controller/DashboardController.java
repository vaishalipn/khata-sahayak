package com.khatasahayak.controller;

import com.khatasahayak.dto.FinancialSummaryDto;
import com.khatasahayak.dto.ReadinessBreakdownDto;
import com.khatasahayak.entity.*;
import com.khatasahayak.model.DocumentStatus;
import com.khatasahayak.repository.ChatbotHistoryRepository;
import com.khatasahayak.repository.OcrExtractionRepository;
import com.khatasahayak.service.*;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Set;

@Controller
public class DashboardController {

    private final UserService userService;
    private final LedgerService ledgerService;
    private final FinancialAnalysisService financialAnalysisService;
    private final ReadinessService readinessService;
    private final SchemeService schemeService;
    private final DocumentGapService documentGapService;
    private final LoanApplicationService loanApplicationService;
    private final AgentLogService agentLogService;
    private final GeminiService geminiService;
    private final OcrExtractionRepository ocrExtractionRepository;
    private final ChatbotHistoryRepository chatbotHistoryRepository;

    public DashboardController(
            UserService userService,
            LedgerService ledgerService,
            FinancialAnalysisService financialAnalysisService,
            ReadinessService readinessService,
            SchemeService schemeService,
            DocumentGapService documentGapService,
            LoanApplicationService loanApplicationService,
            AgentLogService agentLogService,
            GeminiService geminiService,
            OcrExtractionRepository ocrExtractionRepository,
            ChatbotHistoryRepository chatbotHistoryRepository
    ) {
        this.userService = userService;
        this.ledgerService = ledgerService;
        this.financialAnalysisService = financialAnalysisService;
        this.readinessService = readinessService;
        this.schemeService = schemeService;
        this.documentGapService = documentGapService;
        this.loanApplicationService = loanApplicationService;
        this.agentLogService = agentLogService;
        this.geminiService = geminiService;
        this.ocrExtractionRepository = ocrExtractionRepository;
        this.chatbotHistoryRepository = chatbotHistoryRepository;
    }

    @GetMapping("/dashboard")
    public String dashboard(
            Authentication auth,
            @RequestParam(value = "tab", defaultValue = "overview") String activeTab,
            @RequestParam(value = "category", defaultValue = "ALL") String category,
            @RequestParam(value = "paymentStatus", defaultValue = "ALL") String paymentStatus,
            @RequestParam(value = "keyword", defaultValue = "") String keyword,
            @RequestParam(value = "sort", defaultValue = "DESC") String sortDir,
            Model model
    ) {
        User user = userService.getUserByEmail(auth.getName());
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> allLedger = ledgerService.getEntriesForBusiness(business.getId());
        List<LedgerEntry> filteredLedger = ledgerService.searchAndFilterEntries(
                business.getId(), category, paymentStatus, keyword, sortDir);

        List<UploadedDocument> docs = documentGapService.getDocumentsForBusiness(business.getId());
        FinancialSummaryDto summary = financialAnalysisService.computeSummary(allLedger);
        ReadinessBreakdownDto readiness = readinessService.computeReadiness(business, allLedger, docs);
        LoanApplication loanApp = loanApplicationService.getOrCreateApplication(business, readiness);
        Set<Integer> completedStages = loanApplicationService.getCompletedStages(loanApp);

        long uploadedDocCount = docs.stream().filter(d -> d.getStatus() == DocumentStatus.UPLOADED).count();

        model.addAttribute("activeTab", activeTab);
        model.addAttribute("user", user);
        model.addAttribute("isAdmin", "ADMIN".equalsIgnoreCase(user.getRole()));
        model.addAttribute("lang", user.getPreferredLanguage());
        model.addAttribute("profile", business);
        model.addAttribute("ledger", allLedger);
        model.addAttribute("filteredLedger", filteredLedger);
        model.addAttribute("filterCategory", category);
        model.addAttribute("filterPaymentStatus", paymentStatus);
        model.addAttribute("filterKeyword", keyword);
        model.addAttribute("filterSort", sortDir);
        model.addAttribute("docs", docs);
        model.addAttribute("uploadedDocCount", uploadedDocCount);
        model.addAttribute("missingDocCount", docs.size() - uploadedDocCount);
        model.addAttribute("duplicateCount", ledgerService.countDuplicateEntries(business.getId()));
        model.addAttribute("unconfirmedCount", ledgerService.countUnconfirmedEntries(business.getId()));
        model.addAttribute("summary", summary);
        model.addAttribute("readiness", readiness);
        model.addAttribute("schemes", schemeService.getAllSchemes());
        model.addAttribute("evaluations", schemeService.getEvaluationsForBusiness(business.getId()));
        model.addAttribute("loanApp", loanApp);
        model.addAttribute("stageTitles", LoanApplicationService.STAGE_TITLES);
        model.addAttribute("completedStages", completedStages);
        model.addAttribute("agentLogs", agentLogService.getRecentLogs(business.getId()));
        model.addAttribute("ocrExtractions", ocrExtractionRepository.findTop15ByBusinessIdOrderByCreatedAtDesc(business.getId()));
        model.addAttribute("chatbotHistory", chatbotHistoryRepository.findTop50ByBusinessIdOrderByCreatedAtAsc(business.getId()));
        model.addAttribute("financialReports", financialAnalysisService.getRecentReports(business.getId()));
        model.addAttribute("assessments", readinessService.getAssessmentHistory(business.getId()));
        model.addAttribute("gapReports", documentGapService.getGapReports(business.getId()));
        model.addAttribute("userLoginHistory", userService.getUserLoginHistory(user.getId()));
        model.addAttribute("geminiConfigured", geminiService.isConfigured());

        return "dashboard";
    }
}
