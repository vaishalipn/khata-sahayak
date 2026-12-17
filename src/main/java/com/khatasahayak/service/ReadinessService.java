package com.khatasahayak.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.khatasahayak.dto.FinancialSummaryDto;
import com.khatasahayak.dto.ReadinessBreakdownDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.LedgerEntry;
import com.khatasahayak.entity.LoanAssessment;
import com.khatasahayak.entity.UploadedDocument;
import com.khatasahayak.model.DocumentStatus;
import com.khatasahayak.model.ProvenanceType;
import com.khatasahayak.repository.LoanAssessmentRepository;
import com.khatasahayak.util.CurrencyFormatter;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class ReadinessService {

    private final FinancialAnalysisService financialAnalysisService;
    private final LoanAssessmentRepository loanAssessmentRepository;
    private final CurrencyFormatter currencyFormatter;
    private final ObjectMapper objectMapper;
    private final AgentLogService agentLogService;

    public ReadinessService(
            FinancialAnalysisService financialAnalysisService,
            LoanAssessmentRepository loanAssessmentRepository,
            CurrencyFormatter currencyFormatter,
            ObjectMapper objectMapper,
            AgentLogService agentLogService
    ) {
        this.financialAnalysisService = financialAnalysisService;
        this.loanAssessmentRepository = loanAssessmentRepository;
        this.currencyFormatter = currencyFormatter;
        this.objectMapper = objectMapper;
        this.agentLogService = agentLogService;
    }

    /**
     * Fairness-verified loan readiness calculation.
     * Demographic attributes (gender, social category, location) are strictly excluded from scoring math.
     */
    public ReadinessBreakdownDto computeReadiness(
            BusinessProfile profile,
            List<LedgerEntry> ledger,
            List<UploadedDocument> docs
    ) {
        FinancialSummaryDto summary = financialAnalysisService.computeSummary(ledger);

        // 1. Income Regularity (max 25 pts)
        int regularityPts = (int) Math.round((summary.getIncomeRegularityScore() / 100.0) * 25);

        // 2. Net Cash Flow & Expense Discipline (max 25 pts)
        int cashflowPts = 0;
        if (summary.getNetCashFlow().compareTo(BigDecimal.ZERO) > 0) {
            int ratio = summary.getExpenseToIncomeRatio();
            cashflowPts = ratio <= 55 ? 25 : ratio <= 75 ? 18 : 12;
        } else if (summary.getTotalIncome().compareTo(BigDecimal.ZERO) > 0) {
            cashflowPts = 6;
        }

        // 3. Confirmed & Verified Ledger Coverage (max 20 pts)
        long confirmedCount = ledger.stream()
                .filter(e -> e.getProvenance() == ProvenanceType.CONFIRMED_BY_ENTREPRENEUR
                        || e.getProvenance() == ProvenanceType.INDEPENDENTLY_VERIFIED)
                .count();
        int recordPts = ledger.isEmpty() ? 0 : (int) Math.min(20,
                Math.round(((double) confirmedCount / ledger.size()) * 14.0 + Math.min(6.0, ledger.size() * 0.6)));

        // 4. Document Checklist Completeness (max 20 pts)
        long uploadedDocs = docs.stream()
                .filter(d -> "CHECKLIST".equalsIgnoreCase(d.getDocCategory()) && d.getStatus() == DocumentStatus.UPLOADED)
                .count();
        long totalChecklistDocs = docs.stream()
                .filter(d -> "CHECKLIST".equalsIgnoreCase(d.getDocCategory()))
                .count();
        int docPts = totalChecklistDocs == 0 ? 0 : (int) Math.round(((double) uploadedDocs / totalChecklistDocs) * 20);

        // 5. Receivables & Existing EMI Balance (max 10 pts)
        BigDecimal monthlySurplus = profile.getMonthlyAvgIncome().subtract(profile.getMonthlyAvgExpense()).max(BigDecimal.ZERO);
        double emiRatio = monthlySurplus.compareTo(BigDecimal.ZERO) > 0
                ? profile.getExistingLoansMonthlyEmi().doubleValue() / monthlySurplus.doubleValue()
                : (profile.getExistingLoansMonthlyEmi().compareTo(BigDecimal.ZERO) > 0 ? 1.0 : 0.0);
        double pendingRatio = summary.getTotalIncome().compareTo(BigDecimal.ZERO) > 0
                ? summary.getTotalPending().doubleValue() / summary.getTotalIncome().doubleValue()
                : 0.0;

        int stabilityPts = 10;
        if (emiRatio > 0.4) stabilityPts -= 4;
        if (pendingRatio > 0.3) stabilityPts -= 3;
        stabilityPts = Math.max(2, stabilityPts);

        int totalScore = Math.min(100, regularityPts + cashflowPts + recordPts + docPts + stabilityPts);
        String tier = totalScore >= 75 ? "Strong Preparation"
                : totalScore >= 50 ? "Moderate Preparation" : "Needs Supporting Proof";

        List<ReadinessBreakdownDto.FactorScore> factors = List.of(
                new ReadinessBreakdownDto.FactorScore(
                        "Income Regularity", regularityPts, 25,
                        summary.getMonthlySeries().size() + " active ledger months · " + summary.getIncomeRegularityScore() + "% regularity",
                        regularityPts >= 18 ? "good" : "warning"
                ),
                new ReadinessBreakdownDto.FactorScore(
                        "Net Cash Flow & Expense Discipline", cashflowPts, 25,
                        currencyFormatter.formatInr(summary.getNetCashFlow()) + " net cash flow (" + summary.getExpenseToIncomeRatio() + "% expense ratio)",
                        cashflowPts >= 18 ? "good" : "warning"
                ),
                new ReadinessBreakdownDto.FactorScore(
                        "Verified & Confirmed Ledger Proof", recordPts, 20,
                        confirmedCount + " of " + ledger.size() + " entries confirmed or verified",
                        recordPts >= 15 ? "good" : "warning"
                ),
                new ReadinessBreakdownDto.FactorScore(
                        "Document Checklist Completeness", docPts, 20,
                        uploadedDocs + " of " + totalChecklistDocs + " required lender documents uploaded",
                        docPts == 20 ? "good" : docPts >= 12 ? "warning" : "missing"
                ),
                new ReadinessBreakdownDto.FactorScore(
                        "Receivables & Existing EMI Balance", stabilityPts, 10,
                        currencyFormatter.formatInr(summary.getTotalPending()) + " pending · "
                                + currencyFormatter.formatInr(profile.getExistingLoansMonthlyEmi()) + " existing EMI",
                        stabilityPts >= 8 ? "good" : "warning"
                )
        );

        List<String> supportingFacts = new ArrayList<>();
        supportingFacts.add(profile.getYearsOperating() + " years operating history in " + profile.getBusinessType());
        supportingFacts.add("Positive recorded cash flow of " + currencyFormatter.formatInr(summary.getNetCashFlow()));
        if (profile.getExistingLoansMonthlyEmi().compareTo(BigDecimal.ZERO) == 0) {
            supportingFacts.add("Zero existing monthly EMI obligations reported");
        }

        List<String> missingItems = new ArrayList<>();
        docs.stream()
                .filter(d -> "CHECKLIST".equalsIgnoreCase(d.getDocCategory()) && d.getStatus() != DocumentStatus.UPLOADED)
                .forEach(d -> missingItems.add(d.getName()));
        long unconfirmed = ledger.stream().filter(e -> Boolean.TRUE.equals(e.getNeedsConfirmation())).count();
        if (unconfirmed > 0) {
            missingItems.add(unconfirmed + " extracted khata entries awaiting confirmation");
        }
        if (!summary.getOverdueEntries().isEmpty()) {
            missingItems.add(currencyFormatter.formatInr(summary.getTotalPending()) + " in pending customer receivables");
        }

        List<String> nextSteps = new ArrayList<>();
        docs.stream()
                .filter(d -> "CHECKLIST".equalsIgnoreCase(d.getDocCategory()) && d.getStatus() != DocumentStatus.UPLOADED)
                .findFirst()
                .ifPresent(d -> nextSteps.add("Upload " + d.getName() + " in Gap-Closer Agent"));
        if (!summary.getOverdueEntries().isEmpty()) {
            nextSteps.add("Send polite WhatsApp reminders to " + summary.getOverdueEntries().size() + " overdue customers");
        }
        nextSteps.add("Review and approve your Loan Preparation Pack before sharing with a lender");

        ReadinessBreakdownDto dto = new ReadinessBreakdownDto();
        dto.setScore(totalScore);
        dto.setTier(tier);
        dto.setFactors(factors);
        dto.setSupportingFacts(supportingFacts);
        dto.setMissingItems(missingItems);
        dto.setNextSteps(nextSteps);
        return dto;
    }

    @Transactional
    public LoanAssessment assessAndPersist(
            BusinessProfile profile,
            List<LedgerEntry> ledger,
            List<UploadedDocument> docs
    ) {
        ReadinessBreakdownDto dto = computeReadiness(profile, ledger, docs);
        List<ReadinessBreakdownDto.FactorScore> f = dto.getFactors();

        LoanAssessment entity = new LoanAssessment();
        entity.setUser(profile.getUser());
        entity.setBusiness(profile);
        entity.setReadinessScore(dto.getScore());
        entity.setReadinessTier(dto.getTier());
        entity.setIncomeScore(f.get(0).getPoints());
        entity.setCashflowScore(f.get(1).getPoints());
        entity.setRecordScore(f.get(2).getPoints());
        entity.setDocumentScore(f.get(3).getPoints());
        entity.setStabilityScore(f.get(4).getPoints());
        entity.setExplanationText(String.join("; ", dto.getSupportingFacts()));
        try {
            entity.setMissingInfoJson(objectMapper.writeValueAsString(dto.getMissingItems()));
            entity.setSuggestionsJson(objectMapper.writeValueAsString(dto.getNextSteps()));
        } catch (Exception e) {
            entity.setMissingInfoJson("[]");
            entity.setSuggestionsJson("[]");
        }

        LoanAssessment saved = loanAssessmentRepository.save(entity);
        agentLogService.log(profile, "Loan Readiness Agent", "READINESS_ASSESSMENT",
                "Recorded readiness assessment snapshot: " + saved.getReadinessScore() + "% (" + saved.getReadinessTier() + ").", false);
        return saved;
    }

    public List<LoanAssessment> getAssessmentHistory(Long businessId) {
        return loanAssessmentRepository.findTop10ByBusinessIdOrderByAssessedAtDesc(businessId);
    }
}
