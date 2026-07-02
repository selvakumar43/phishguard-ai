package com.phishguard.backend.controller;

import com.phishguard.backend.dto.*;
import com.phishguard.backend.model.EmailAnalysis;
import com.phishguard.backend.service.AnalysisEngine;
import com.phishguard.backend.service.AnalysisService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/analysis")
public class AnalysisController {

    private final AnalysisEngine analysisEngine;
    private final AnalysisService analysisService;

    public AnalysisController(AnalysisEngine analysisEngine, AnalysisService analysisService) {
        this.analysisEngine = analysisEngine;
        this.analysisService = analysisService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyzeText(@RequestBody Map<String, String> request, Principal principal) {
        String text = request.get("text");
        if (text == null || text.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Email content is required"));
        }

        AnalysisResult result = analysisEngine.analyzeRawText(text);
        
        // If logged in, save to database
        if (principal != null) {
            EmailAnalysis saved = analysisService.saveAnalysis(result, principal.getName());
            return ResponseEntity.ok(convertToDetailResponse(saved, result));
        }

        // For guest users, return the result without saving
        return ResponseEntity.ok(convertToDetailResponseForGuest(result));
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file, Principal principal) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("File is empty"));
        }

        AnalysisResult result;
        String fileName = file.getOriginalFilename();
        if (fileName != null && fileName.toLowerCase().endsWith(".eml")) {
            result = analysisEngine.analyzeEmlFile(file);
        } else {
            // Treat as txt
            try {
                String content = new String(file.getBytes());
                result = analysisEngine.analyzeRawText(content);
            } catch (Exception e) {
                return ResponseEntity.badRequest().body(new MessageResponse("Failed to read file contents"));
            }
        }

        if (principal != null) {
            EmailAnalysis saved = analysisService.saveAnalysis(result, principal.getName());
            return ResponseEntity.ok(convertToDetailResponse(saved, result));
        }

        return ResponseEntity.ok(convertToDetailResponseForGuest(result));
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory(
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size,
            Principal principal) {
        
        if (principal == null) {
            return ResponseEntity.status(401).body(new MessageResponse("Unauthorized: Login required for history"));
        }

        HistoryResponse history = analysisService.getHistory(principal.getName(), search, page, size);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getDetails(@PathVariable("id") Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body(new MessageResponse("Unauthorized: Login required"));
        }

        try {
            AnalysisDetailResponse details = analysisService.getAnalysisDetails(id, principal.getName());
            return ResponseEntity.ok(details);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAnalysis(@PathVariable("id") Long id, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body(new MessageResponse("Unauthorized: Login required"));
        }

        try {
            analysisService.deleteAnalysis(id, principal.getName());
            return ResponseEntity.ok(new MessageResponse("Record deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    private AnalysisDetailResponse convertToDetailResponse(EmailAnalysis saved, AnalysisResult result) {
        return AnalysisDetailResponse.builder()
                .id(saved.getId())
                .sender(saved.getSender())
                .subject(saved.getSubject())
                .body(saved.getBody())
                .riskScore(saved.getRiskScore())
                .prediction(saved.getPrediction())
                .createdAt(saved.getCreatedAt())
                .reasons(result.getReasons().stream()
                        .map(r -> new AnalysisDetailResponse.ReasonDto(r.getReason(), r.getSeverity()))
                        .collect(java.util.stream.Collectors.toList()))
                .urls(result.getUrls().stream()
                        .map(u -> new AnalysisDetailResponse.UrlDto(u.getUrl(), u.getSuspicious()))
                        .collect(java.util.stream.Collectors.toList()))
                .build();
    }

    private AnalysisDetailResponse convertToDetailResponseForGuest(AnalysisResult result) {
        return AnalysisDetailResponse.builder()
                .id(null)
                .sender(result.getSender())
                .subject(result.getSubject())
                .body(result.getBody())
                .riskScore(result.getRiskScore())
                .prediction(result.getPrediction())
                .createdAt(java.time.LocalDateTime.now())
                .reasons(result.getReasons().stream()
                        .map(r -> new AnalysisDetailResponse.ReasonDto(r.getReason(), r.getSeverity()))
                        .collect(java.util.stream.Collectors.toList()))
                .urls(result.getUrls().stream()
                        .map(u -> new AnalysisDetailResponse.UrlDto(u.getUrl(), u.getSuspicious()))
                        .collect(java.util.stream.Collectors.toList()))
                .build();
    }
}
