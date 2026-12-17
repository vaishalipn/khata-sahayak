package com.khatasahayak.repository;

import com.khatasahayak.entity.SchemeEvaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SchemeEvaluationRepository extends JpaRepository<SchemeEvaluation, Long> {
    List<SchemeEvaluation> findByBusinessIdOrderByIdAsc(Long businessId);
    Optional<SchemeEvaluation> findByBusinessIdAndSchemeId(Long businessId, Long schemeId);
}
