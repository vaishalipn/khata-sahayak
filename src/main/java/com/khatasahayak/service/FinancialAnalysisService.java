package com.khatasahayak.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.khatasahayak.dto.FinancialSummaryDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.FinancialReport;
import com.khatasahayak.entity.LedgerEntry;
import com.khatasahayak.model.LedgerCategory;
import com.khatasahayak.repository.FinancialReportRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

@Service
public class FinancialAnalysisService {

    private final FinancialReportRepository financialReportRepository;
    private final ObjectMapper objectMapper;

    public FinancialAnalysisService(
            FinancialReportRepository financialReportRepository,
            ObjectMapper objectMapper
    ) {
        this.financialReportRepository = financialReportRepository;
        this.objectMapper = objectMapper;
    }

    public FinancialSummaryDto computeSummary(List<LedgerEntry> ledger) {
        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpense = BigDecimal.ZERO;
        BigDecimal totalPending = BigDecimal.ZERO;

        BigDecimal age0to15 = BigDecimal.ZERO;
        BigDecimal age16to30 = BigDecimal.ZERO;
        BigDecimal age30Plus = BigDecimal.ZERO;

        Map<YearMonth, BigDecimal[]> monthMap = new TreeMap<>();
        List<FinancialSummaryDto.OverdueItem> overdueList = new ArrayList<>();
        LocalDate today = LocalDate.now();
        int incomeEntryCount = 0;

        for (LedgerEntry entry : ledger) {
            BigDecimal effectiveAmount = entry.getNetAmount() != null ? entry.getNetAmount() : entry.getAmount();
            YearMonth ym = YearMonth.from(entry.getEntryDate());
            monthMap.putIfAbsent(ym, new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
            BigDecimal[] pair = monthMap.get(ym);

            if (entry.getCategory() == LedgerCategory.INCOME) {
                totalIncome = totalIncome.add(effectiveAmount);
                pair[0] = pair[0].add(effectiveAmount);
                incomeEntryCount++;
            } else if (entry.getCategory() == LedgerCategory.EXPENSE) {
                totalExpense = totalExpense.add(effectiveAmount);
                pair[1] = pair[1].add(effectiveAmount);
            } else if (entry.getCategory() == LedgerCategory.PENDING && !Boolean.TRUE.equals(entry.getPaid())) {
                totalPending = totalPending.add(effectiveAmount);
                LocalDate refDate = entry.getDueDate() != null ? entry.getDueDate() : entry.getEntryDate();
                long days = Math.max(0, ChronoUnit.DAYS.between(refDate, today));
                if (days <= 15) {
                    age0to15 = age0to15.add(effectiveAmount);
                } else if (days <= 30) {
                    age16to30 = age16to30.add(effectiveAmount);
                } else {
                    age30Plus = age30Plus.add(effectiveAmount);
                }
                if (days >= 7) {
                    overdueList.add(new FinancialSummaryDto.OverdueItem(
                            entry.getId(),
                            entry.getCustomerName(),
                            entry.getDescription(),
                            effectiveAmount,
                            days
                    ));
                }
            }
        }

        overdueList.sort((a, b) -> Long.compare(b.getDaysOverdue(), a.getDaysOverdue()));

        BigDecimal netCashFlow = totalIncome.subtract(totalExpense);
        int expenseRatio = totalIncome.compareTo(BigDecimal.ZERO) > 0
                ? totalExpense.multiply(BigDecimal.valueOf(100))
                .divide(totalIncome, 0, RoundingMode.HALF_UP).intValue()
                : 0;

        long activeMonths = monthMap.values().stream()
                .filter(p -> p[0].compareTo(BigDecimal.ZERO) > 0).count();
        int regularity = (int) Math.min(100, Math.round(activeMonths * 22.0 + Math.min(34, incomeEntryCount * 7)));

        List<FinancialSummaryDto.MonthlyPoint> series = new ArrayList<>();
        for (Map.Entry<YearMonth, BigDecimal[]> e : monthMap.entrySet()) {
            String label = e.getKey().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH)
                    + " " + (e.getKey().getYear() % 100);
            series.add(new FinancialSummaryDto.MonthlyPoint(label, e.getValue()[0], e.getValue()[1]));
        }

        FinancialSummaryDto dto = new FinancialSummaryDto();
        dto.setTotalIncome(totalIncome);
        dto.setTotalExpense(totalExpense);
        dto.setTotalPending(totalPending);
        dto.setNetCashFlow(netCashFlow);
        dto.setExpenseToIncomeRatio(expenseRatio);
        dto.setIncomeRegularityScore(regularity);
        dto.setAgeing0to15(age0to15);
        dto.setAgeing16to30(age16to30);
        dto.setAgeing30Plus(age30Plus);
        dto.setMonthlySeries(series);
        dto.setOverdueEntries(overdueList);
        return dto;
    }

    @Transactional
    public FinancialReport saveFinancialReportSnapshot(BusinessProfile business, FinancialSummaryDto summary) {
        FinancialReport report = new FinancialReport();
        report.setUser(business.getUser());
        report.setBusiness(business);
        report.setTotalIncome(summary.getTotalIncome());
        report.setTotalExpense(summary.getTotalExpense());
        report.setNetProfit(summary.getNetCashFlow());
        report.setPendingPayments(summary.getTotalPending());
        report.setExpenseRatio(summary.getExpenseToIncomeRatio());
        try {
            report.setMonthlySummaryJson(objectMapper.writeValueAsString(summary.getMonthlySeries()));
        } catch (Exception e) {
            report.setMonthlySummaryJson("[]");
        }
        return financialReportRepository.save(report);
    }

    public List<FinancialReport> getRecentReports(Long businessId) {
        return financialReportRepository.findTop10ByBusinessIdOrderByGeneratedAtDesc(businessId);
    }
}
