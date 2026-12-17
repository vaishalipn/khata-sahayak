package com.khatasahayak.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.khatasahayak.entity.BusinessProfile;
import com.khatasahayak.entity.GapCloserReport;
import com.khatasahayak.entity.UploadedDocument;
import com.khatasahayak.model.DocumentStatus;
import com.khatasahayak.repository.GapCloserReportRepository;
import com.khatasahayak.repository.UploadedDocumentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class DocumentGapService {

    private static final Set<String> ALLOWED_IMAGE_EXTENSIONS = Set.of(".jpg", ".jpeg", ".png", ".webp");

    private final UploadedDocumentRepository uploadedDocumentRepository;
    private final GapCloserReportRepository gapCloserReportRepository;
    private final AgentLogService agentLogService;
    private final ObjectMapper objectMapper;
    private final Path uploadRoot;

    public DocumentGapService(
            UploadedDocumentRepository uploadedDocumentRepository,
            GapCloserReportRepository gapCloserReportRepository,
            AgentLogService agentLogService,
            ObjectMapper objectMapper,
            @Value("${app.upload.dir:./uploads}") String uploadDir
    ) throws IOException {
        this.uploadedDocumentRepository = uploadedDocumentRepository;
        this.gapCloserReportRepository = gapCloserReportRepository;
        this.agentLogService = agentLogService;
        this.objectMapper = objectMapper;
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(this.uploadRoot);
    }

    public List<UploadedDocument> getDocumentsForBusiness(Long businessId) {
        return uploadedDocumentRepository.findByBusinessIdAndDocCategoryOrderByIdAsc(businessId, "CHECKLIST");
    }

    public List<UploadedDocument> getAllDocumentsForBusiness(Long businessId) {
        return uploadedDocumentRepository.findByBusinessIdOrderByIdAsc(businessId);
    }

    @Transactional
    public UploadedDocument uploadDocument(BusinessProfile business, Long docId, MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a non-empty file to upload.");
        }

        UploadedDocument doc = uploadedDocumentRepository.findByIdAndBusinessId(docId, business.getId())
                .orElseThrow(() -> new IllegalArgumentException("Document checklist item not found."));

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "document.bin";
        String safeName = originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
        String storedFileName = "biz_" + business.getId() + "_" + UUID.randomUUID() + "_" + safeName;

        Path targetPath = uploadRoot.resolve(storedFileName).normalize();
        if (!targetPath.startsWith(uploadRoot)) {
            throw new SecurityException("Invalid file upload path.");
        }

        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

        doc.setFileName(originalName);
        doc.setStoredPath(targetPath.toString());
        doc.setContentType(file.getContentType());
        doc.setFileSize(file.getSize());
        doc.setStatus(DocumentStatus.UPLOADED);
        doc.setIssueNote(null);
        doc.setUploadedAt(LocalDate.now());

        UploadedDocument saved = uploadedDocumentRepository.save(doc);
        agentLogService.log(business, "Application Gap-Closer Agent", "DOC_UPLOAD",
                "Uploaded '" + originalName + "' for checklist item: " + doc.getName(), false);
        return saved;
    }

    @Transactional
    public UploadedDocument storeOcrBillImage(BusinessProfile business, MultipartFile imageFile) throws IOException {
        if (imageFile == null || imageFile.isEmpty()) {
            throw new IllegalArgumentException("Image file cannot be empty.");
        }
        String originalName = imageFile.getOriginalFilename() != null ? imageFile.getOriginalFilename() : "khata_bill.jpg";
        String lower = originalName.toLowerCase(Locale.ROOT);
        boolean validExt = ALLOWED_IMAGE_EXTENSIONS.stream().anyMatch(lower::endsWith);
        if (!validExt) {
            throw new IllegalArgumentException("Unsupported image type. Please upload JPG, JPEG, PNG, or WEBP.");
        }

        String safeName = originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
        String storedFileName = "ocr_biz_" + business.getId() + "_" + UUID.randomUUID() + "_" + safeName;
        Path targetPath = uploadRoot.resolve(storedFileName).normalize();
        if (!targetPath.startsWith(uploadRoot)) {
            throw new SecurityException("Invalid image storage path.");
        }

        Files.copy(imageFile.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

        UploadedDocument doc = new UploadedDocument();
        doc.setUser(business.getUser());
        doc.setBusiness(business);
        doc.setDocCode("OCR_BILL_" + System.currentTimeMillis());
        doc.setDocCategory("OCR_BILL");
        doc.setName("Khata / Bill Image: " + originalName);
        doc.setRequiredFor("Smart Khata OCR");
        doc.setStatus(DocumentStatus.UPLOADED);
        doc.setFileName(originalName);
        doc.setStoredPath(targetPath.toString());
        doc.setContentType(imageFile.getContentType() != null ? imageFile.getContentType() : "image/jpeg");
        doc.setFileSize(imageFile.getSize());
        doc.setUploadedAt(LocalDate.now());

        return uploadedDocumentRepository.save(doc);
    }

    public UploadedDocument getOwnedDocument(BusinessProfile business, Long docId) {
        return uploadedDocumentRepository.findByIdAndBusinessId(docId, business.getId())
                .orElseThrow(() -> new IllegalArgumentException("Document not found."));
    }

    public Resource loadDocumentResource(UploadedDocument doc) throws IOException {
        if (doc.getStoredPath() == null || doc.getStoredPath().isBlank()) {
            throw new IllegalArgumentException("No stored file attached to this document record.");
        }
        Path filePath = Paths.get(doc.getStoredPath()).toAbsolutePath().normalize();
        if (!filePath.startsWith(uploadRoot) || !Files.exists(filePath)) {
            throw new IllegalArgumentException("Stored file could not be located on disk.");
        }
        return new UrlResource(filePath.toUri());
    }

    public long countMissingDocuments(List<UploadedDocument> docs) {
        return docs.stream().filter(d -> d.getStatus() != DocumentStatus.UPLOADED).count();
    }

    @Transactional
    public GapCloserReport recordGapAudit(
            BusinessProfile business,
            List<UploadedDocument> docs,
            int duplicateCount,
            long unconfirmedCount
    ) {
        List<String> missingNames = docs.stream()
                .filter(d -> d.getStatus() != DocumentStatus.UPLOADED)
                .map(UploadedDocument::getName)
                .toList();

        GapCloserReport report = new GapCloserReport();
        report.setUser(business.getUser());
        report.setBusiness(business);
        report.setReportType("GAP_AUDIT");
        report.setMissingDocsCount(missingNames.size());
        report.setDuplicateTxCount(duplicateCount);
        report.setUnconfirmedTxCount((int) unconfirmedCount);
        try {
            report.setChecklistJson(objectMapper.writeValueAsString(missingNames));
        } catch (Exception e) {
            report.setChecklistJson("[]");
        }

        GapCloserReport saved = gapCloserReportRepository.save(report);
        agentLogService.log(business, "Application Gap-Closer Agent", "GAP_AUDIT",
                String.format("Audited application pack: %d missing docs, %d duplicates, %d unconfirmed entries.",
                        missingNames.size(), duplicateCount, unconfirmedCount), false);
        return saved;
    }

    public List<GapCloserReport> getGapReports(Long businessId) {
        return gapCloserReportRepository.findTop15ByBusinessIdOrderByCreatedAtDesc(businessId);
    }
}
