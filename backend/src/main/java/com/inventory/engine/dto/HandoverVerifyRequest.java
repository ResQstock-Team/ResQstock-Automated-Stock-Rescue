package com.inventory.engine.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class HandoverVerifyRequest {

    @NotNull
    private Long donationId;

    @NotBlank
    private String otp;

    public Long getDonationId() { return donationId; }
    public void setDonationId(Long donationId) { this.donationId = donationId; }

    public String getOtp() { return otp; }
    public void setOtp(String otp) { this.otp = otp; }
}
