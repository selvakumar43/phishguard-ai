package com.phishguard.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "email_analysis")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmailAnalysis {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    private String sender;
    private String subject;

    @Column(columnDefinition = "TEXT")
    private String body;

    @Column(name = "risk_score")
    private Integer riskScore;

    private String prediction; // 'Safe', 'Suspicious', 'Phishing'

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
