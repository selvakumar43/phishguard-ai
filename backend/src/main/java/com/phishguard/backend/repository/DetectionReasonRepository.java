package com.phishguard.backend.repository;

import com.phishguard.backend.model.DetectionReason;
import com.phishguard.backend.model.EmailAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DetectionReasonRepository extends JpaRepository<DetectionReason, Long> {
    List<DetectionReason> findByAnalysis(EmailAnalysis analysis);
}
