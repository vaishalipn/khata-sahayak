package com.khatasahayak.repository;

import com.khatasahayak.entity.LedgerEntry;
import com.khatasahayak.model.LedgerCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface LedgerEntryRepository extends JpaRepository<LedgerEntry, Long> {
    List<LedgerEntry> findByBusinessIdOrderByEntryDateDescIdDesc(Long businessId);
    List<LedgerEntry> findByBusinessIdOrderByEntryDateAscIdAsc(Long businessId);
    List<LedgerEntry> findByBusinessIdAndCategoryOrderByEntryDateDesc(Long businessId, LedgerCategory category);
    Optional<LedgerEntry> findByIdAndBusinessId(Long id, Long businessId);

    @Query("SELECT l FROM LedgerEntry l WHERE l.business.id = :businessId " +
           "AND (:category IS NULL OR l.category = :category) " +
           "AND (:keyword IS NULL OR LOWER(l.description) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "     OR LOWER(l.customerName) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "     OR LOWER(COALESCE(l.billNumber, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "ORDER BY l.entryDate DESC, l.id DESC")
    List<LedgerEntry> searchEntries(
            @Param("businessId") Long businessId,
            @Param("category") LedgerCategory category,
            @Param("keyword") String keyword
    );
}
