package com.example.complaint.model;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity @Table(name="complaints")
public class Complaint {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.EAGER,optional=false) @JoinColumn(name="user_id") private AppUser user;
 @Column(nullable=false,length=180) private String title;
 @Column(nullable=false,columnDefinition="TEXT") private String description;
 private String location, category="OTHER", priority="MEDIUM";
 @Column(name="suggested_department") private String suggestedDepartment="General Department";
 @Column(name="ai_summary",columnDefinition="TEXT") private String aiSummary;
 @Enumerated(EnumType.STRING) private ComplaintStatus status=ComplaintStatus.SUBMITTED;
 @Column(name="admin_remarks",columnDefinition="TEXT") private String adminRemarks;
 @Column(name="created_at") private LocalDateTime createdAt=LocalDateTime.now();
 @Column(name="updated_at") private LocalDateTime updatedAt=LocalDateTime.now();
 @PreUpdate public void touch(){updatedAt=LocalDateTime.now();}
 public Long getId(){return id;} public AppUser getUser(){return user;} public void setUser(AppUser v){user=v;}
 public String getTitle(){return title;} public void setTitle(String v){title=v;} public String getDescription(){return description;} public void setDescription(String v){description=v;}
 public String getLocation(){return location;} public void setLocation(String v){location=v;} public String getCategory(){return category;} public void setCategory(String v){category=v;}
 public String getPriority(){return priority;} public void setPriority(String v){priority=v;} public String getSuggestedDepartment(){return suggestedDepartment;} public void setSuggestedDepartment(String v){suggestedDepartment=v;}
 public String getAiSummary(){return aiSummary;} public void setAiSummary(String v){aiSummary=v;} public ComplaintStatus getStatus(){return status;} public void setStatus(ComplaintStatus v){status=v;}
 public String getAdminRemarks(){return adminRemarks;} public void setAdminRemarks(String v){adminRemarks=v;} public LocalDateTime getCreatedAt(){return createdAt;} public LocalDateTime getUpdatedAt(){return updatedAt;}
}
