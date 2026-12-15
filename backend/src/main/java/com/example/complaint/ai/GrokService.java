
package com.example.complaint.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;

@Service
public class GrokService {

    @Value("${xai.api.key:}")
    private String apiKey;

    @Value("${xai.api.url}")
    private String url;

    @Value("${xai.model}")
    private String model;

    private final RestClient http = RestClient.create();
    private final ObjectMapper json = new ObjectMapper();

    public record Analysis(
            String category,
            String priority,
            String department,
            String summary
    ) {}

    public Analysis analyze(String title, String description) {

        if (apiKey == null || apiKey.isBlank()
                || apiKey.equals("YOUR_XAI_API_KEY")) {
            System.err.println("ERROR: xAI API key is missing.");
            return fallback(description);
        }

        try {

            String prompt =
                    "Classify this complaint. Return ONLY valid JSON with keys: " +
                    "category, priority, department, summary. " +

                    "category must be WATER, ELECTRICITY, ROAD, SANITATION, " +
                    "HEALTH, PUBLIC_SAFETY, EDUCATION or OTHER. " +

                    "priority must be LOW, MEDIUM, HIGH or CRITICAL. " +

                    "Department should be a short department name. " +
                    "Summary should be one short sentence. " +
                    "Priority is advisory for admin review. " +

                    "Title: " + title +
                    " Description: " + description;

            Map<String, Object> body = Map.of(

                    "model", model,

                    "messages", List.of(

                            Map.of(
                                    "role", "system",
                                    "content",
                                    "You classify complaints. Return valid JSON only."
                            ),

                            Map.of(
                                    "role", "user",
                                    "content", prompt
                            )
                    ),

                    "response_format",
                    Map.of("type", "json_object")
            );

            String raw = http.post()
                    .uri(url)
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            System.out.println("GROK API RESPONSE: " + raw);

            JsonNode root = json.readTree(raw);

            String content = root
                    .path("choices")
                    .path(0)
                    .path("message")
                    .path("content")
                    .asText();

            if (content == null || content.isBlank()) {
                throw new RuntimeException(
                        "Grok returned empty response."
                );
            }

            JsonNode result = json.readTree(content);

            String category = allowed(
                    result.path("category").asText(),
                    "WATER",
                    "ELECTRICITY",
                    "ROAD",
                    "SANITATION",
                    "HEALTH",
                    "PUBLIC_SAFETY",
                    "EDUCATION",
                    "OTHER"
            );

            String priority = allowedPriority(
                    result.path("priority").asText()
            );

            String department = clip(
                    result.path("department").asText(),
                    120
            );

            String summary = clip(
                    result.path("summary").asText(),
                    1000
            );

            System.out.println("GROK ANALYSIS SUCCESSFUL!");

            return new Analysis(
                    category,
                    priority,
                    department,
                    summary
            );

        } catch (Exception e) {

            System.err.println("GROK AI ERROR:");
            e.printStackTrace();

            return fallback(description);
        }
    }

    private String allowed(String value, String... options) {

        String x = value == null
                ? ""
                : value.trim().toUpperCase();

        return Arrays.asList(options).contains(x)
                ? x
                : "OTHER";
    }

    private String allowedPriority(String value) {

        String x = value == null
                ? ""
                : value.trim().toUpperCase();

        return Arrays.asList(
                "LOW",
                "MEDIUM",
                "HIGH",
                "CRITICAL"
        ).contains(x)
                ? x
                : "MEDIUM";
    }

    private String clip(String value, int maxLength) {

        if (value == null || value.isBlank()) {
            return "Not provided";
        }

        return value.substring(
                0,
                Math.min(maxLength, value.length())
        );
    }

    private Analysis fallback(String description) {

        String s = description == null
                ? ""
                : description.toLowerCase();

        String category = "OTHER";
        String department = "General Department";
        String priority = "MEDIUM";

        if (s.contains("water") || s.contains("leak")) {

            category = "WATER";
            department = "Water Department";

        } else if (
                s.contains("light")
                || s.contains("electric")
                || s.contains("power")
        ) {

            category = "ELECTRICITY";
            department = "Electrical Department";

        } else if (
                s.contains("road")
                || s.contains("pothole")
        ) {

            category = "ROAD";
            department = "Road Department";

        } else if (
                s.contains("garbage")
                || s.contains("waste")
                || s.contains("drain")
        ) {

            category = "SANITATION";
            department = "Sanitation Department";
        }

        if (
                s.contains("urgent")
                || s.contains("danger")
                || s.contains("emergency")
        ) {
            priority = "HIGH";
        }

        return new Analysis(
                category,
                priority,
                department,
                "AI unavailable; complaint saved for manual review."
        );
    }
}
