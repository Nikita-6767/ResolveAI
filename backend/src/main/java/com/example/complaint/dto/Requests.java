package com.example.complaint.dto;
import jakarta.validation.constraints.*;
import com.example.complaint.model.ComplaintStatus;
public class Requests {
 public record Register(@NotBlank String fullName,@Email @NotBlank String email,@NotBlank @Size(min=6) String password){}
 public record Login(@Email @NotBlank String email,@NotBlank String password){}
 public record AuthResult(String token,Long id,String fullName,String email,String role){}
 public record NewComplaint(@NotBlank String title,@NotBlank String description,String location){}
 public record UpdateStatus(ComplaintStatus status,String adminRemarks){}
}
