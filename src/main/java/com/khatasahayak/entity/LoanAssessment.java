package com.khatasahayak.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "loan_assessments")
public class LoanAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "business_id", nullable = false)
    private BusinessProfile business;

    @Column(name = "readiness_score", nullable = false)
    private Integer readinessScore;

    @Column(name = "readiness_tier", nullable = false, length = 60)
    private String readinessTier;

    @Column(name = "income_score", nullable = false)
    private Integer incomeScore;

    @Column(name = "cashflow_score", nullable = false)
    private Integer cashflowScore;

    @Column(name = "record_score", nullable = false)
    private Integer recordScore;

    @Column(name = "document_score", nullable = false)
    private Integer documentScore;

    @Column(name = "stability_score", nullable = false)
    private Integer stabilityScore;

    @Column(name = "explanation_text", nullable = false, columnDefinition = "TEXT")
    private String explanationText;

    @Column(name = "missing_info_json", columnDefinition = "TEXT")
    private String missingInfoJson;

    @Column(name = "suggestions_json", columnDefinition = "TEXT")
    private String suggestionsJson;

    @Column(nullable = false, length = 255)
    private String disclaimer = "Informational readiness indicator only — not an official bank loan approval or credit bureau score.";

    @Column(name = "assessed_at", nullable = false, updatable = false)
    private LocalDateTime assessedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public BusinessProfile getBusiness() { return business; }
    public void setBusiness(BusinessProfile business) { this.business = business; }

    public Integer getReadinessScore() { return readinessScore; }
    public void setReadinessScore(Integer readinessScore) { this.readinessScore = readinessScore; }

    public String getReadinessTier() { return readinessTier; }
    public void setReadinessTier(String readinessTier) { this.readinessTier = readinessTier; }

    public Integer getIncomeScore() { return incomeScore; }
    public void setIncomeScore(Integer incomeScore) { this.incomeScore = incomeScore; }

    public Integer getCashflowScore() { return cashflowScore; }
    public void setCashflowScore(Integer cashflowScore) { this.cashflowScore = cashflowScore; }

    public Integer getRecordScore() { return recordScore; }
    public void setRecordScore(Integer recordScore) { this.recordScore = recordScore; }

    public Integer getDocumentScore() { return documentScore; }
    public void setDocumentScore(Integer documentScore) { this.documentScore = documentScore; }

    public Integer getStabilityScore() { return stabilityScore; }
    public void setStabilityScore(Integer stabilityScore) { this.stabilityScore = stabilityScore; }

    public String getExplanationText() { return explanationText; }
    public void setExplanationText(String explanationText) { this.explanationText = explanationText; }

    public String getMissingInfoJson() { return missingInfoJson; }
    public void setMissingInfoJson(String missingInfoJson) { this.missingInfoJson = missingInfoJson; }

    public String getSuggestionsJson() { return suggestionsJson; }
    public void setSuggestionsJson(String suggestionsJson) { this.suggestionsJson = suggestionsJson; }

    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }

    public LocalDateTime getAssessedAt() { return assessedAt; }
    public void setAssessedAt(LocalDateTime assessedAt) { this.assessedAt = assessedAt; }
}
