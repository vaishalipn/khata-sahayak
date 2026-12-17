package com.khatasahayak.repository;

import com.khatasahayak.entity.GovernmentScheme;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface GovernmentSchemeRepository extends JpaRepository<GovernmentScheme, Long> {
    Optional<GovernmentScheme> findBySchemeCode(String schemeCode);
}
