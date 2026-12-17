package com.khatasahayak.service;

import com.khatasahayak.dto.RegisterRequest;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.LoanApplication;
import com.khatasahayak.entity.LoginHistory;
import com.khatasahayak.entity.UploadedDocument;
import com.khatasahayak.entity.User;
import com.khatasahayak.model.ApplicationStatus;
import com.khatasahayak.model.DocumentStatus;
import com.khatasahayak.repository.BusinessProfileRepository;
import com.khatasahayak.repository.LoanApplicationRepository;
import com.khatasahayak.repository.LoginHistoryRepository;
import com.khatasahayak.repository.UploadedDocumentRepository;
import com.khatasahayak.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final BusinessProfileRepository businessProfileRepository;
    private final UploadedDocumentRepository uploadedDocumentRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final LoginHistoryRepository loginHistoryRepository;
    private final AgentLogService agentLogService;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            BusinessProfileRepository businessProfileRepository,
            UploadedDocumentRepository uploadedDocumentRepository,
            LoanApplicationRepository loanApplicationRepository,
            LoginHistoryRepository loginHistoryRepository,
            AgentLogService agentLogService,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.businessProfileRepository = businessProfileRepository;
        this.uploadedDocumentRepository = uploadedDocumentRepository;
        this.loanApplicationRepository = loanApplicationRepository;
        this.loginHistoryRepository = loginHistoryRepository;
        this.agentLogService = agentLogService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User registerUser(RegisterRequest req) {
        String normalizedEmail = req.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setFullName(req.getFullName().trim());
        user.setPreferredLanguage(req.getPreferredLanguage() != null ? req.getPreferredLanguage() : "en");
        user.setRole("ENTREPRENEUR");
        user = userRepository.save(user);

        BusinessProfile profile = new BusinessProfile();
        profile.setUser(user);
        profile.setOwnerName(req.getFullName().trim());
        profile.setBusinessName(req.getBusinessName().trim());
        profile.setBusinessType(req.getBusinessType().trim());
        profile.setLocation(req.getLocation().trim());
        profile.setGenderCategory(req.getGenderCategory() != null ? req.getGenderCategory() : "Woman Entrepreneur");
        profile.setYearsOperating(req.getYearsOperating() != null ? req.getYearsOperating() : 1);
        profile.setRequestedAmount(req.getRequestedAmount() != null ? req.getRequestedAmount() : BigDecimal.valueOf(100000));
        profile.setLoanPurpose(req.getLoanPurpose() != null ? req.getLoanPurpose() : "Business expansion");
        profile.setPhone(req.getPhone());
        profile.setConsentGiven(req.isConsentGiven());
        profile = businessProfileRepository.save(profile);

        createDefaultDocuments(user, profile);

        LoanApplication app = new LoanApplication();
        app.setUser(user);
        app.setBusiness(profile);
        app.setRequestedAmount(profile.getRequestedAmount());
        app.setReadinessScore(40);
        app.setReadinessTier("Needs Supporting Proof");
        app.setCurrentStage(1);
        app.setStageChecklistJson("[1]");
        app.setStatus(ApplicationStatus.PREPARATION);
        loanApplicationRepository.save(app);

        agentLogService.log(profile, "Central Agent Orchestrator", "REGISTER",
                "Registered new enterprise profile and initialized 5-document checklist.", false);

        return user;
    }

    public BusinessProfile getBusinessByEmail(String email) {
        return businessProfileRepository.findByUserEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Business profile not found for user: " + email));
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + email));
    }

    @Transactional
    public String generatePasswordResetToken(String email) {
        String normalizedEmail = email.trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException("No account found with email: " + normalizedEmail));
        String token = UUID.randomUUID().toString();
        user.setPasswordResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(30));
        userRepository.save(user);
        return token;
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException("Reset token is required.");
        }
        if (newPassword == null || newPassword.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }
        User user = userRepository.findByPasswordResetToken(token.trim())
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired password reset token."));
        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Password reset token has expired. Please request a new one.");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setPasswordResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
    }

    public List<LoginHistory> getUserLoginHistory(Long userId) {
        return loginHistoryRepository.findTop20ByUserIdOrderByLoginDateDescLoginTimeDesc(userId);
    }

    public List<LoginHistory> getAllLoginHistory() {
        return loginHistoryRepository.findAllByOrderByLoginDateDescLoginTimeDesc();
    }

    @Transactional
    public void updatePreferredLanguage(String email, String language) {
        if (!List.of("en", "kn", "hi").contains(language)) {
            return;
        }
        User user = getUserByEmail(email);
        user.setPreferredLanguage(language);
        userRepository.save(user);
    }

    @Transactional
    public BusinessProfile updateBusinessProfile(
            String email,
            String ownerName,
            String businessName,
            String businessType,
            String location,
            Integer yearsOperating,
            BigDecimal monthlyAvgIncome,
            BigDecimal monthlyAvgExpense,
            BigDecimal existingLoansMonthlyEmi,
            BigDecimal requestedAmount,
            String loanPurpose,
            String genderCategory
    ) {
        BusinessProfile profile = getBusinessByEmail(email);
        if (ownerName != null && !ownerName.isBlank()) profile.setOwnerName(ownerName.trim());
        if (businessName != null && !businessName.isBlank()) profile.setBusinessName(businessName.trim());
        if (businessType != null && !businessType.isBlank()) profile.setBusinessType(businessType.trim());
        if (location != null && !location.isBlank()) profile.setLocation(location.trim());
        if (yearsOperating != null && yearsOperating >= 0) profile.setYearsOperating(yearsOperating);
        if (monthlyAvgIncome != null) profile.setMonthlyAvgIncome(monthlyAvgIncome);
        if (monthlyAvgExpense != null) profile.setMonthlyAvgExpense(monthlyAvgExpense);
        if (existingLoansMonthlyEmi != null) profile.setExistingLoansMonthlyEmi(existingLoansMonthlyEmi);
        if (requestedAmount != null) profile.setRequestedAmount(requestedAmount);
        if (loanPurpose != null && !loanPurpose.isBlank()) profile.setLoanPurpose(loanPurpose.trim());
        if (genderCategory != null && !genderCategory.isBlank()) profile.setGenderCategory(genderCategory);

        BusinessProfile saved = businessProfileRepository.save(profile);
        agentLogService.log(saved, "Voice Financial Interview", "PROFILE_UPDATE",
                "Updated business profile details for " + saved.getBusinessName(), false);
        return saved;
    }

    private void createDefaultDocuments(User user, BusinessProfile profile) {
        List<UploadedDocument> defaults = List.of(
                buildDoc(user, profile, "DOC_PROFILE", "Business Profile & Activity Summary", "All Micro-Enterprise Schemes",
                        DocumentStatus.UPLOADED, "Completed during registration."),
                buildDoc(user, profile, "DOC_ID", "Identity & Address Proof (Aadhaar / PAN)", "KYC Verification",
                        DocumentStatus.MISSING, "Upload clear front and back photo or PDF of Aadhaar/PAN."),
                buildDoc(user, profile, "DOC_LEDGER", "3-Month Cash Flow & Khata Financial Summary", "Income Regularity Proof",
                        DocumentStatus.MISSING, "Upload handwritten khata pages in Smart Khata OCR."),
                buildDoc(user, profile, "DOC_BANK", "Bank Passbook / UPI Statement (Last 6 Months)", "Account Activity Verification",
                        DocumentStatus.MISSING, "Upload bank statement PDF or clear passbook photos showing IFSC."),
                buildDoc(user, profile, "DOC_REG", "Business Registration (Udyam / Shop Act / SHG Certificate)", "PMMY Kishore & PMEGP",
                        DocumentStatus.MISSING, "Register free at udyamregistration.gov.in using Aadhaar, or upload SHG letter.")
        );
        uploadedDocumentRepository.saveAll(defaults);
    }

    private UploadedDocument buildDoc(User user, BusinessProfile profile, String code, String name, String reqFor,
                                      DocumentStatus status, String fix) {
        UploadedDocument doc = new UploadedDocument();
        doc.setUser(user);
        doc.setBusiness(profile);
        doc.setDocCode(code);
        doc.setDocCategory("CHECKLIST");
        doc.setName(name);
        doc.setRequiredFor(reqFor);
        doc.setStatus(status);
        doc.setFixInstructions(fix);
        return doc;
    }
}
