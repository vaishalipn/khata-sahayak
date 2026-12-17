package com.khatasahayak.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "government_schemes")
public class GovernmentScheme {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "scheme_code", nullable = false, unique = true, length = 50)
    private String schemeCode;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(name = "short_name", nullable = false, length = 80)
    private String shortName;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String purpose;

    @Column(name = "max_limit_label", nullable = false, length = 120)
    private String maxLimitLabel;

    @Column(name = "min_loan_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal minLoanAmount = BigDecimal.ZERO;

    @Column(name = "max_loan_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal maxLoanAmount;

    @Column(name = "eligibility_rules", nullable = false, columnDefinition = "TEXT")
    private String eligibilityRules;

    @Column(name = "required_docs", nullable = false, columnDefinition = "TEXT")
    private String requiredDocs;

    @Column(name = "official_source_name", nullable = false, length = 180)
    private String officialSourceName;

    @Column(name = "official_source_url", nullable = false, length = 255)
    private String officialSourceUrl;

    @Column(name = "last_verified_date", nullable = false)
    private LocalDate lastVerifiedDate;

    @Column(name = "watcher_status", nullable = false, length = 60)
    private String watcherStatus = "Verified Current";

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() { this.updatedAt = LocalDateTime.now(); }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSchemeCode() { return schemeCode; }
    public void setSchemeCode(String schemeCode) { this.schemeCode = schemeCode; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getShortName() { return shortName; }
    public void setShortName(String shortName) { this.shortName = shortName; }

    public String getPurpose() { return purpose; }
    public void setPurpose(String purpose) { this.purpose = purpose; }

    public String getMaxLimitLabel() { return maxLimitLabel; }
    public void setMaxLimitLabel(String maxLimitLabel) { this.maxLimitLabel = maxLimitLabel; }

    public BigDecimal getMinLoanAmount() { return minLoanAmount; }
    public void setMinLoanAmount(BigDecimal minLoanAmount) { this.minLoanAmount = minLoanAmount; }

    public BigDecimal getMaxLoanAmount() { return maxLoanAmount; }
    public void setMaxLoanAmount(BigDecimal maxLoanAmount) { this.maxLoanAmount = maxLoanAmount; }

    public String getEligibilityRules() { return eligibilityRules; }
    public void setEligibilityRules(String eligibilityRules) { this.eligibilityRules = eligibilityRules; }

    public String getRequiredDocs() { return requiredDocs; }
    public void setRequiredDocs(String requiredDocs) { this.requiredDocs = requiredDocs; }

    public String getOfficialSourceName() { return officialSourceName; }
    public void setOfficialSourceName(String officialSourceName) { this.officialSourceName = officialSourceName; }

    public String getOfficialSourceUrl() { return officialSourceUrl; }
    public void setOfficialSourceUrl(String officialSourceUrl) { this.officialSourceUrl = officialSourceUrl; }

    public LocalDate getLastVerifiedDate() { return lastVerifiedDate; }
    public void setLastVerifiedDate(LocalDate lastVerifiedDate) { this.lastVerifiedDate = lastVerifiedDate; }

    public String getWatcherStatus() { return watcherStatus; }
    public void setWatcherStatus(String watcherStatus) { this.watcherStatus = watcherStatus; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
