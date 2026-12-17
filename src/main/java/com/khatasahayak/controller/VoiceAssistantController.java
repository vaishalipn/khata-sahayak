package com.khatasahayak.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.khatasahayak.dto.FinancialSummaryDto;
import com.khatasahayak.dto.LedgerEntryDto;
import com.khatasahayak.dto.VoiceChatResponseDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.ChatbotHistory;
import com.khatasahayak.entity.LedgerEntry;
import com.khatasahayak.model.ProvenanceType;
import com.khatasahayak.repository.ChatbotHistoryRepository;
import com.khatasahayak.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/voice")
public class VoiceAssistantController {

    private final UserService userService;
    private final LedgerService ledgerService;
    private final FinancialAnalysisService financialAnalysisService;
    private final GeminiService geminiService;
    private final AgentLogService agentLogService;
    private final ChatbotHistoryRepository chatbotHistoryRepository;
    private final ObjectMapper objectMapper;

    public VoiceAssistantController(
            UserService userService,
            LedgerService ledgerService,
            FinancialAnalysisService financialAnalysisService,
            GeminiService geminiService,
            AgentLogService agentLogService,
            ChatbotHistoryRepository chatbotHistoryRepository,
            ObjectMapper objectMapper
    ) {
        this.userService = userService;
        this.ledgerService = ledgerService;
        this.financialAnalysisService = financialAnalysisService;
        this.geminiService = geminiService;
        this.agentLogService = agentLogService;
        this.chatbotHistoryRepository = chatbotHistoryRepository;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/history")
    public ResponseEntity<List<Map<String, Object>>> history(Authentication auth) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<ChatbotHistory> rows = chatbotHistoryRepository.findTop50ByBusinessIdOrderByCreatedAtAsc(business.getId());
        List<Map<String, Object>> out = rows.stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", r.getId());
            m.put("language", r.getLanguage());
            m.put("userMessage", r.getUserMessage());
            m.put("assistantReply", r.getAssistantReply());
            m.put("actionConfirmed", r.getActionConfirmed());
            m.put("createdAt", r.getCreatedAt().toString());
            return m;
        }).toList();
        return ResponseEntity.ok(out);
    }

    @PostMapping("/chat")
    public ResponseEntity<Map<String, Object>> chat(
            Authentication auth,
            @RequestBody Map<String, String> payload
    ) throws Exception {
        String transcript = payload.getOrDefault("transcript", "").trim();
        String language = payload.getOrDefault("language", "en");
        if (transcript.isEmpty()) {
            throw new IllegalArgumentException("Please speak or type a message.");
        }

        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        List<LedgerEntry> entries = ledgerService.getEntriesForBusiness(business.getId());
        FinancialSummaryDto summary = financialAnalysisService.computeSummary(entries);

        VoiceChatResponseDto reply = geminiService.chatWithAssistant(transcript, language, business, summary);

        ChatbotHistory history = new ChatbotHistory();
        history.setUser(business.getUser());
        history.setBusiness(business);
        history.setLanguage(language);
        history.setUserMessage(transcript);
        history.setAssistantReply(reply.getReply());
        if (reply.getProposedEntry() != null) {
            history.setProposedActionJson(objectMapper.writeValueAsString(reply.getProposedEntry()));
        }
        ChatbotHistory savedHistory = chatbotHistoryRepository.save(history);

        agentLogService.log(business, "Voice Business Assistant", "VOICE_CHAT",
                "Processed multilingual voice query (" + language.toUpperCase() + ").", false);

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("historyId", savedHistory.getId());
        resp.put("reply", reply.getReply());
        resp.put("followUpQuestion", reply.getFollowUpQuestion());
        resp.put("actionType", reply.getActionType());
        resp.put("proposedEntry", reply.getProposedEntry());
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/confirm-action")
    public ResponseEntity<Map<String, Object>> confirmVoiceAction(
            Authentication auth,
            @RequestBody Map<String, Object> payload
    ) {
        BusinessProfile business = userService.getBusinessByEmail(auth.getName());
        String actionType = String.valueOf(payload.getOrDefault("actionType", "none"));

        if (payload.get("historyId") != null) {
            try {
                Long histId = Long.valueOf(String.valueOf(payload.get("historyId")));
                chatbotHistoryRepository.findById(histId).ifPresent(h -> {
                    if (h.getBusiness().getId().equals(business.getId())) {
                        h.setActionConfirmed(true);
                        chatbotHistoryRepository.save(h);
                    }
                });
            } catch (Exception ignored) {}
        }

        if ("mark_paid".equals(actionType)) {
            String customerName = String.valueOf(payload.getOrDefault("customerName", ""));
            boolean updated = ledgerService.markCustomerPaidByName(business, customerName);
            return ResponseEntity.ok(Map.of("status", updated ? "marked_paid" : "not_found"));
        }

        if ("add_ledger".equals(actionType)) {
            LedgerEntryDto dto = new LedgerEntryDto();
            dto.setEntryDate(String.valueOf(payload.getOrDefault("entryDate", "2026-12-11")));
            dto.setDescription(String.valueOf(payload.getOrDefault("description", "Voice Recorded Entry")));
            dto.setCustomerName(String.valueOf(payload.getOrDefault("customerName", "Walk-in Customer")));
            dto.setAmount(new BigDecimal(String.valueOf(payload.getOrDefault("amount", "0"))));
            dto.setCategory(String.valueOf(payload.getOrDefault("category", "PENDING")));
            dto.setSourceType("VOICE");
            dto.setSourceDoc("Voice Business Assistant");
            LedgerEntry saved = ledgerService.addEntry(business, dto, ProvenanceType.CONFIRMED_BY_ENTREPRENEUR);
            return ResponseEntity.ok(Map.of("status", "saved", "id", saved.getId()));
        }

        return ResponseEntity.ok(Map.of("status", "ignored"));
    }
}
