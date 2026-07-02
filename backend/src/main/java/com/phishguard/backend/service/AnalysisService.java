package com.phishguard.backend.service;

import com.phishguard.backend.dto.*;
import com.phishguard.backend.model.*;
import com.phishguard.backend.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalysisService {

    private final UserRepository userRepository;
    private final EmailAnalysisRepository emailAnalysisRepository;
    private final UrlRepository urlRepository;
    private final DetectionReasonRepository detectionReasonRepository;

    public AnalysisService(UserRepository userRepository, EmailAnalysisRepository emailAnalysisRepository,
                           UrlRepository urlRepository, DetectionReasonRepository detectionReasonRepository) {
        this.userRepository = userRepository;
        this.emailAnalysisRepository = emailAnalysisRepository;
        this.urlRepository = urlRepository;
        this.detectionReasonRepository = detectionReasonRepository;
    }

    @Transactional
    public EmailAnalysis saveAnalysis(AnalysisResult result, String userEmail) {
        User user = null;
        if (userEmail != null) {
            user = userRepository.findByEmail(userEmail).orElse(null);
        }

        EmailAnalysis analysis = EmailAnalysis.builder()
                .user(user)
                .sender(result.getSender())
                .subject(result.getSubject())
                .body(result.getBody())
                .riskScore(result.getRiskScore())
                .prediction(result.getPrediction())
                .build();

        final EmailAnalysis savedAnalysis = emailAnalysisRepository.save(analysis);

        if (result.getUrls() != null) {
            List<Url> urls = result.getUrls().stream()
                    .map(u -> Url.builder()
                            .analysis(savedAnalysis)
                            .url(u.getUrl())
                            .suspicious(u.getSuspicious())
                            .build())
                    .collect(Collectors.toList());
            urlRepository.saveAll(urls);
        }

        if (result.getReasons() != null) {
            List<DetectionReason> reasons = result.getReasons().stream()
                    .map(r -> DetectionReason.builder()
                            .analysis(savedAnalysis)
                            .reason(r.getReason())
                            .severity(r.getSeverity())
                            .build())
                    .collect(Collectors.toList());
            detectionReasonRepository.saveAll(reasons);
        }

        return savedAnalysis;
    }

    @Transactional(readOnly = true)
    public HistoryResponse getHistory(String userEmail, String search, int page, int size) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<EmailAnalysis> resultPage;

        if (search != null && !search.trim().isEmpty()) {
            resultPage = emailAnalysisRepository.searchByUser(user, search.trim(), pageable);
        } else {
            resultPage = emailAnalysisRepository.findByUser(user, pageable);
        }

        List<HistoryResponse.HistoryItemDto> content = resultPage.getContent().stream()
                .map(e -> HistoryResponse.HistoryItemDto.builder()
                        .id(e.getId())
                        .sender(e.getSender())
                        .subject(e.getSubject())
                        .riskScore(e.getRiskScore())
                        .prediction(e.getPrediction())
                        .createdAt(e.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        return HistoryResponse.builder()
                .content(content)
                .totalPages(resultPage.getTotalPages())
                .totalElements(resultPage.getTotalElements())
                .currentPage(resultPage.getNumber())
                .pageSize(resultPage.getSize())
                .build();
    }

    @Transactional(readOnly = true)
    public AnalysisDetailResponse getAnalysisDetails(Long id, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        EmailAnalysis analysis = emailAnalysisRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Analysis record not found"));

        // Verify ownership
        if (analysis.getUser() == null || !analysis.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied: unauthorized access to analysis record");
        }

        List<Url> urls = urlRepository.findByAnalysis(analysis);
        List<DetectionReason> reasons = detectionReasonRepository.findByAnalysis(analysis);

        return AnalysisDetailResponse.builder()
                .id(analysis.getId())
                .sender(analysis.getSender())
                .subject(analysis.getSubject())
                .body(analysis.getBody())
                .riskScore(analysis.getRiskScore())
                .prediction(analysis.getPrediction())
                .createdAt(analysis.getCreatedAt())
                .reasons(reasons.stream()
                        .map(r -> new AnalysisDetailResponse.ReasonDto(r.getReason(), r.getSeverity()))
                        .collect(Collectors.toList()))
                .urls(urls.stream()
                        .map(u -> new AnalysisDetailResponse.UrlDto(u.getUrl(), u.getSuspicious()))
                        .collect(Collectors.toList()))
                .build();
    }

    @Transactional
    public void deleteAnalysis(Long id, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        EmailAnalysis analysis = emailAnalysisRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Analysis record not found"));

        if (analysis.getUser() == null || !analysis.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied: unauthorized access to analysis record");
        }

        emailAnalysisRepository.delete(analysis);
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        long total = emailAnalysisRepository.countByUser(user);
        long safe = emailAnalysisRepository.countByUserAndPrediction(user, "Safe");
        long suspicious = emailAnalysisRepository.countByUserAndPrediction(user, "Suspicious");
        long phishing = emailAnalysisRepository.countByUserAndPrediction(user, "Phishing");
        long highRisk = emailAnalysisRepository.countHighRisk(user, 70);

        List<EmailAnalysis> recentRaw = emailAnalysisRepository.findTop5ByUserOrderByCreatedAtDesc(user);
        List<DashboardStatsResponse.RecentAnalysisDto> recent = recentRaw.stream()
                .map(e -> DashboardStatsResponse.RecentAnalysisDto.builder()
                        .id(e.getId())
                        .sender(e.getSender())
                        .subject(e.getSubject())
                        .riskScore(e.getRiskScore())
                        .prediction(e.getPrediction())
                        .createdAt(e.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        // Daily stats for the last 7 days
        LocalDateTime startOfWeek = LocalDate.now().minusDays(6).atStartOfDay();
        List<EmailAnalysis> last7DaysData = emailAnalysisRepository.findByUserAndCreatedAtAfterOrderByCreatedAtAsc(user, startOfWeek);

        // Group by Date and Prediction
        Map<String, Map<String, Long>> groupedData = new LinkedHashMap<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-day");
        // Using "yyyy-MM-dd" formatting
        DateTimeFormatter outFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        for (int i = 6; i >= 0; i--) {
            String dateStr = LocalDate.now().minusDays(i).format(outFormatter);
            Map<String, Long> predMap = new HashMap<>();
            predMap.put("Safe", 0L);
            predMap.put("Suspicious", 0L);
            predMap.put("Phishing", 0L);
            groupedData.put(dateStr, predMap);
        }

        for (EmailAnalysis analysis : last7DaysData) {
            String dateStr = analysis.getCreatedAt().format(outFormatter);
            if (groupedData.containsKey(dateStr)) {
                Map<String, Long> predMap = groupedData.get(dateStr);
                String pred = analysis.getPrediction();
                predMap.put(pred, predMap.getOrDefault(pred, 0L) + 1);
            }
        }

        List<DashboardStatsResponse.DailyStatDto> dailyStats = groupedData.entrySet().stream()
                .map(entry -> DashboardStatsResponse.DailyStatDto.builder()
                        .date(entry.getKey())
                        .safe(entry.getValue().get("Safe"))
                        .suspicious(entry.getValue().get("Suspicious"))
                        .phishing(entry.getValue().get("Phishing"))
                        .build())
                .collect(Collectors.toList());

        return DashboardStatsResponse.builder()
                .totalAnalyzed(total)
                .safeCount(safe)
                .suspiciousCount(suspicious)
                .phishingCount(phishing)
                .highRiskCount(highRisk)
                .recentAnalyses(recent)
                .dailyStats(dailyStats)
                .build();
    }
}
