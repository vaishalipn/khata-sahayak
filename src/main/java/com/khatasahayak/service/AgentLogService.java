package com.khatasahayak.service;

import com.khatasahayak.entity.AuditLog;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.repository.AuditLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AgentLogService {

    private final AuditLogRepository auditLogRepository;

    public AgentLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional
    public AuditLog log(BusinessProfile business, String agentName, String actionDescription, boolean requiresApproval) {
        return log(business, agentName, "AGENT_ACTION", actionDescription, requiresApproval);
    }

    @Transactional
    public AuditLog log(BusinessProfile business, String agentName, String actionType, String actionDescription, boolean requiresApproval) {
        AuditLog entry = new AuditLog();
        if (business != null) {
            entry.setBusiness(business);
            entry.setUser(business.getUser());
        }
        entry.setAgentName(agentName);
        entry.setActionType(actionType != null ? actionType : "AGENT_ACTION");
        entry.setActionDescription(actionDescription);
        entry.setRequiresApproval(requiresApproval);
        entry.setApproved(!requiresApproval);
        return auditLogRepository.save(entry);
    }

    public List<AuditLog> getRecentLogs(Long businessId) {
        return auditLogRepository.findTop30ByBusinessIdOrderByCreatedAtDescIdDesc(businessId);
    }
}
