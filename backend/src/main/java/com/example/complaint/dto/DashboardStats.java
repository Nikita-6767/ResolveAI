
package com.example.complaint.dto;

public record DashboardStats(
    long totalComplaints,
    long pending,
    long inProgress,
    long resolved,
    long rejected
) {}
