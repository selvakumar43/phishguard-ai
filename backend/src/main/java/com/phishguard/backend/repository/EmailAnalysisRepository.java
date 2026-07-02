package com.phishguard.backend.repository;

import com.phishguard.backend.model.EmailAnalysis;
import com.phishguard.backend.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EmailAnalysisRepository extends JpaRepository<EmailAnalysis, Long> {
    List<EmailAnalysis> findByUserOrderByCreatedAtDesc(User user);
    
    List<EmailAnalysis> findTop5ByUserOrderByCreatedAtDesc(User user);
    
    long countByUser(User user);
    
    long countByUserAndPrediction(User user, String prediction);
    
    @Query("SELECT COUNT(e) FROM EmailAnalysis e WHERE e.user = :user AND e.riskScore >= :minScore")
    long countHighRisk(@Param("user") User user, @Param("minScore") Integer minScore);
    
    List<EmailAnalysis> findByUserAndCreatedAtAfterOrderByCreatedAtAsc(User user, LocalDateTime start);

    // Dynamic search with pagination
    @Query("SELECT e FROM EmailAnalysis e WHERE e.user = :user AND " +
           "(LOWER(e.sender) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(e.subject) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(e.prediction) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<EmailAnalysis> searchByUser(@Param("user") User user, @Param("search") String search, Pageable pageable);

    Page<EmailAnalysis> findByUser(User user, Pageable pageable);
}
