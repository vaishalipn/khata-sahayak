package com.khatasahayak.dto;

import java.util.List;

public class VoiceChatResponseDto {
    private String reply;
    private String followUpQuestion;
    private String actionType;
    private LedgerEntryDto proposedEntry;

    public String getReply() { return reply; }
    public void setReply(String reply) { this.reply = reply; }

    public String getFollowUpQuestion() { return followUpQuestion; }
    public void setFollowUpQuestion(String followUpQuestion) { this.followUpQuestion = followUpQuestion; }

    public String getActionType() { return actionType; }
    public void setActionType(String actionType) { this.actionType = actionType; }

    public LedgerEntryDto getProposedEntry() { return proposedEntry; }
    public void setProposedEntry(LedgerEntryDto proposedEntry) { this.proposedEntry = proposedEntry; }
}
