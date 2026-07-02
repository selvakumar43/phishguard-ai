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
public class HistoryResponse {
    private List<HistoryItemDto> content;
    private int totalPages;
    private long totalElements;
    private int currentPage;
    private int pageSize;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class HistoryItemDto {
        private Long id;
        private String sender;
        private String subject;
        private Integer riskScore;
        private String prediction;
        private LocalDateTime createdAt;
    }
}
