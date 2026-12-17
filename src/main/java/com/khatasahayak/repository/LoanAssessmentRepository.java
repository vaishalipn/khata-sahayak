package com.khatasahayak.repository;

import com.khatasahayak.entity.LoanAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LoanAssessmentRepository extends JpaRepository<LoanAssessment, Long> {
    List<LoanAssessment> findTop10ByBusinessIdOrderByAssessedAtDesc(Long businessId);
}
