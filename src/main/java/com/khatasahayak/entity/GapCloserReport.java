package com.khatasahayak.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "gap_closer_reports")
public class GapCloserReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "business_id", nullable = false)
    private BusinessProfile business;

    @Column(name = "report_type", nullable = false, length = 40)
    private String reportType = "GAP_AUDIT";

    @Column(name = "missing_docs_count", nullable = false)
    private Integer missingDocsCount = 0;

    @Column(name = "duplicate_tx_count", nullable = false)
    private Integer duplicateTxCount = 0;

    @Column(name = "unconfirmed_tx_count", nullable = false)
    private Integer unconfirmedTxCount = 0;

    @Column(name = "rejection_letter_text", columnDefinition = "TEXT")
    private String rejectionLetterText;

    @Column(name = "diagnosis_json", columnDefinition = "LONGTEXT")
    private String diagnosisJson;

    @Column(name = "checklist_json", columnDefinition = "TEXT")
    private String checklistJson;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public BusinessProfile getBusiness() { return business; }
    public void setBusiness(BusinessProfile business) { this.business = business; }

    public String getReportType() { return reportType; }
    public void setReportType(String reportType) { this.reportType = reportType; }

    public Integer getMissingDocsCount() { return missingDocsCount; }
    public void setMissingDocsCount(Integer missingDocsCount) { this.missingDocsCount = missingDocsCount; }

    public Integer getDuplicateTxCount() { return duplicateTxCount; }
    public void setDuplicateTxCount(Integer duplicateTxCount) { this.duplicateTxCount = duplicateTxCount; }

    public Integer getUnconfirmedTxCount() { return unconfirmedTxCount; }
    public void setUnconfirmedTxCount(Integer unconfirmedTxCount) { this.unconfirmedTxCount = unconfirmedTxCount; }

    public String getRejectionLetterText() { return rejectionLetterText; }
    public void setRejectionLetterText(String rejectionLetterText) { this.rejectionLetterText = rejectionLetterText; }

    public String getDiagnosisJson() { return diagnosisJson; }
    public void setDiagnosisJson(String diagnosisJson) { this.diagnosisJson = diagnosisJson; }

    public String getChecklistJson() { return checklistJson; }
    public void setChecklistJson(String checklistJson) { this.checklistJson = checklistJson; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
