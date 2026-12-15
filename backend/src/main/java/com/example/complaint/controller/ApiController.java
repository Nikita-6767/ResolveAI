
package com.example.complaint.controller;

import com.example.complaint.dto.*;
import com.example.complaint.dto.Requests.*;
import com.example.complaint.service.AppService;

import jakarta.validation.Valid;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5174")
public class ApiController {

    private final AppService service;

    public ApiController(AppService s) {
        service = s;
    }

    @PostMapping("/auth/register")
    public AuthResult register(@Valid @RequestBody Register r) {
        return service.register(r);
    }

    @PostMapping("/auth/login")
    public AuthResult login(@Valid @RequestBody Login r) {
        return service.login(r);
    }

    @PostMapping("/complaints")
    public ComplaintView create(
            @RequestBody NewComplaint r, Authentication a) {
        return service.create(a.getName(), r);
    }

    @GetMapping("/complaints/my")
    public List<ComplaintView> mine(Authentication a) {
        return service.mine(a.getName());
    }

    @GetMapping("/complaints")
    public List<ComplaintView> all() {
        return service.all();
    }

    // Admin dashboard statistics

    @GetMapping("/admin/dashboard")
    public DashboardStats dashboard() {
        return service.dashboardStats();
    }

    // Filter complaints by status

    @GetMapping("/admin/complaints")
    public List<ComplaintView> complaintsByStatus(
            @RequestParam String status) {
        return service.complaintsByStatus(status);
    }

    @PatchMapping("/complaints/{id}/status")
    public ComplaintView status(
            @PathVariable Long id,
            @RequestBody UpdateStatus r) {
        return service.status(id, r);
    }
}
