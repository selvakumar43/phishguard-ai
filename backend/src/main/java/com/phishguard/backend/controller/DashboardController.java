package com.phishguard.backend.controller;

import com.phishguard.backend.dto.DashboardStatsResponse;
import com.phishguard.backend.dto.MessageResponse;
import com.phishguard.backend.service.AnalysisService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.security.Principal;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final AnalysisService analysisService;

    public DashboardController(AnalysisService analysisService) {
        this.analysisService = analysisService;
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body(new MessageResponse("Unauthorized: Login required"));
        }

        try {
            DashboardStatsResponse stats = analysisService.getDashboardStats(principal.getName());
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
}
