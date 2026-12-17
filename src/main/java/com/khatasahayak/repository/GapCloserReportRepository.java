package com.khatasahayak.repository;

import com.khatasahayak.entity.GapCloserReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GapCloserReportRepository extends JpaRepository<GapCloserReport, Long> {
    List<GapCloserReport> findTop15ByBusinessIdOrderByCreatedAtDesc(Long businessId);
}
