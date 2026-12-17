package com.khatasahayak.repository;

import com.khatasahayak.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findTop30ByBusinessIdOrderByCreatedAtDescIdDesc(Long businessId);
}
