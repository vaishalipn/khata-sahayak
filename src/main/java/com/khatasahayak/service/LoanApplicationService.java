package com.khatasahayak.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.khatasahayak.dto.ReadinessBreakdownDto;
import com.khatasahayak.dto.RejectionDiagnosisDto;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.GapCloserReport;
import com.khatasahayak.entity.LoanApplication;
import com.khatasahayak.entity.UploadedDocument;
import com.khatasahayak.model.ApplicationStatus;
import com.khatasahayak.repository.GapCloserReportRepository;
import com.khatasahayak.repository.LoanApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
public class LoanApplicationService {

    public static final List<String> STAGE_TITLES = List.of(
            "Business profile completed",
            "Financial records uploaded",
            "Documents collected",
            "Scheme eligibility checked",
            "Loan preparation file generated",
            "Entrepreneur approved the file",
            "Application submitted externally",
            "Application under review",
            "Additional information requested",
            "Application completed or closed"
    );

    private final LoanApplicationRepository loanApplicationRepository;
    private final GapCloserReportRepository gapCloserReportRepository;
    private final GeminiService geminiService;
    private final AgentLogService agentLogService;
    private final ObjectMapper objectMapper;

    public LoanApplicationService(
            LoanApplicationRepository loanApplicationRepository,
            GapCloserReportRepository gapCloserReportRepository,
            GeminiService geminiService,
            AgentLogService agentLogService,
            ObjectMapper objectMapper
    ) {
        this.loanApplicationRepository = loanApplicationRepository;
        this.gapCloserReportRepository = gapCloserReportRepository;
        this.geminiService = geminiService;
        this.agentLogService = agentLogService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public LoanApplication getOrCreateApplication(BusinessProfile business, ReadinessBreakdownDto readiness) {
        LoanApplication app = loanApplicationRepository.findFirstByBusinessIdOrderByIdDesc(business.getId())
                .orElseGet(() -> {
                    LoanApplication created = new LoanApplication();
                    created.setUser(business.getUser());
                    created.setBusiness(business);
                    created.setRequestedAmount(business.getRequestedAmount());
                    created.setStageChecklistJson("[1,2,4]");
                    created.setCurrentStage(3);
                    return created;
                });
        app.setRequestedAmount(business.getRequestedAmount());
        app.setReadinessScore(readiness.getScore());
        app.setReadinessTier(readiness.getTier());
        return loanApplicationRepository.save(app);
    }

    public Set<Integer> getCompletedStages(LoanApplication app) {
        try {
            List<Integer> list = objectMapper.readValue(app.getStageChecklistJson(), new TypeReference<>() {});
            return new LinkedHashSet<>(list);
        } catch (Exception e) {
            return new LinkedHashSet<>(List.of(1));
        }
    }

    @Transactional
    public Set<Integer> toggleStage(BusinessProfile business, int step, ReadinessBreakdownDto readiness) {
        if (step < 1 || step > 10) {
            throw new IllegalArgumentException("Stage must be between 1 and 10.");
        }
        LoanApplication app = getOrCreateApplication(business, readiness);
        Set<Integer> completed = getCompletedStages(app);
        if (completed.contains(step)) {
            completed.remove(step);
        } else {
            completed.add(step);
        }
        try {
            app.setStageChecklistJson(objectMapper.writeValueAsString(completed));
        } catch (Exception ignored) {}

        int maxDone = completed.stream().mapToInt(Integer::intValue).max().orElse(1);
        app.setCurrentStage(maxDone);
        if (completed.contains(7)) {
            app.setStatus(ApplicationStatus.SUBMITTED_EXTERNALLY);
        } else if (completed.contains(6)) {
            app.setFileApproved(true);
            app.setStatus(ApplicationStatus.APPROVED_BY_USER);
        }
        loanApplicationRepository.save(app);
        agentLogService.log(business, "Application Management Agent", "STAGE_UPDATE",
                "Updated Journey Tracker stage " + step + " (" + STAGE_TITLES.get(step - 1) + ").", false);
        return completed;
    }

    @Transactional
    public LoanApplication setFileApproved(BusinessProfile business, boolean approved, ReadinessBreakdownDto readiness) {
        LoanApplication app = getOrCreateApplication(business, readiness);
        app.setFileApproved(approved);
        Set<Integer> completed = getCompletedStages(app);
        if (approved) {
            completed.add(5);
            completed.add(6);
            app.setStatus(ApplicationStatus.APPROVED_BY_USER);
        } else {
            completed.remove(6);
            app.setStatus(ApplicationStatus.PREPARATION);
        }
        try {
            app.setStageChecklistJson(objectMapper.writeValueAsString(completed));
        } catch (Exception ignored) {}

        LoanApplication saved = loanApplicationRepository.save(app);
        agentLogService.log(business, "Application Management Agent", "FILE_APPROVAL",
                approved ? "Entrepreneur approved the Loan Preparation Dossier." : "Entrepreneur withdrew file approval.", false);
        return saved;
    }

    @Transactional
    public RejectionDiagnosisDto analyzeAndSaveRejection(
            BusinessProfile business,
            String letterText,
            byte[] imageBytes,
            String mimeType,
            List<UploadedDocument> docs,
            String language,
            ReadinessBreakdownDto readiness
    ) throws Exception {
        RejectionDiagnosisDto diagnosis = geminiService.analyzeRejectionLetter(
                letterText, imageBytes, mimeType, docs, language);

        LoanApplication app = getOrCreateApplication(business, readiness);
        app.setStatus(ApplicationStatus.ACTION_REQUIRED);
        loanApplicationRepository.save(app);

        GapCloserReport report = new GapCloserReport();
        report.setUser(business.getUser());
        report.setBusiness(business);
        report.setReportType("REJECTION_DIAGNOSIS");
        report.setMissingDocsCount((int) docs.stream().filter(d -> d.getStatus() != com.khatasahayak.model.DocumentStatus.UPLOADED).count());
        report.setRejectionLetterText(letterText);
        report.setDiagnosisJson(objectMapper.writeValueAsString(diagnosis));
        report.setChecklistJson(objectMapper.writeValueAsString(diagnosis.getCorrectiveSteps()));
        gapCloserReportRepository.save(report);

        agentLogService.log(business, "Loan Recovery Agent", "REJECTION_DIAGNOSIS",
                "Analyzed lender clarification/rejection notice and persisted diagnosis report.", false);
        return diagnosis;
    }
}
