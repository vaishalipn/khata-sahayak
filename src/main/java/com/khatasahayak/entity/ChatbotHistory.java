package com.khatasahayak.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "chatbot_history")
public class ChatbotHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "business_id", nullable = false)
    private BusinessProfile business;

    @Column(nullable = false, length = 10)
    private String language = "en";

    @Column(name = "user_message", nullable = false, columnDefinition = "TEXT")
    private String userMessage;

    @Column(name = "assistant_reply", nullable = false, columnDefinition = "TEXT")
    private String assistantReply;

    @Column(name = "proposed_action_json", columnDefinition = "TEXT")
    private String proposedActionJson;

    @Column(name = "action_confirmed", nullable = false)
    private Boolean actionConfirmed = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public BusinessProfile getBusiness() { return business; }
    public void setBusiness(BusinessProfile business) { this.business = business; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public String getUserMessage() { return userMessage; }
    public void setUserMessage(String userMessage) { this.userMessage = userMessage; }

    public String getAssistantReply() { return assistantReply; }
    public void setAssistantReply(String assistantReply) { this.assistantReply = assistantReply; }

    public String getProposedActionJson() { return proposedActionJson; }
    public void setProposedActionJson(String proposedActionJson) { this.proposedActionJson = proposedActionJson; }

    public Boolean getActionConfirmed() { return actionConfirmed; }
    public void setActionConfirmed(Boolean actionConfirmed) { this.actionConfirmed = actionConfirmed; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
