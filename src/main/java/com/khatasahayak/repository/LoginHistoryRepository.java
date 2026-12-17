package com.khatasahayak.repository;

import com.khatasahayak.entity.LoginHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface LoginHistoryRepository extends JpaRepository<LoginHistory, Long> {
    List<LoginHistory> findAllByOrderByLoginDateDescLoginTimeDesc();
    List<LoginHistory> findTop20ByUserIdOrderByLoginDateDescLoginTimeDesc(Long userId);
    Optional<LoginHistory> findFirstBySessionIdAndLogoutTimeIsNullOrderByCreatedAtDesc(String sessionId);
    Optional<LoginHistory> findFirstByEmailAndLogoutTimeIsNullOrderByCreatedAtDesc(String email);
}
