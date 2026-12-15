
package com.example.complaint.service;

import com.example.complaint.ai.GrokService;
import com.example.complaint.dto.*;
import com.example.complaint.dto.Requests.*;
import com.example.complaint.model.*;
import com.example.complaint.repository.*;
import com.example.complaint.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AppService {

    private final UserRepository users;
    private final ComplaintRepository complaints;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final GrokService grok;

    public AppService(UserRepository u, ComplaintRepository c,
                      PasswordEncoder e, JwtService j, GrokService g) {
        users = u;
        complaints = c;
        encoder = e;
        jwt = j;
        grok = g;
    }

    public AuthResult register(Register r) {
        if (users.existsByEmail(r.email().toLowerCase()))
            throw new IllegalArgumentException("Email already registered");

        AppUser u = new AppUser();
        u.setFullName(r.fullName().trim());
        u.setEmail(r.email().toLowerCase().trim());
        u.setPassword(encoder.encode(r.password()));
        u.setRole(Role.USER);

        users.save(u);
        return auth(u);
    }

    public AuthResult login(Login r) {
        AppUser u = users.findByEmail(r.email().toLowerCase().trim())
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid email or password"));

        if (!encoder.matches(r.password(), u.getPassword()))
            throw new IllegalArgumentException("Invalid email or password");

        return auth(u);
    }

    private AuthResult auth(AppUser u) {
        return new AuthResult(
                jwt.create(u),
                u.getId(),
                u.getFullName(),
                u.getEmail(),
                u.getRole().name()
        );
    }

    public ComplaintView create(String email, NewComplaint r) {
        AppUser u = users.findByEmail(email).orElseThrow();

        var a = grok.analyze(r.title(), r.description());

        Complaint c = new Complaint();
        c.setUser(u);
        c.setTitle(r.title().trim());
        c.setDescription(r.description().trim());
        c.setLocation(r.location());
        c.setCategory(a.category());
        c.setPriority(a.priority());
        c.setSuggestedDepartment(a.department());
        c.setAiSummary(a.summary());

        return ComplaintView.of(complaints.save(c));
    }

    public List<ComplaintView> mine(String email) {
        AppUser u = users.findByEmail(email).orElseThrow();

        return complaints.findByUserIdOrderByCreatedAtDesc(u.getId())
                .stream().map(ComplaintView::of).toList();
    }

    public List<ComplaintView> all() {
        return complaints.findAllByOrderByCreatedAtDesc()
                .stream().map(ComplaintView::of).toList();
    }

    // Dashboard statistics from MySQL

    public DashboardStats dashboardStats() {

        long total = complaints.count();

        long pending = complaints.countByStatus(
                ComplaintStatus.SUBMITTED);

        long progress = complaints.countByStatus(
                ComplaintStatus.IN_PROGRESS);

        long resolved = complaints.countByStatus(
                ComplaintStatus.RESOLVED);

        long rejected = complaints.countByStatus(
                ComplaintStatus.REJECTED);

        return new DashboardStats(
                total,
                pending,
                progress,
                resolved,
                rejected
        );
    }

    // Fetch complaints by status

    public List<ComplaintView> complaintsByStatus(String status) {

        ComplaintStatus complaintStatus;

        if ("PENDING".equalsIgnoreCase(status)) {
            complaintStatus = ComplaintStatus.SUBMITTED;
        } else {
            try {
                complaintStatus = ComplaintStatus.valueOf(
                        status.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid complaint status");
            }
        }

        return complaints.findByStatusOrderByCreatedAtDesc(complaintStatus)
                .stream().map(ComplaintView::of).toList();
    }

    // Update complaint status

    public ComplaintView status(Long id, UpdateStatus r) {

        if (r.status() == null)
            throw new IllegalArgumentException("Status is required");

        Complaint c = complaints.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Complaint not found"));

        c.setStatus(r.status());
        c.setAdminRemarks(r.adminRemarks());

        return ComplaintView.of(complaints.save(c));
    }
}
