package com.phishguard.backend.service;

import com.phishguard.backend.dto.AnalysisResult;
import jakarta.mail.BodyPart;
import jakarta.mail.Multipart;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.net.URI;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AnalysisEngine {

    private static final List<String> FREE_EMAIL_DOMAINS = Arrays.asList(
            "gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "aol.com", "mail.com", "yandex.com", "zoho.com"
    );

    private static final List<String> SUSPICIOUS_TLDS = Arrays.asList(
            ".xyz", ".top", ".club", ".info", ".work", ".click", ".link", ".zip", ".gq", ".ml", ".cf", ".tk", ".fit"
    );

    private static final List<String> POPULAR_BRANDS = Arrays.asList(
            "paypal", "microsoft", "netflix", "amazon", "apple", "chase", "bankofamerica", "google", "facebook", "instagram", "linkedin",
            "twitter", "zoom", "fedex", "ups", "dhl", "wellsfargo", "citibank", "steam", "adobe", "dropbox", "salesforce"
    );

    private static final Map<String, String> OFFICIAL_DOMAINS = Map.ofEntries(
            Map.entry("paypal", "paypal.com"),
            Map.entry("microsoft", "microsoft.com"),
            Map.entry("netflix", "netflix.com"),
            Map.entry("amazon", "amazon.com"),
            Map.entry("apple", "apple.com"),
            Map.entry("chase", "chase.com"),
            Map.entry("bankofamerica", "bankofamerica.com"),
            Map.entry("google", "google.com"),
            Map.entry("facebook", "facebook.com"),
            Map.entry("instagram", "instagram.com"),
            Map.entry("linkedin", "linkedin.com"),
            Map.entry("twitter", "twitter.com"),
            Map.entry("zoom", "zoom.us"),
            Map.entry("fedex", "fedex.com"),
            Map.entry("ups", "ups.com"),
            Map.entry("dhl", "dhl.com"),
            Map.entry("wellsfargo", "wellsfargo.com"),
            Map.entry("citibank", "citi.com"),
            Map.entry("steam", "steampowered.com"),
            Map.entry("adobe", "adobe.com"),
            Map.entry("dropbox", "dropbox.com"),
            Map.entry("salesforce", "salesforce.com")
    );

    private static final List<String> URGENT_KEYWORDS = Arrays.asList(
            "urgent", "immediate action", "suspend", "block", "verify your account", "action required", 
            "security alert", "password reset", "unauthorized login", "click here", "update payment", "terminate",
            "important notification", "restricted", "verify now", "click below", "claim refund", "reactivate", 
            "unusual activity", "locked", "confirm identity"
    );

    private static final List<String> CREDENTIAL_KEYWORDS = Arrays.asList(
            "password", "otp", "one-time password", "pincode", "credentials", "login details", 
            "security code", "social security number", "ssn", "verify identity", "credit card", "cvv",
            "verify password", "provide your credentials", "update login info", "restore access", "pin number",
            "routing number", "card number", "expiration date", "security questions", "passcode"
    );

    private static final List<String> SHORTENER_DOMAINS = Arrays.asList(
            "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "rebrand.ly"
    );

    private static final List<String> DANGEROUS_ATTACHMENTS = Arrays.asList(
            ".exe", ".scr", ".bat", ".js", ".vbs", ".jar", ".docm", ".xlsm", ".zip", ".rar", ".exe.zip"
    );

    public AnalysisResult analyzeRawText(String text) {
        String sender = "Unknown Sender";
        String subject = "No Subject";
        String body = text;

        // Try to parse basic "From:" and "Subject:" headers from raw text if pasted as-is
        String[] lines = text.split("\\r?\\n");
        StringBuilder cleanBody = new StringBuilder();
        boolean headersParsed = false;
        
        for (String line : lines) {
            if (line.toLowerCase().startsWith("from:")) {
                sender = line.substring(5).trim();
                headersParsed = true;
            } else if (line.toLowerCase().startsWith("subject:")) {
                subject = line.substring(8).trim();
                headersParsed = true;
            } else if (line.toLowerCase().startsWith("to:") || line.toLowerCase().startsWith("date:")) {
                // skip header lines
                headersParsed = true;
            } else {
                cleanBody.append(line).append("\n");
            }
        }

        if (headersParsed) {
            body = cleanBody.toString().trim();
        }

        return performAnalysis(sender, subject, body, new ArrayList<>());
    }

    public AnalysisResult analyzeEmlFile(MultipartFile file) {
        try (InputStream is = new ByteArrayInputStream(file.getBytes())) {
            MimeMessage message = new MimeMessage(Session.getDefaultInstance(new Properties()), is);
            
            String sender = message.getFrom() != null && message.getFrom().length > 0 
                    ? message.getFrom()[0].toString() 
                    : "Unknown Sender";
            String subject = message.getSubject() != null ? message.getSubject() : "No Subject";
            
            // Extract body text and attachments
            List<String> attachments = new ArrayList<>();
            String body = extractBodyAndAttachments(message, attachments);
            
            return performAnalysis(sender, subject, body, attachments);
        } catch (Exception e) {
            return analyzeRawText("Failed to parse EML file: " + e.getMessage());
        }
    }

    private String extractBodyAndAttachments(jakarta.mail.Part part, List<String> attachments) throws Exception {
        if (part.isMimeType("text/plain")) {
            return (String) part.getContent();
        } else if (part.isMimeType("text/html")) {
            return (String) part.getContent();
        } else if (part.isMimeType("multipart/*")) {
            Multipart multipart = (Multipart) part.getContent();
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < multipart.getCount(); i++) {
                BodyPart bodyPart = multipart.getBodyPart(i);
                
                // Check if it's an attachment
                String disposition = bodyPart.getDisposition();
                String fileName = bodyPart.getFileName();
                if (fileName != null && (jakarta.mail.Part.ATTACHMENT.equalsIgnoreCase(disposition) || jakarta.mail.Part.INLINE.equalsIgnoreCase(disposition))) {
                    attachments.add(fileName);
                } else {
                    String partContent = extractBodyAndAttachments(bodyPart, attachments);
                    if (partContent != null) {
                        sb.append(partContent).append("\n");
                    }
                }
            }
            return sb.toString();
        }
        return "";
    }

    private AnalysisResult performAnalysis(String sender, String subject, String body, List<String> attachments) {
        List<AnalysisResult.ReasonDto> reasons = new ArrayList<>();
        List<AnalysisResult.UrlDto> urlDtos = new ArrayList<>();
        int riskScore = 0;

        // 1. Sender Analysis
        String senderEmail = extractEmail(sender).toLowerCase();
        String senderDomain = extractDomain(senderEmail);
        String senderName = extractName(sender).toLowerCase();

        boolean senderSpoofed = false;
        
        // Check popular brands
        for (String brand : POPULAR_BRANDS) {
            if (senderEmail.contains(brand) || senderName.contains(brand)) {
                String officialDomain = OFFICIAL_DOMAINS.get(brand);
                if (officialDomain != null && !senderDomain.equals(officialDomain)) {
                    senderSpoofed = true;
                    reasons.add(new AnalysisResult.ReasonDto(
                            "Sender claims to represent '" + brand + "' but email domain (" + senderDomain + ") is not the official '" + officialDomain + "' domain.", 
                            "High"
                    ));
                    riskScore += 25;
                    break;
                }
            }
        }

        // Check lookalike domains or free email spoofing
        if (!senderSpoofed) {
            boolean isFreeEmail = FREE_EMAIL_DOMAINS.contains(senderDomain);
            boolean isBrandMentioned = false;
            for (String brand : POPULAR_BRANDS) {
                if (senderName.contains(brand)) {
                    isBrandMentioned = true;
                    break;
                }
            }
            if (isFreeEmail && isBrandMentioned) {
                reasons.add(new AnalysisResult.ReasonDto(
                        "Official brand name mentioned in Sender Name, but email is sent from a free provider (" + senderEmail + ").", 
                        "High"
                ));
                riskScore += 20;
            }
        }

        // Check for suspicious top-level domains (TLDs) commonly used by scammers
        if (!senderSpoofed) {
            for (String tld : SUSPICIOUS_TLDS) {
                if (senderDomain.endsWith(tld)) {
                    reasons.add(new AnalysisResult.ReasonDto(
                            "Sender domain ends with a suspicious top-level domain (" + tld + ") often used in phishing attacks.", 
                            "Medium"
                    ));
                    riskScore += 15;
                    break;
                }
            }
        }

        // 2. Subject & Body Keyword Analysis
        int urgentMatchCount = 0;
        List<String> matchedUrgent = new ArrayList<>();
        for (String kw : URGENT_KEYWORDS) {
            if (containsKeyword(subject, kw) || containsKeyword(body, kw)) {
                urgentMatchCount++;
                matchedUrgent.add(kw);
            }
        }
        if (urgentMatchCount > 0) {
            reasons.add(new AnalysisResult.ReasonDto(
                    "Urgency/Threat indicators found in the text (e.g. " + String.join(", ", matchedUrgent) + ").", 
                    "Medium"
            ));
            riskScore += Math.min(25, urgentMatchCount * 10);
        }

        int credentialMatchCount = 0;
        List<String> matchedCredentials = new ArrayList<>();
        for (String kw : CREDENTIAL_KEYWORDS) {
            if (containsKeyword(subject, kw) || containsKeyword(body, kw)) {
                credentialMatchCount++;
                matchedCredentials.add(kw);
            }
        }
        if (credentialMatchCount > 0) {
            reasons.add(new AnalysisResult.ReasonDto(
                    "Request for sensitive authentication details found (e.g. " + String.join(", ", matchedCredentials) + ").", 
                    "High"
            ));
            riskScore += 20;
        }

        // 3. Extracted URL Analysis
        List<String> extractedUrls = findUrls(body);
        int suspiciousUrlsCount = 0;
        for (String urlStr : extractedUrls) {
            boolean isSuspicious = false;
            String reasonText = "";

            // Parse URL
            String domain = extractDomainFromUrl(urlStr).toLowerCase();

            // Rule 3a: IP-based domain
            if (isIpAddress(domain)) {
                isSuspicious = true;
                reasonText = "URL uses a numerical IP address instead of a domain name (" + urlStr + ").";
                riskScore += 25;
            }

            // Rule 3b: Shortened URL
            if (!isSuspicious) {
                for (String shortener : SHORTENER_DOMAINS) {
                    if (domain.equals(shortener) || domain.endsWith("." + shortener)) {
                        isSuspicious = true;
                        reasonText = "Uses URL shortener service (" + shortener + ") to mask the destination.";
                        riskScore += 15;
                        break;
                    }
                }
            }

            // Rule 3c: Mismatched / Spoofed Brand in URL domain
            if (!isSuspicious) {
                for (String brand : POPULAR_BRANDS) {
                    if (domain.contains(brand)) {
                        String officialDomain = OFFICIAL_DOMAINS.get(brand);
                        if (officialDomain != null && !domain.equals(officialDomain) && !domain.endsWith("." + officialDomain)) {
                            isSuspicious = true;
                            reasonText = "URL contains brand name '" + brand + "' but domain (" + domain + ") is not the official domain.";
                            riskScore += 20;
                            break;
                        }
                    }
                }
            }

            // Rule 3d: Insecure HTTP protocol / Lack of HTTPS (Only HTTPS is considered secure)
            if (!isSuspicious && !urlStr.toLowerCase().startsWith("https://")) {
                isSuspicious = true;
                reasonText = "URL uses insecure HTTP protocol or lacks SSL/TLS encryption (" + urlStr + "). Only HTTPS links are marked secure.";
                riskScore += 15;
            }

            if (isSuspicious) {
                suspiciousUrlsCount++;
                reasons.add(new AnalysisResult.ReasonDto(reasonText, "High"));
            }

            urlDtos.add(new AnalysisResult.UrlDto(urlStr, isSuspicious));
        }

        // 4. Attachments Analysis
        // EML parsed attachments
        for (String att : attachments) {
            boolean dangerous = false;
            for (String ext : DANGEROUS_ATTACHMENTS) {
                if (att.toLowerCase().endsWith(ext)) {
                    dangerous = true;
                    break;
                }
            }
            if (dangerous) {
                reasons.add(new AnalysisResult.ReasonDto(
                        "Dangerous file attachment found: " + att, 
                        "High"
                ));
                riskScore += 25;
            }
            
            // Check for double extension on dangerous attachments (e.g. document.pdf.exe)
            String nameLower = att.toLowerCase();
            for (String ext : DANGEROUS_ATTACHMENTS) {
                if (nameLower.endsWith(ext)) {
                    String withoutExt = nameLower.substring(0, nameLower.length() - ext.length());
                    if (withoutExt.matches(".*\\.[a-z0-9]{2,4}$")) {
                        reasons.add(new AnalysisResult.ReasonDto(
                                "Attachment has a suspicious double extension (" + att + ") which may mask its true file type.", 
                                "High"
                        ));
                        riskScore += 20;
                        break;
                    }
                }
            }
        }
        
        // Scan text body for mentioned attachments if any
        if (attachments.isEmpty()) {
            for (String ext : DANGEROUS_ATTACHMENTS) {
                if (body.toLowerCase().contains(ext)) {
                    reasons.add(new AnalysisResult.ReasonDto(
                            "Executable file extension referenced in email body (" + ext + ").", 
                            "Medium"
                    ));
                    riskScore += 15;
                    break;
                }
            }
        }

        // Cap Risk Score at 100
        riskScore = Math.min(100, riskScore);

        // Classification
        String prediction;
        if (riskScore <= 30) {
            prediction = "Safe";
        } else if (riskScore <= 69) {
            prediction = "Suspicious";
        } else {
            prediction = "Phishing";
        }

        // If risk score is 0 but we classified it safe, let's add a safe indicator
        if (reasons.isEmpty()) {
            reasons.add(new AnalysisResult.ReasonDto("No security risk indicators detected in this email.", "Low"));
        }

        return AnalysisResult.builder()
                .sender(sender)
                .subject(subject)
                .body(body)
                .riskScore(riskScore)
                .prediction(prediction)
                .reasons(reasons)
                .urls(urlDtos)
                .build();
    }

    private String extractEmail(String sender) {
        if (sender == null) return "";
        Pattern emailPattern = Pattern.compile("([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,6})");
        Matcher matcher = emailPattern.matcher(sender);
        if (matcher.find()) {
            return matcher.group(1);
        }
        return sender.trim();
    }

    private String extractDomain(String email) {
        int index = email.indexOf('@');
        if (index != -1) {
            return email.substring(index + 1).trim();
        }
        return email;
    }

    private String extractName(String sender) {
        int index = sender.indexOf('<');
        if (index != -1) {
            return sender.substring(0, index).replace("\"", "").trim();
        }
        return sender.trim();
    }

    private boolean containsKeyword(String source, String keyword) {
        if (source == null) return false;
        return source.toLowerCase().contains(keyword.toLowerCase());
    }

    private List<String> findUrls(String text) {
        List<String> links = new ArrayList<>();
        if (text == null) return links;
        // Basic url matching pattern
        Pattern urlPattern = Pattern.compile("(?i)\\b((?:https?://|www\\d{0,3}[.]|[a-z0-9.\\-]+[.][a-z]{2,4}/)(?:[^\\s()<>]+|\\(([^\\s()<>]+|(\\([^\\s()<>]+\\)))*\\))+(?:\\(([^\\s()<>]+|(\\([^\\s()<>]+\\)))*\\)|[^\\s`!()\\[\\]{};:'\".,<>?«»“”‘’]))");
        Matcher matcher = urlPattern.matcher(text);
        while (matcher.find()) {
            String url = matcher.group();
            // deduplicate
            if (!links.contains(url)) {
                links.add(url);
            }
        }
        return links;
    }

    private String extractDomainFromUrl(String urlStr) {
        try {
            String formatUrl = urlStr;
            if (!formatUrl.startsWith("http://") && !formatUrl.startsWith("https://")) {
                formatUrl = "http://" + formatUrl;
            }
            URI uri = new URI(formatUrl);
            String host = uri.getHost();
            return host != null ? host : "";
        } catch (Exception e) {
            return urlStr;
        }
    }

    private boolean isIpAddress(String domain) {
        Pattern ipPattern = Pattern.compile("^\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}$");
        return ipPattern.matcher(domain).matches();
    }
}
