package com.inventory.engine.controller;

import com.inventory.engine.dto.DonationClaimRequest;
import com.inventory.engine.dto.HandoverVerifyRequest;
import com.inventory.engine.entity.DonationDispatch;
import com.inventory.engine.service.DonationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/donations")
public class DonationController {

    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    @GetMapping
    public ResponseEntity<List<DonationDispatch>> getAllDonations() {
        return ResponseEntity.ok(donationService.getAllDonations());
    }

    @PostMapping
    public ResponseEntity<DonationDispatch> claimSurplus(@Valid @RequestBody DonationClaimRequest request) {
        DonationDispatch created = donationService.claimSurplus(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // NGO handover verification: driver presents the 6-digit OTP at pickup.
    @PostMapping("/verify-handover")
    public ResponseEntity<DonationDispatch> verifyHandover(@Valid @RequestBody HandoverVerifyRequest request) {
        return ResponseEntity.ok(donationService.verifyHandover(request.getDonationId(), request.getOtp()));
    }
}
