package com.khatasahayak.config;

import com.khatasahayak.entity.*;
import com.khatasahayak.model.*;
import com.khatasahayak.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BusinessProfileRepository businessProfileRepository;
    private final LedgerEntryRepository ledgerEntryRepository;
    private final UploadedDocumentRepository uploadedDocumentRepository;
    private final GovernmentSchemeRepository governmentSchemeRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final LoanAssessmentRepository loanAssessmentRepository;
    private final FinancialReportRepository financialReportRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            BusinessProfileRepository businessProfileRepository,
            LedgerEntryRepository ledgerEntryRepository,
            UploadedDocumentRepository uploadedDocumentRepository,
            GovernmentSchemeRepository governmentSchemeRepository,
            LoanApplicationRepository loanApplicationRepository,
            LoanAssessmentRepository loanAssessmentRepository,
            FinancialReportRepository financialReportRepository,
            AuditLogRepository auditLogRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.businessProfileRepository = businessProfileRepository;
        this.ledgerEntryRepository = ledgerEntryRepository;
        this.uploadedDocumentRepository = uploadedDocumentRepository;
        this.governmentSchemeRepository = governmentSchemeRepository;
        this.loanApplicationRepository = loanApplicationRepository;
        this.loanAssessmentRepository = loanAssessmentRepository;
        this.financialReportRepository = financialReportRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedSchemes();
        seedDemoUsers();
    }

    private void seedSchemes() {
        if (governmentSchemeRepository.count() > 0) return;

        GovernmentScheme mudra = new GovernmentScheme();
        mudra.setSchemeCode("PMMY_MUDRA");
        mudra.setName("Pradhan Mantri MUDRA Yojana (PMMY — Kishore)");
        mudra.setShortName("PMMY MUDRA");
        mudra.setPurpose("Collateral-free working capital & machinery loans up to ₹10 Lakh (₹50,000–₹5 Lakh under Kishore).");
        mudra.setMaxLimitLabel("Up to ₹10,00,000");
        mudra.setMinLoanAmount(BigDecimal.valueOf(10000));
        mudra.setMaxLoanAmount(BigDecimal.valueOf(1000000));
        mudra.setEligibilityRules("Non-corporate, non-farm micro/small enterprise; Consistent business cash flow; Zero bank defaults");
        mudra.setRequiredDocs("Aadhaar & PAN KYC, 6-Month Bank/UPI Statement, Machine Quotation, Udyam Proof");
        mudra.setOfficialSourceName("MUDRA Official Portal (Ministry of Finance)");
        mudra.setOfficialSourceUrl("https://www.mudra.org.in");
        mudra.setLastVerifiedDate(LocalDate.of(2026, 11, 1));

        GovernmentScheme pmegp = new GovernmentScheme();
        pmegp.setSchemeCode("PMEGP");
        pmegp.setName("Prime Minister's Employment Generation Programme (PMEGP)");
        pmegp.setShortName("PMEGP");
        pmegp.setPurpose("Credit-linked subsidy (15%–35% margin money) for setting up or expanding micro-enterprises.");
        pmegp.setMaxLimitLabel("Up to ₹50,00,000 (Mfg) / ₹20,00,000 (Service)");
        pmegp.setMinLoanAmount(BigDecimal.valueOf(50000));
        pmegp.setMaxLoanAmount(BigDecimal.valueOf(5000000));
        pmegp.setEligibilityRules("Age 18+ years; Women & Rural entrepreneurs receive 25%–35% subsidy; Valid project report");
        pmegp.setRequiredDocs("Project Report, Aadhaar & SHG/Category Certificate, Udyam Registration, EDP Undertaking");
        pmegp.setOfficialSourceName("KVIC PMEGP e-Portal (Ministry of MSME)");
        pmegp.setOfficialSourceUrl("https://www.kviconline.gov.in/pmegpeportal");
        pmegp.setLastVerifiedDate(LocalDate.of(2026, 11, 1));

        GovernmentScheme standUp = new GovernmentScheme();
        standUp.setSchemeCode("STAND_UP_INDIA");
        standUp.setName("Stand-Up India Scheme");
        standUp.setShortName("Stand-Up India");
        standUp.setPurpose("Bank loans between ₹10 Lakh and ₹1 Crore for Women and SC/ST greenfield enterprises.");
        standUp.setMaxLimitLabel("₹10,00,000 to ₹1,00,00,000");
        standUp.setMinLoanAmount(BigDecimal.valueOf(1000000));
        standUp.setMaxLoanAmount(BigDecimal.valueOf(10000000));
        standUp.setEligibilityRules("Woman or SC/ST individual (18+); Greenfield enterprise in manufacturing, services, or trading; Loan >= ₹10 Lakh");
        standUp.setRequiredDocs("KYC Proof, Greenfield Project Plan, Business Registration, Bank Statement");
        standUp.setOfficialSourceName("Stand-Up Mitra Portal (SIDBI / DFS)");
        standUp.setOfficialSourceUrl("https://www.standupmitra.in");
        standUp.setLastVerifiedDate(LocalDate.of(2026, 10, 28));

        GovernmentScheme cgtmse = new GovernmentScheme();
        cgtmse.setSchemeCode("CGTMSE");
        cgtmse.setName("Credit Guarantee Fund Trust for Micro and Small Enterprises (CGTMSE)");
        cgtmse.setShortName("CGTMSE");
        cgtmse.setPurpose("Provides collateral-free credit guarantee cover (up to 85% for women-owned MSEs) to lending banks.");
        cgtmse.setMaxLimitLabel("Guarantee up to ₹5,00,00,000");
        cgtmse.setMinLoanAmount(BigDecimal.valueOf(50000));
        cgtmse.setMaxLoanAmount(BigDecimal.valueOf(50000000));
        cgtmse.setEligibilityRules("Registered Micro or Small Enterprise (Udyam required); Manufacturing or service unit; 85% cover for women MSEs");
        cgtmse.setRequiredDocs("Udyam Registration Certificate, Cash-Flow Proof, KYC, Bank Statement");
        cgtmse.setOfficialSourceName("CGTMSE Official Portal (SIDBI & MSME)");
        cgtmse.setOfficialSourceUrl("https://www.cgtmse.in");
        cgtmse.setLastVerifiedDate(LocalDate.of(2026, 11, 4));

        governmentSchemeRepository.saveAll(List.of(mudra, pmegp, standUp, cgtmse));
    }

    private void seedDemoUsers() {
        if (!userRepository.existsByEmail("admin@khatasahayak.in")) {
            User admin = new User();
            admin.setEmail("admin@khatasahayak.in");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            admin.setFullName("Khata-Sahayak Administrator");
            admin.setPreferredLanguage("en");
            admin.setRole("ADMIN");
            admin = userRepository.save(admin);

            BusinessProfile adminBiz = new BusinessProfile();
            adminBiz.setUser(admin);
            adminBiz.setOwnerName("Khata-Sahayak Administrator");
            adminBiz.setBusinessName("Khata-Sahayak Operations Desk");
            adminBiz.setBusinessType("Platform Administration");
            adminBiz.setYearsOperating(5);
            adminBiz.setLocation("Bengaluru, Karnataka");
            adminBiz.setGenderCategory("Woman Entrepreneur");
            adminBiz.setSocialCategory("General");
            adminBiz.setMonthlyAvgIncome(BigDecimal.ZERO);
            adminBiz.setMonthlyAvgExpense(BigDecimal.ZERO);
            adminBiz.setExistingLoansMonthlyEmi(BigDecimal.ZERO);
            adminBiz.setLoanPurpose("Administrative oversight");
            adminBiz.setRequestedAmount(BigDecimal.valueOf(100000));
            adminBiz.setPhone("+919800000001");
            adminBiz.setConsentGiven(true);
            businessProfileRepository.save(adminBiz);
        }

        if (userRepository.existsByEmail("lakshmi@khatasahayak.in")) return;

        User user = new User();
        user.setEmail("lakshmi@khatasahayak.in");
        user.setPasswordHash(passwordEncoder.encode("khata123"));
        user.setFullName("Lakshmi Devi");
        user.setPreferredLanguage("en");
        user.setRole("ENTREPRENEUR");
        user = userRepository.save(user);

        BusinessProfile biz = new BusinessProfile();
        biz.setUser(user);
        biz.setOwnerName("Lakshmi Devi");
        biz.setBusinessName("Lakshmi Tailoring & Boutique");
        biz.setBusinessType("Women-Led Tailoring & Apparel Micro-Enterprise");
        biz.setYearsOperating(4);
        biz.setLocation("Tumakuru, Karnataka");
        biz.setGenderCategory("Woman Entrepreneur");
        biz.setSocialCategory("Women SHG");
        biz.setMonthlyAvgIncome(BigDecimal.valueOf(38500));
        biz.setMonthlyAvgExpense(BigDecimal.valueOf(17200));
        biz.setExistingLoansMonthlyEmi(BigDecimal.ZERO);
        biz.setLoanPurpose("Purchase 2 industrial sewing machines & raw fabric inventory");
        biz.setRequestedAmount(BigDecimal.valueOf(150000));
        biz.setPhone("+919845012345");
        biz.setConsentGiven(true);
        biz = businessProfileRepository.save(biz);

        List<LedgerEntry> entries = List.of(
                entry(user, biz, LocalDate.now().minusDays(85), "BILL-104", "Festival Blouse & Saree Stitching Batch", "Anitha Boutique", 5000, LedgerCategory.INCOME, 96, ProvenanceType.CONFIRMED_BY_ENTREPRENEUR, TransactionSource.OCR, "Khata Page 14", null),
                entry(user, biz, LocalDate.now().minusDays(80), "INV-318", "Cotton Lining, Thread & Zippers Purchase", "Sri Venkateshwara Textiles", 2000, LedgerCategory.EXPENSE, 94, ProvenanceType.EXTRACTED_FROM_DOCUMENT, TransactionSource.OCR, "Wholesale Bill #318", null),
                entry(user, biz, LocalDate.now().minusDays(72), "BILL-109", "Custom Bridal Embroidery Order", "Kavitha Rao", 4500, LedgerCategory.INCOME, 98, ProvenanceType.CONFIRMED_BY_ENTREPRENEUR, TransactionSource.MANUAL, "Khata Page 15", null),
                entry(user, biz, LocalDate.now().minusDays(52), "DUE-012", "School Uniform Stitching Contract (Pending)", "Ramesh Stores", 4000, LedgerCategory.PENDING, 91, ProvenanceType.USER_REPORTED, TransactionSource.VOICE, "Voice Entry (Confirmed)", LocalDate.now().minusDays(38)),
                entry(user, biz, LocalDate.now().minusDays(45), "BILL-118", "Dasara Bulk Alterations & Tailoring", "Walk-in Customers", 14800, LedgerCategory.INCOME, 95, ProvenanceType.CONFIRMED_BY_ENTREPRENEUR, TransactionSource.OCR, "Khata Page 22", null),
                entry(user, biz, LocalDate.now().minusDays(40), "UPI-992", "Shop Rent & Electricity Bill", "Owner & BESCOM", 6800, LedgerCategory.EXPENSE, 99, ProvenanceType.INDEPENDENTLY_VERIFIED, TransactionSource.MANUAL, "UPI Auto-Receipt", null),
                entry(user, biz, LocalDate.now().minusDays(28), "DUE-019", "Silk Saree Fall & Pico Bulk Job", "Meena Saree Emporium", 6200, LedgerCategory.PENDING, 89, ProvenanceType.EXTRACTED_FROM_DOCUMENT, TransactionSource.OCR, "Khata Page 25", LocalDate.now().minusDays(18)),
                entry(user, biz, LocalDate.now().minusDays(16), "BILL-126", "Diwali Designer Kurta Orders", "SHG Exhibition Stall", 19400, LedgerCategory.INCOME, 97, ProvenanceType.CONFIRMED_BY_ENTREPRENEUR, TransactionSource.MANUAL, "Khata Page 29", null),
                entry(user, biz, LocalDate.now().minusDays(12), "REC-092", "Sewing Machine Maintenance & Oil", "Juki Service Center", 1850, LedgerCategory.EXPENSE, 96, ProvenanceType.EXTRACTED_FROM_DOCUMENT, TransactionSource.OCR, "Repair Receipt #92", null),
                entry(user, biz, LocalDate.now().minusDays(4), "BILL-131", "Weekly Tailoring Receipts", "Walk-in Customers", 11200, LedgerCategory.INCOME, 93, ProvenanceType.CONFIRMED_BY_ENTREPRENEUR, TransactionSource.MANUAL, "Khata Page 31", null)
        );
        ledgerEntryRepository.saveAll(entries);

        List<UploadedDocument> docs = List.of(
                doc(user, biz, "DOC_PROFILE", "Business Profile & Activity Summary", "All Micro-Enterprise Schemes", DocumentStatus.UPLOADED, "lakshmi_tailoring_profile.json", "Completed via Voice Interview."),
                doc(user, biz, "DOC_ID", "Identity & Address Proof (Aadhaar / PAN)", "KYC Verification", DocumentStatus.UPLOADED, "aadhaar_kyc_masked.pdf", "Ensure front & back sides are legible."),
                doc(user, biz, "DOC_LEDGER", "3-Month Cash Flow & Khata Financial Summary", "Income Regularity Proof", DocumentStatus.UPLOADED, "digitized_khata_summary.pdf", "Confirmed from 10 ledger entries."),
                doc(user, biz, "DOC_BANK", "Bank Passbook / UPI Statement (Last 6 Months)", "Account Activity Verification", DocumentStatus.UPLOADED, "canara_bank_statement_6m.pdf", "Upload PDF or clear passbook photos."),
                doc(user, biz, "DOC_REG", "Business Registration (Udyam / Shop Act / SHG Certificate)", "PMMY Kishore & PMEGP", DocumentStatus.MISSING, null, "Register free in 10 minutes on udyamregistration.gov.in using Aadhaar, or upload your SHG certificate.")
        );
        uploadedDocumentRepository.saveAll(docs);

        LoanApplication app = new LoanApplication();
        app.setUser(user);
        app.setBusiness(biz);
        app.setRequestedAmount(biz.getRequestedAmount());
        app.setReadinessScore(83);
        app.setReadinessTier("Strong Preparation");
        app.setCurrentStage(4);
        app.setStageChecklistJson("[1,2,4]");
        app.setStatus(ApplicationStatus.PREPARATION);
        loanApplicationRepository.save(app);

        LoanAssessment seedAssessment = new LoanAssessment();
        seedAssessment.setUser(user);
        seedAssessment.setBusiness(biz);
        seedAssessment.setReadinessScore(83);
        seedAssessment.setReadinessTier("Strong Preparation");
        seedAssessment.setIncomeScore(22);
        seedAssessment.setCashflowScore(25);
        seedAssessment.setRecordScore(18);
        seedAssessment.setDocumentScore(16);
        seedAssessment.setStabilityScore(7);
        seedAssessment.setExplanationText("Strong cash-flow surplus and verified ledger records; uploading Udyam certificate completes all required documents.");
        seedAssessment.setMissingInfoJson("[\"Business Registration (Udyam / Shop Act / SHG Certificate)\"]");
        seedAssessment.setSuggestionsJson("[\"Upload Udyam Registration in Gap-Closer Agent\",\"Send polite reminders for ₹10,200 overdue receivables\"]");
        loanAssessmentRepository.save(seedAssessment);

        FinancialReport seedReport = new FinancialReport();
        seedReport.setUser(user);
        seedReport.setBusiness(biz);
        seedReport.setTotalIncome(BigDecimal.valueOf(54900));
        seedReport.setTotalExpense(BigDecimal.valueOf(10650));
        seedReport.setNetProfit(BigDecimal.valueOf(44250));
        seedReport.setPendingPayments(BigDecimal.valueOf(10200));
        seedReport.setExpenseRatio(19);
        seedReport.setMonthlySummaryJson("[]");
        financialReportRepository.save(seedReport);

        auditLogRepository.saveAll(List.of(
                log(user, biz, "Document Intelligence Agent", "OCR_EXTRACT", "Extracted 10 ledger entries from handwritten khata pages (avg. 94.8% confidence).", false),
                log(user, biz, "Payment Recovery Agent", "PAYMENT_REMINDER", "Detected 2 overdue receivables totaling ₹10,200 (Ramesh Stores, Meena Saree Emporium).", true),
                log(user, biz, "Application Gap-Closer Agent", "GAP_AUDIT", "Flagged 1 missing document: Udyam / Business Registration Certificate.", false)
        ));
    }

    private LedgerEntry entry(User user, BusinessProfile biz, LocalDate date, String billNumber, String desc, String cust, int amt,
                              LedgerCategory cat, int conf, ProvenanceType prov, TransactionSource sourceType, String src, LocalDate dueDate) {
        LedgerEntry e = new LedgerEntry();
        e.setUser(user);
        e.setBusiness(biz);
        e.setEntryDate(date);
        e.setBillNumber(billNumber);
        e.setDescription(desc);
        e.setCustomerName(cust);
        e.setQuantity(BigDecimal.ONE);
        e.setRate(BigDecimal.valueOf(amt));
        e.setAmount(BigDecimal.valueOf(amt));
        e.setDiscount(BigDecimal.ZERO);
        e.setNetAmount(BigDecimal.valueOf(amt));
        e.setCategory(cat);
        e.setSourceType(sourceType);
        e.setConfidence(conf);
        e.setProvenance(prov);
        e.setSourceDoc(src);
        e.setDueDate(dueDate);
        e.setPaid(cat != LedgerCategory.PENDING);
        return e;
    }

    private UploadedDocument doc(User user, BusinessProfile biz, String code, String name, String reqFor,
                                 DocumentStatus status, String fileName, String fix) {
        UploadedDocument d = new UploadedDocument();
        d.setUser(user);
        d.setBusiness(biz);
        d.setDocCode(code);
        d.setDocCategory("CHECKLIST");
        d.setName(name);
        d.setRequiredFor(reqFor);
        d.setStatus(status);
        d.setFileName(fileName);
        d.setFixInstructions(fix);
        if (status == DocumentStatus.UPLOADED) {
            d.setUploadedAt(LocalDate.now().minusDays(2));
        }
        return d;
    }

    private AuditLog log(User user, BusinessProfile biz, String agent, String actionType, String action, boolean reqApproval) {
        AuditLog l = new AuditLog();
        l.setUser(user);
        l.setBusiness(biz);
        l.setAgentName(agent);
        l.setActionType(actionType);
        l.setActionDescription(action);
        l.setRequiresApproval(reqApproval);
        l.setApproved(!reqApproval);
        return l;
    }
}
