package com.khatasahayak.entity;

import com.khatasahayak.model.ApplicationStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "loan_applications")
public class LoanApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "business_id", nullable = false)
    private BusinessProfile business;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "target_scheme_id")
    private GovernmentScheme targetScheme;

    @Column(name = "requested_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal requestedAmount = BigDecimal.valueOf(150000);

    @Column(name = "readiness_score", nullable = false)
    private Integer readinessScore = 0;

    @Column(name = "readiness_tier", nullable = false, length = 60)
    private String readinessTier = "Moderate Preparation";

    @Column(name = "current_stage", nullable = false)
    private Integer currentStage = 1;

    @Column(name = "stage_checklist_json", nullable = false, columnDefinition = "TEXT")
    private String stageChecklistJson = "[]";

    @Column(name = "file_approved", nullable = false)
    private Boolean fileApproved = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ApplicationStatus status = ApplicationStatus.PREPARATION;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() { this.updatedAt = LocalDateTime.now(); }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public BusinessProfile getBusiness() { return business; }
    public void setBusiness(BusinessProfile business) { this.business = business; }

    public GovernmentScheme getTargetScheme() { return targetScheme; }
    public void setTargetScheme(GovernmentScheme targetScheme) { this.targetScheme = targetScheme; }

    public BigDecimal getRequestedAmount() { return requestedAmount; }
    public void setRequestedAmount(BigDecimal requestedAmount) { this.requestedAmount = requestedAmount; }

    public Integer getReadinessScore() { return readinessScore; }
    public void setReadinessScore(Integer readinessScore) { this.readinessScore = readinessScore; }

    public String getReadinessTier() { return readinessTier; }
    public void setReadinessTier(String readinessTier) { this.readinessTier = readinessTier; }

    public Integer getCurrentStage() { return currentStage; }
    public void setCurrentStage(Integer currentStage) { this.currentStage = currentStage; }

    public String getStageChecklistJson() { return stageChecklistJson; }
    public void setStageChecklistJson(String stageChecklistJson) { this.stageChecklistJson = stageChecklistJson; }

    public Boolean getFileApproved() { return fileApproved; }
    public void setFileApproved(Boolean fileApproved) { this.fileApproved = fileApproved; }

    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
