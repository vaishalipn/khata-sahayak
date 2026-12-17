package com.khatasahayak.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "scheme_evaluations", uniqueConstraints = {
    @UniqueConstraint(name = "uk_business_scheme", columnNames = {"business_id", "scheme_id"})
})
public class SchemeEvaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "business_id", nullable = false)
    private BusinessProfile business;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "scheme_id", nullable = false)
    private GovernmentScheme scheme;

    @Column(name = "match_level", nullable = false, length = 60)
    private String matchLevel;

    @Column(name = "why_qualifies", nullable = false, columnDefinition = "TEXT")
    private String whyQualifies;

    @Column(name = "unmet_requirements", columnDefinition = "TEXT")
    private String unmetRequirements;

    @Column(name = "recommended_next_step", nullable = false, columnDefinition = "TEXT")
    private String recommendedNextStep;

    @Column(name = "evaluated_at", nullable = false)
    private LocalDateTime evaluatedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public BusinessProfile getBusiness() { return business; }
    public void setBusiness(BusinessProfile business) { this.business = business; }

    public GovernmentScheme getScheme() { return scheme; }
    public void setScheme(GovernmentScheme scheme) { this.scheme = scheme; }

    public String getMatchLevel() { return matchLevel; }
    public void setMatchLevel(String matchLevel) { this.matchLevel = matchLevel; }

    public String getWhyQualifies() { return whyQualifies; }
    public void setWhyQualifies(String whyQualifies) { this.whyQualifies = whyQualifies; }

    public String getUnmetRequirements() { return unmetRequirements; }
    public void setUnmetRequirements(String unmetRequirements) { this.unmetRequirements = unmetRequirements; }

    public String getRecommendedNextStep() { return recommendedNextStep; }
    public void setRecommendedNextStep(String recommendedNextStep) { this.recommendedNextStep = recommendedNextStep; }

    public LocalDateTime getEvaluatedAt() { return evaluatedAt; }
    public void setEvaluatedAt(LocalDateTime evaluatedAt) { this.evaluatedAt = evaluatedAt; }
}
