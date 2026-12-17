package com.khatasahayak.repository;

import com.khatasahayak.entity.ChatbotHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ChatbotHistoryRepository extends JpaRepository<ChatbotHistory, Long> {
    List<ChatbotHistory> findTop30ByBusinessIdOrderByCreatedAtAsc(Long businessId);
    List<ChatbotHistory> findTop50ByBusinessIdOrderByCreatedAtAsc(Long businessId);
    Optional<ChatbotHistory> findByIdAndBusinessId(Long id, Long businessId);
}
