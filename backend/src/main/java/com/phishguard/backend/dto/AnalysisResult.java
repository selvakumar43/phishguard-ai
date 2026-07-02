package com.phishguard.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalysisResult {
    private String sender;
    private String subject;
    private String body;
    private Integer riskScore;
    private String prediction; // Safe, Suspicious, Phishing
    private List<ReasonDto> reasons;
    private List<UrlDto> urls;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReasonDto {
        private String reason;
        private String severity; // Low, Medium, High
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UrlDto {
        private String url;
        private Boolean suspicious;
    }
}
