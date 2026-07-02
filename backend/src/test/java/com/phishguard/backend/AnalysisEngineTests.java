package com.phishguard.backend;

import com.phishguard.backend.dto.AnalysisResult;
import com.phishguard.backend.service.AnalysisEngine;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class AnalysisEngineTests {

    private AnalysisEngine analysisEngine;

    @BeforeEach
    void setUp() {
        analysisEngine = new AnalysisEngine();
    }

    @Test
    void testSafeEmailAnalysis() {
        String safeEmail = "Subject: Project Update Meeting\n" +
                "From: Team Lead <manager@microsoft.com>\n\n" +
                "Hi Team, just a reminder that our project update meeting is scheduled for tomorrow at 10 AM. " +
                "Please review the slide deck before the meeting. Let me know if you have questions. Thanks!";

        AnalysisResult result = analysisEngine.analyzeRawText(safeEmail);

        assertNotNull(result);
        assertEquals("Safe", result.getPrediction());
        assertTrue(result.getRiskScore() <= 30);
    }

    @Test
    void testPhishingEmailAnalysis() {
        String phishingEmail = "Subject: URGENT: Confirm your PayPal account immediately!\n" +
                "From: PayPal Helpdesk <billing-update@paypal-security-alert.com>\n\n" +
                "Dear customer, we detected an unauthorized login attempt on your account from IP 192.168.4.22. " +
                "For your security, we have temporarily suspended your account. " +
                "Please click here to verify your account immediately: http://paypal-security-alert.com/login. " +
                "You must input your current password and credit card credentials to verify identity. " +
                "Failure to act within 24 hours will result in permanent account termination.";

        AnalysisResult result = analysisEngine.analyzeRawText(phishingEmail);

        assertNotNull(result);
        assertEquals("Phishing", result.getPrediction());
        assertTrue(result.getRiskScore() >= 70);
        assertTrue(result.getReasons().size() > 0);
    }

    @Test
    void testHttpUrlAnalysis_MarkedAsInsecure() {
        String email = "Subject: Plain Text Message\n" +
                "From: Friend <friend@gmail.com>\n\n" +
                "Check out this blog post: http://myblog.com/post/123. It's really cool!";

        AnalysisResult result = analysisEngine.analyzeRawText(email);

        assertNotNull(result);
        // It has an http:// link, so it must detect it and mark it as suspicious/insecure.
        assertTrue(result.getUrls().size() > 0);
        assertTrue(result.getUrls().get(0).getSuspicious());
        assertTrue(result.getReasons().stream()
                .anyMatch(r -> r.getReason().contains("insecure HTTP protocol")));
    }

    @Test
    void testHttpsUrlAnalysis_MarkedAsSecure() {
        String email = "Subject: Secure Link Share\n" +
                "From: Friend <friend@gmail.com>\n\n" +
                "Check out this secure site: https://myblog.com/post/123. It's really cool!";

        AnalysisResult result = analysisEngine.analyzeRawText(email);

        assertNotNull(result);
        // It has a secure https:// link and no phishing indicators, so it should be marked Safe
        assertEquals("Safe", result.getPrediction());
        assertTrue(result.getUrls().size() > 0);
        assertFalse(result.getUrls().get(0).getSuspicious());
    }
}
