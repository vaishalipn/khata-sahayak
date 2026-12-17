package com.khatasahayak.controller;

import com.khatasahayak.dto.FinancialSummaryDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.FinancialReport;
import com.khatasahayak.entity.LedgerEntry;
import com.khatasahayak.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/finance")
public class FinancialController {

    private final UserService userService;
    private final LedgerService ledgerService;
    private final FinancialAnalysisService financialAnalysisService;
    private final GeminiService geminiService;
    private final AgentLogService agentLogService;

    public FinancialController(
            UserService userService,
            LedgerService ledgerService,
            FinancialAnalysisService financialAnalysisService,
            GeminiService geminiService,
            AgentLogService agentLogService
    ) {
        this.userService = userService;
        this.ledgerService = ledgerService;
        this.financialAnalysisService = financialAnalysisService;
        this.geminiService = geminiService;
        this.agentLogService = agentLogService;
    }

    @GetMapping("/summary")
    public ResponseEntity<FinancialSummaryDto> getSummary(Authentication auth) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> entries = ledgerService.getEntriesForBusiness(business.getId());
        return ResponseEntity.ok(financialAnalysisService.computeSummary(entries));
    }

    @GetMapping("/entries")
    public ResponseEntity<List<Map<String, Object>>> searchEntries(
            Authentication auth,
            @RequestParam(value = "category", defaultValue = "ALL") String category,
            @RequestParam(value = "paymentStatus", defaultValue = "ALL") String paymentStatus,
            @RequestParam(value = "keyword", defaultValue = "") String keyword,
            @RequestParam(value = "sort", defaultValue = "DESC") String sort
    ) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> rows = ledgerService.searchAndFilterEntries(
                business.getId(), category, paymentStatus, keyword, sort);
        List<Map<String, Object>> out = rows.stream().map(e -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", e.getId());
            m.put("entryDate", e.getEntryDate().toString());
            m.put("billNumber", e.getBillNumber() != null ? e.getBillNumber() : "");
            m.put("description", e.getDescription());
            m.put("customerName", e.getCustomerName());
            m.put("category", e.getCategory().name());
            m.put("paymentStatus", e.getPaymentStatus().name());
            m.put("sourceType", e.getSourceType().name());
            m.put("netAmount", e.getNetAmount());
            m.put("provenance", e.getProvenance().getDisplayLabel());
            m.put("confidence", e.getConfidence());
            return m;
        }).toList();
        return ResponseEntity.ok(out);
    }

    @PostMapping("/report/save")
    public ResponseEntity<Map<String, Object>> saveReportSnapshot(Authentication auth) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> entries = ledgerService.getEntriesForBusiness(business.getId());
        FinancialSummaryDto summary = financialAnalysisService.computeSummary(entries);
        FinancialReport saved = financialAnalysisService.saveFinancialReportSnapshot(business, summary);

        agentLogService.log(business, "Financial Analysis Agent", "REPORT_SNAPSHOT",
                "Saved financial analysis snapshot to MySQL (Net Profit: ₹" + saved.getNetProfit() + ").", false);

        return ResponseEntity.ok(Map.of(
                "id", saved.getId(),
                "totalIncome", saved.getTotalIncome(),
                "totalExpense", saved.getTotalExpense(),
                "netProfit", saved.getNetProfit(),
                "pendingPayments", saved.getPendingPayments(),
                "generatedAt", saved.getGeneratedAt().toString()
        ));
    }

    @PostMapping("/reminder")
    public ResponseEntity<Map<String, String>> draftReminder(
            Authentication auth,
            @RequestBody Map<String, Object> payload
    ) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        String customerName = String.valueOf(payload.getOrDefault("customerName", "Customer"));
        BigDecimal amount = new BigDecimal(String.valueOf(payload.getOrDefault("amount", "0")));
        long daysOverdue = Long.parseLong(String.valueOf(payload.getOrDefault("daysOverdue", "7")));
        String language = String.valueOf(payload.getOrDefault("language", "en"));

        String message;
        try {
            message = geminiService.generatePaymentReminder(
                    customerName, amount, daysOverdue, business.getBusinessName(), language);
        } catch (Exception ex) {
            message = String.format(
                    "Namaste %s, gentle reminder from %s regarding your pending balance of ₹%s (%d days). Kindly settle at your convenience. Thank you!",
                    customerName, business.getBusinessName(), amount.toPlainString(), daysOverdue
            );
        }

        agentLogService.log(business, "Payment Recovery Agent", "PAYMENT_REMINDER",
                "Prepared polite " + language.toUpperCase() + " WhatsApp reminder for " + customerName + ".", true);
        return ResponseEntity.ok(Map.of("message", message));
    }

    @PostMapping("/mark-paid/{id}")
    public ResponseEntity<Map<String, Object>> markPaid(
            Authentication auth,
            @PathVariable Long id
    ) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        LedgerEntry entry = ledgerService.markAsPaid(business, id);
        return ResponseEntity.ok(Map.of("id", entry.getId(), "status", "paid"));
    }
}
