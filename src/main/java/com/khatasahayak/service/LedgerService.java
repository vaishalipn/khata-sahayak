package com.khatasahayak.service;

import com.khatasahayak.dto.LedgerEntryDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.LedgerEntry;
import com.khatasahayak.entity.OcrExtraction;
import com.khatasahayak.model.LedgerCategory;
import com.khatasahayak.model.OcrStatus;
import com.khatasahayak.model.PaymentStatus;
import com.khatasahayak.model.ProvenanceType;
import com.khatasahayak.model.TransactionSource;
import com.khatasahayak.repository.LedgerEntryRepository;
import com.khatasahayak.repository.OcrExtractionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class LedgerService {

    private final LedgerEntryRepository ledgerEntryRepository;
    private final OcrExtractionRepository ocrExtractionRepository;
    private final AgentLogService agentLogService;

    public LedgerService(
            LedgerEntryRepository ledgerEntryRepository,
            OcrExtractionRepository ocrExtractionRepository,
            AgentLogService agentLogService
    ) {
        this.ledgerEntryRepository = ledgerEntryRepository;
        this.ocrExtractionRepository = ocrExtractionRepository;
        this.agentLogService = agentLogService;
    }

    public List<LedgerEntry> getEntriesForBusiness(Long businessId) {
        return ledgerEntryRepository.findByBusinessIdOrderByEntryDateDescIdDesc(businessId);
    }

    public List<LedgerEntry> searchAndFilterEntries(
            Long businessId,
            String categoryParam,
            String paymentStatusParam,
            String keyword,
            String sortDir
    ) {
        LedgerCategory cat = null;
        if (categoryParam != null && !categoryParam.isBlank() && !"ALL".equalsIgnoreCase(categoryParam)) {
            cat = parseCategory(categoryParam);
        }
        String kw = (keyword != null && !keyword.isBlank()) ? keyword.trim() : null;
        List<LedgerEntry> rows = ledgerEntryRepository.searchEntries(businessId, cat, kw);

        if (paymentStatusParam != null && !paymentStatusParam.isBlank() && !"ALL".equalsIgnoreCase(paymentStatusParam)) {
            PaymentStatus target = parsePaymentStatus(paymentStatusParam);
            rows = rows.stream().filter(r -> r.getPaymentStatus() == target).toList();
        }
        if ("ASC".equalsIgnoreCase(sortDir)) {
            List<LedgerEntry> asc = new ArrayList<>(rows);
            Collections.reverse(asc);
            return asc;
        }
        return rows;
    }

    public LedgerEntry getEntryById(BusinessProfile business, Long entryId) {
        return ledgerEntryRepository.findByIdAndBusinessId(entryId, business.getId())
                .orElseThrow(() -> new IllegalArgumentException("Ledger entry not found."));
    }

    @Transactional
    public LedgerEntry addEntry(BusinessProfile business, LedgerEntryDto dto, ProvenanceType provenance) {
        LedgerEntry entry = new LedgerEntry();
        entry.setUser(business.getUser());
        entry.setBusiness(business);
        entry.setEntryDate(parseDateOrToday(dto.getEntryDate()));
        entry.setBillNumber(dto.getBillNumber() != null && !dto.getBillNumber().isBlank() ? dto.getBillNumber().trim() : null);
        entry.setDescription(dto.getDescription().trim());
        entry.setCustomerName(dto.getCustomerName().trim());

        BigDecimal qty = dto.getQuantity() != null && dto.getQuantity().compareTo(BigDecimal.ZERO) > 0
                ? dto.getQuantity() : BigDecimal.ONE;
        BigDecimal grossAmount = dto.getAmount() != null ? dto.getAmount() : BigDecimal.ZERO;
        BigDecimal rate = dto.getRate() != null ? dto.getRate() : grossAmount;
        BigDecimal discount = dto.getDiscount() != null ? dto.getDiscount() : BigDecimal.ZERO;
        BigDecimal netAmount = dto.getNetAmount() != null
                ? dto.getNetAmount()
                : grossAmount.subtract(discount).max(BigDecimal.ZERO);

        entry.setQuantity(qty);
        entry.setRate(rate);
        entry.setAmount(grossAmount);
        entry.setDiscount(discount);
        entry.setNetAmount(netAmount);

        LedgerCategory cat = parseCategory(dto.getCategory());
        entry.setCategory(cat);
        entry.setSourceType(parseSourceType(dto.getSourceType()));
        entry.setPaymentStatus(parsePaymentStatus(dto.getPaymentStatus()));
        entry.setConfidence(dto.getConfidence() != null ? dto.getConfidence() : 100);
        entry.setProvenance(provenance);
        entry.setSourceDoc(dto.getSourceDoc() != null ? dto.getSourceDoc() : "Manual Entry");
        entry.setNeedsConfirmation(Boolean.TRUE.equals(dto.getFlagUnclear()));
        entry.setPaid(Boolean.TRUE.equals(dto.getPaid()) || entry.getPaymentStatus() == PaymentStatus.PAID);

        if (cat == LedgerCategory.PENDING) {
            entry.setDueDate(dto.getDueDate() != null && !dto.getDueDate().isBlank()
                    ? parseDateOrToday(dto.getDueDate())
                    : entry.getEntryDate());
            if (dto.getPaymentStatus() == null || dto.getPaymentStatus().isBlank()) {
                entry.setPaid(false);
                entry.setPaymentStatus(PaymentStatus.UNPAID);
            }
        }

        LedgerEntry saved = ledgerEntryRepository.save(entry);
        agentLogService.log(business, "Document Intelligence Agent", "LEDGER_SAVE",
                String.format("Saved %s entry '%s' (₹%s) for %s.",
                        saved.getCategory(), saved.getDescription(), saved.getNetAmount(), saved.getCustomerName()),
                false);
        return saved;
    }

    @Transactional
    public List<LedgerEntry> confirmExtractedBatch(BusinessProfile business, List<LedgerEntryDto> entries) {
        List<LedgerEntry> saved = new ArrayList<>();
        Set<Long> confirmedOcrIds = new HashSet<>();
        for (LedgerEntryDto dto : entries) {
            dto.setFlagUnclear(false);
            if (dto.getSourceType() == null || dto.getSourceType().isBlank()) {
                dto.setSourceType("OCR");
            }
            if (dto.getSourceDoc() == null || dto.getSourceDoc().isBlank()) {
                dto.setSourceDoc("Smart Khata OCR");
            }
            saved.add(addEntry(business, dto, ProvenanceType.CONFIRMED_BY_ENTREPRENEUR));
            if (dto.getOcrExtractionId() != null) {
                confirmedOcrIds.add(dto.getOcrExtractionId());
            }
        }
        for (Long ocrId : confirmedOcrIds) {
            ocrExtractionRepository.findByIdAndBusinessId(ocrId, business.getId()).ifPresent(ocr -> {
                ocr.setStatus(OcrStatus.CONFIRMED);
                ocrExtractionRepository.save(ocr);
            });
        }
        agentLogService.log(business, "Document Intelligence Agent", "OCR_CONFIRM",
                "Entrepreneur confirmed and saved " + saved.size() + " extracted khata entries to MySQL.", false);
        return saved;
    }

    @Transactional
    public LedgerEntry updateEntry(BusinessProfile business, Long entryId, LedgerEntryDto dto) {
        LedgerEntry existing = getEntryById(business, entryId);

        if (dto.getEntryDate() != null && !dto.getEntryDate().isBlank()) {
            existing.setEntryDate(parseDateOrToday(dto.getEntryDate()));
        }
        if (dto.getBillNumber() != null) {
            existing.setBillNumber(dto.getBillNumber().isBlank() ? null : dto.getBillNumber().trim());
        }
        if (dto.getDescription() != null && !dto.getDescription().isBlank()) {
            existing.setDescription(dto.getDescription().trim());
        }
        if (dto.getCustomerName() != null && !dto.getCustomerName().isBlank()) {
            existing.setCustomerName(dto.getCustomerName().trim());
        }
        if (dto.getQuantity() != null) {
            existing.setQuantity(dto.getQuantity());
        }
        if (dto.getRate() != null) {
            existing.setRate(dto.getRate());
        }
        if (dto.getAmount() != null) {
            existing.setAmount(dto.getAmount());
            BigDecimal disc = dto.getDiscount() != null ? dto.getDiscount()
                    : (existing.getDiscount() != null ? existing.getDiscount() : BigDecimal.ZERO);
            existing.setDiscount(disc);
            existing.setNetAmount(dto.getNetAmount() != null
                    ? dto.getNetAmount()
                    : dto.getAmount().subtract(disc).max(BigDecimal.ZERO));
        }
        if (dto.getCategory() != null && !dto.getCategory().isBlank()) {
            existing.setCategory(parseCategory(dto.getCategory()));
        }
        if (dto.getPaymentStatus() != null && !dto.getPaymentStatus().isBlank()) {
            PaymentStatus ps = parsePaymentStatus(dto.getPaymentStatus());
            existing.setPaymentStatus(ps);
            existing.setPaid(ps == PaymentStatus.PAID);
        }
        existing.setProvenance(ProvenanceType.CONFIRMED_BY_ENTREPRENEUR);
        existing.setNeedsConfirmation(false);

        return ledgerEntryRepository.save(existing);
    }

    @Transactional
    public void deleteEntry(BusinessProfile business, Long entryId) {
        LedgerEntry existing = getEntryById(business, entryId);
        ledgerEntryRepository.delete(existing);
        agentLogService.log(business, "Document Intelligence Agent", "LEDGER_DELETE",
                "Deleted ledger entry: " + existing.getDescription(), false);
    }

    @Transactional
    public LedgerEntry markAsPaid(BusinessProfile business, Long entryId) {
        LedgerEntry existing = getEntryById(business, entryId);
        existing.setPaid(true);
        existing.setPaymentStatus(PaymentStatus.PAID);
        existing.setCategory(LedgerCategory.INCOME);
        existing.setProvenance(ProvenanceType.CONFIRMED_BY_ENTREPRENEUR);
        LedgerEntry saved = ledgerEntryRepository.save(existing);
        agentLogService.log(business, "Payment Recovery Agent", "PAYMENT_COLLECTED",
                "Marked payment from " + saved.getCustomerName() + " (₹" + saved.getNetAmount() + ") as received.", false);
        return saved;
    }

    @Transactional
    public boolean markCustomerPaidByName(BusinessProfile business, String customerName) {
        List<LedgerEntry> pending = ledgerEntryRepository.findByBusinessIdAndCategoryOrderByEntryDateDesc(
                business.getId(), LedgerCategory.PENDING);
        for (LedgerEntry entry : pending) {
            if (!Boolean.TRUE.equals(entry.getPaid())
                    && entry.getCustomerName().toLowerCase().contains(customerName.toLowerCase())) {
                markAsPaid(business, entry.getId());
                return true;
            }
        }
        return false;
    }

    public int countDuplicateEntries(Long businessId) {
        List<LedgerEntry> entries = getEntriesForBusiness(businessId);
        Set<String> seen = new HashSet<>();
        int duplicates = 0;
        for (LedgerEntry e : entries) {
            String sig = e.getEntryDate() + "|" + e.getNetAmount().stripTrailingZeros() + "|" + e.getCustomerName().trim().toLowerCase();
            if (!seen.add(sig)) {
                duplicates++;
            }
        }
        return duplicates;
    }

    public long countUnconfirmedEntries(Long businessId) {
        return getEntriesForBusiness(businessId).stream()
                .filter(e -> Boolean.TRUE.equals(e.getNeedsConfirmation()))
                .count();
    }

    private LocalDate parseDateOrToday(String value) {
        try {
            return LocalDate.parse(value.trim());
        } catch (Exception e) {
            return LocalDate.now();
        }
    }

    private LedgerCategory parseCategory(String value) {
        if (value == null) return LedgerCategory.INCOME;
        return switch (value.trim().toUpperCase()) {
            case "EXPENSE" -> LedgerCategory.EXPENSE;
            case "PENDING" -> LedgerCategory.PENDING;
            default -> LedgerCategory.INCOME;
        };
    }

    private PaymentStatus parsePaymentStatus(String value) {
        if (value == null) return PaymentStatus.PAID;
        return switch (value.trim().toUpperCase()) {
            case "UNPAID" -> PaymentStatus.UNPAID;
            case "PARTIAL" -> PaymentStatus.PARTIAL;
            default -> PaymentStatus.PAID;
        };
    }

    private TransactionSource parseSourceType(String value) {
        if (value == null) return TransactionSource.MANUAL;
        return switch (value.trim().toUpperCase()) {
            case "OCR" -> TransactionSource.OCR;
            case "VOICE" -> TransactionSource.VOICE;
            default -> TransactionSource.MANUAL;
        };
    }
}
