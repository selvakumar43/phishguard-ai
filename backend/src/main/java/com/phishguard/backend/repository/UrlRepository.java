package com.phishguard.backend.repository;

import com.phishguard.backend.model.EmailAnalysis;
import com.phishguard.backend.model.Url;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UrlRepository extends JpaRepository<Url, Long> {
    List<Url> findByAnalysis(EmailAnalysis analysis);
}
