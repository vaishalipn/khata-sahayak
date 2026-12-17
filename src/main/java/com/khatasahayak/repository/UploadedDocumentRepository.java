package com.khatasahayak.repository;

import com.khatasahayak.entity.UploadedDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UploadedDocumentRepository extends JpaRepository<UploadedDocument, Long> {
    List<UploadedDocument> findByBusinessIdAndDocCategoryOrderByIdAsc(Long businessId, String docCategory);
    List<UploadedDocument> findByBusinessIdOrderByCreatedAtDesc(Long businessId);
    List<UploadedDocument> findByBusinessIdOrderByIdAsc(Long businessId);
    Optional<UploadedDocument> findByIdAndBusinessId(Long id, Long businessId);
}