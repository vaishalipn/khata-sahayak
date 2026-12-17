package com.khatasahayak.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "business_profiles")
public class BusinessProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "owner_name", nullable = false, length = 120)
    private String ownerName;

    @Column(name = "business_name", nullable = false, length = 180)
    private String businessName;

    @Column(name = "business_type", nullable = false, length = 180)
    private String businessType;

    @Column(name = "years_operating", nullable = false)
    private Integer yearsOperating = 1;

    @Column(nullable = false, length = 150)
    private String location;

    @Column(name = "gender_category", nullable = false, length = 60)
    private String genderCategory = "Woman Entrepreneur";

    @Column(name = "social_category", nullable = false, length = 60)
    private String socialCategory = "General";

    @Column(name = "monthly_avg_income", nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlyAvgIncome = BigDecimal.ZERO;

    @Column(name = "monthly_avg_expense", nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlyAvgExpense = BigDecimal.ZERO;

    @Column(name = "existing_loans_monthly_emi", nullable = false, precision = 12, scale = 2)
    private BigDecimal existingLoansMonthlyEmi = BigDecimal.ZERO;

    @Column(name = "loan_purpose", nullable = false, length = 255)
    private String loanPurpose;

    @Column(name = "requested_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal requestedAmount = BigDecimal.valueOf(100000);

    @Column(length = 30)
    private String phone;

    @Column(name = "consent_given", nullable = false)
    private Boolean consentGiven = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

    public String getBusinessName() { return businessName; }
    public void setBusinessName(String businessName) { this.businessName = businessName; }

    public String getBusinessType() { return businessType; }
    public void setBusinessType(String businessType) { this.businessType = businessType; }

    public Integer getYearsOperating() { return yearsOperating; }
    public void setYearsOperating(Integer yearsOperating) { this.yearsOperating = yearsOperating; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getGenderCategory() { return genderCategory; }
    public void setGenderCategory(String genderCategory) { this.genderCategory = genderCategory; }

    public String getSocialCategory() { return socialCategory; }
    public void setSocialCategory(String socialCategory) { this.socialCategory = socialCategory; }

    public BigDecimal getMonthlyAvgIncome() { return monthlyAvgIncome; }
    public void setMonthlyAvgIncome(BigDecimal monthlyAvgIncome) { this.monthlyAvgIncome = monthlyAvgIncome; }

    public BigDecimal getMonthlyAvgExpense() { return monthlyAvgExpense; }
    public void setMonthlyAvgExpense(BigDecimal monthlyAvgExpense) { this.monthlyAvgExpense = monthlyAvgExpense; }

    public BigDecimal getExistingLoansMonthlyEmi() { return existingLoansMonthlyEmi; }
    public void setExistingLoansMonthlyEmi(BigDecimal existingLoansMonthlyEmi) { this.existingLoansMonthlyEmi = existingLoansMonthlyEmi; }

    public String getLoanPurpose() { return loanPurpose; }
    public void setLoanPurpose(String loanPurpose) { this.loanPurpose = loanPurpose; }

    public BigDecimal getRequestedAmount() { return requestedAmount; }
    public void setRequestedAmount(BigDecimal requestedAmount) { this.requestedAmount = requestedAmount; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Boolean getConsentGiven() { return consentGiven; }
    public void setConsentGiven(Boolean consentGiven) { this.consentGiven = consentGiven; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
