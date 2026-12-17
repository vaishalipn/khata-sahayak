package com.khatasahayak.entity;

import com.khatasahayak.model.LedgerCategory;
import com.khatasahayak.model.PaymentStatus;
import com.khatasahayak.model.ProvenanceType;
import com.khatasahayak.model.TransactionSource;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "ledger_entries")
public class LedgerEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "business_id", nullable = false)
    private BusinessProfile business;

    @Column(name = "entry_date", nullable = false)
    private LocalDate entryDate;

    @Column(name = "bill_number", length = 80)
    private String billNumber;

    @Column(nullable = false, length = 255)
    private String description;

    @Column(name = "customer_name", nullable = false, length = 150)
    private String customerName;

    @Column(precision = 10, scale = 2)
    private BigDecimal quantity = BigDecimal.ONE;

    @Column(precision = 12, scale = 2)
    private BigDecimal rate;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(precision = 12, scale = 2)
    private BigDecimal discount = BigDecimal.ZERO;

    @Column(name = "net_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal netAmount;

    @Column(name = "income_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal incomeAmount = BigDecimal.ZERO;

    @Column(name = "expense_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal expenseAmount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private LedgerCategory category;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 20)
    private PaymentStatus paymentStatus = PaymentStatus.PAID;

    @Enumerated(EnumType.STRING)
    @Column(name = "source_type", nullable = false, length = 20)
    private TransactionSource sourceType = TransactionSource.MANUAL;

    @Column(nullable = false)
    private Integer confidence = 100;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private ProvenanceType provenance = ProvenanceType.CONFIRMED_BY_ENTREPRENEUR;

    @Column(name = "source_doc", length = 180)
    private String sourceDoc;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(nullable = false)
    private Boolean paid = false;

    @Column(name = "needs_confirmation", nullable = false)
    private Boolean needsConfirmation = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PrePersist
    @PreUpdate
    public void syncDerivedAmounts() {
        this.updatedAt = LocalDateTime.now();
        if (this.netAmount == null) {
            this.netAmount = this.amount != null ? this.amount : BigDecimal.ZERO;
        }
        if (this.category == LedgerCategory.INCOME) {
            this.incomeAmount = this.netAmount;
            this.expenseAmount = BigDecimal.ZERO;
            this.paymentStatus = PaymentStatus.PAID;
            this.paid = true;
        } else if (this.category == LedgerCategory.EXPENSE) {
            this.expenseAmount = this.netAmount;
            this.incomeAmount = BigDecimal.ZERO;
            this.paymentStatus = PaymentStatus.PAID;
            this.paid = true;
        } else {
            this.incomeAmount = BigDecimal.ZERO;
            this.expenseAmount = BigDecimal.ZERO;
            if (Boolean.TRUE.equals(this.paid)) {
                this.paymentStatus = PaymentStatus.PAID;
            } else {
                this.paymentStatus = PaymentStatus.UNPAID;
            }
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public BusinessProfile getBusiness() { return business; }
    public void setBusiness(BusinessProfile business) { this.business = business; }

    public LocalDate getEntryDate() { return entryDate; }
    public void setEntryDate(LocalDate entryDate) { this.entryDate = entryDate; }

    public String getBillNumber() { return billNumber; }
    public void setBillNumber(String billNumber) { this.billNumber = billNumber; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public BigDecimal getQuantity() { return quantity; }
    public void setQuantity(BigDecimal quantity) { this.quantity = quantity; }

    public BigDecimal getRate() { return rate; }
    public void setRate(BigDecimal rate) { this.rate = rate; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }

    public BigDecimal getNetAmount() { return netAmount; }
    public void setNetAmount(BigDecimal netAmount) { this.netAmount = netAmount; }

    public BigDecimal getIncomeAmount() { return incomeAmount; }
    public void setIncomeAmount(BigDecimal incomeAmount) { this.incomeAmount = incomeAmount; }

    public BigDecimal getExpenseAmount() { return expenseAmount; }
    public void setExpenseAmount(BigDecimal expenseAmount) { this.expenseAmount = expenseAmount; }

    public LedgerCategory getCategory() { return category; }
    public void setCategory(LedgerCategory category) { this.category = category; }

    public PaymentStatus getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(PaymentStatus paymentStatus) { this.paymentStatus = paymentStatus; }

    public TransactionSource getSourceType() { return sourceType; }
    public void setSourceType(TransactionSource sourceType) { this.sourceType = sourceType; }

    public Integer getConfidence() { return confidence; }
    public void setConfidence(Integer confidence) { this.confidence = confidence; }

    public ProvenanceType getProvenance() { return provenance; }
    public void setProvenance(ProvenanceType provenance) { this.provenance = provenance; }

    public String getSourceDoc() { return sourceDoc; }
    public void setSourceDoc(String sourceDoc) { this.sourceDoc = sourceDoc; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public Boolean getPaid() { return paid; }
    public void setPaid(Boolean paid) { this.paid = paid; }

    public Boolean getNeedsConfirmation() { return needsConfirmation; }
    public void setNeedsConfirmation(Boolean needsConfirmation) { this.needsConfirmation = needsConfirmation; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
