package com.example.complaint.dto;
import com.example.complaint.model.Complaint;
import java.time.LocalDateTime;
public record ComplaintView(Long id,String title,String description,String location,String category,String priority,
 String suggestedDepartment,String aiSummary,String status,String adminRemarks,String userName,String userEmail,
 LocalDateTime createdAt,LocalDateTime updatedAt) {
 public static ComplaintView of(Complaint c){return new ComplaintView(c.getId(),c.getTitle(),c.getDescription(),c.getLocation(),
 c.getCategory(),c.getPriority(),c.getSuggestedDepartment(),c.getAiSummary(),c.getStatus().name(),c.getAdminRemarks(),
 c.getUser().getFullName(),c.getUser().getEmail(),c.getCreatedAt(),c.getUpdatedAt());}
}
