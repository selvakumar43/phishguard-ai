package com.phishguard.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsResponse {
    private long totalAnalyzed;
    private long safeCount;
    private long suspiciousCount;
    private long phishingCount;
    private long highRiskCount;
    private List<RecentAnalysisDto> recentAnalyses;
    private List<DailyStatDto> dailyStats;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RecentAnalysisDto {
        private Long id;
        private String sender;
        private String subject;
        private Integer riskScore;
        private String prediction;
        private LocalDateTime createdAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DailyStatDto {
        private String date; // "YYYY-MM-DD" or similar
        private long safe;
        private long suspicious;
        private long phishing;
    }
}
