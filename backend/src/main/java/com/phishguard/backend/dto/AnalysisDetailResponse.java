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
public class AnalysisDetailResponse {
    private Long id;
    private String sender;
    private String subject;
    private String body;
    private Integer riskScore;
    private String prediction;
    private LocalDateTime createdAt;
    private List<ReasonDto> reasons;
    private List<UrlDto> urls;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReasonDto {
        private String reason;
        private String severity;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UrlDto {
        private String url;
        private Boolean suspicious;
    }
}
