package com.khatasahayak.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class LedgerEntryDto {

    private Long id;
    private Long ocrExtractionId;
    private String billNumber;

    @NotBlank(message = "Entry date is required")
    private String entryDate;

    @NotBlank(message = "Description is required")
    @Size(max = 255)
    private String description;

    @NotBlank(message = "Customer or vendor name is required")
    @Size(max = 150)
    private String customerName;

    private BigDecimal quantity = BigDecimal.ONE;
    private BigDecimal rate;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
    private BigDecimal amount;

    private BigDecimal discount = BigDecimal.ZERO;
    private BigDecimal netAmount;

    @NotBlank(message = "Category is required")
    private String category;

    private String paymentStatus = "PAID";
    private String sourceType = "MANUAL";
    private Integer confidence = 100;
    private String provenance = "CONFIRMED_BY_ENTREPRENEUR";
    private String sourceDoc = "Manual Entry";
    private String dueDate;
    private Boolean paid = false;
    private Boolean flagUnclear = false;
    private String clarificationQuestion;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getOcrExtractionId() { return ocrExtractionId; }
    public void setOcrExtractionId(Long ocrExtractionId) { this.ocrExtractionId = ocrExtractionId; }

    public String getBillNumber() { return billNumber; }
    public void setBillNumber(String billNumber) { this.billNumber = billNumber; }

    public String getEntryDate() { return entryDate; }
    public void setEntryDate(String entryDate) { this.entryDate = entryDate; }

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

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    public String getSourceType() { return sourceType; }
    public void setSourceType(String sourceType) { this.sourceType = sourceType; }

    public Integer getConfidence() { return confidence; }
    public void setConfidence(Integer confidence) { this.confidence = confidence; }

    public String getProvenance() { return provenance; }
    public void setProvenance(String provenance) { this.provenance = provenance; }

    public String getSourceDoc() { return sourceDoc; }
    public void setSourceDoc(String sourceDoc) { this.sourceDoc = sourceDoc; }

    public String getDueDate() { return dueDate; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }

    public Boolean getPaid() { return paid; }
    public void setPaid(Boolean paid) { this.paid = paid; }

    public Boolean getFlagUnclear() { return flagUnclear; }
    public void setFlagUnclear(Boolean flagUnclear) { this.flagUnclear = flagUnclear; }

    public String getClarificationQuestion() { return clarificationQuestion; }
    public void setClarificationQuestion(String clarificationQuestion) { this.clarificationQuestion = clarificationQuestion; }
}
