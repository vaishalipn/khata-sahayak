package com.khatasahayak.repository;

import com.khatasahayak.entity.FinancialReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FinancialReportRepository extends JpaRepository<FinancialReport, Long> {
    List<FinancialReport> findTop10ByBusinessIdOrderByGeneratedAtDesc(Long businessId);
}
