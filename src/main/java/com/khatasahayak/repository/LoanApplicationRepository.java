package com.khatasahayak.repository;

import com.khatasahayak.entity.LoanApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface LoanApplicationRepository extends JpaRepository<LoanApplication, Long> {
    Optional<LoanApplication> findFirstByBusinessIdOrderByIdDesc(Long businessId);
}
