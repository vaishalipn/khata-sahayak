package com.khatasahayak.repository;

import com.khatasahayak.entity.OcrExtraction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface OcrExtractionRepository extends JpaRepository<OcrExtraction, Long> {
    List<OcrExtraction> findTop15ByBusinessIdOrderByCreatedAtDesc(Long businessId);
    Optional<OcrExtraction> findByIdAndBusinessId(Long id, Long businessId);
}
