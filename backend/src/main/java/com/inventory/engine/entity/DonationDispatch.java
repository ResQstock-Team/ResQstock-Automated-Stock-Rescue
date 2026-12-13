package com.inventory.engine.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "donation_dispatches")
public class DonationDispatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "donation_id")
    private Long donationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "batch_id", nullable = false)
    private ProductBatch batch;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ngo_user_id", nullable = false)
    private User ngoUser;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "handover_otp", nullable = false, length = 6)
    private String handoverOtp;

    // ALLOCATED, COLLECTED
    @Column(name = "status", length = 30)
    private String status = "ALLOCATED";

    @Column(name = "collected_at")
    private Instant collectedAt;

    @Column(name = "created_at")
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
    }

    public Long getDonationId() { return donationId; }
    public void setDonationId(Long donationId) { this.donationId = donationId; }

    public ProductBatch getBatch() { return batch; }
    public void setBatch(ProductBatch batch) { this.batch = batch; }

    public User getNgoUser() { return ngoUser; }
    public void setNgoUser(User ngoUser) { this.ngoUser = ngoUser; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public String getHandoverOtp() { return handoverOtp; }
    public void setHandoverOtp(String handoverOtp) { this.handoverOtp = handoverOtp; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Instant getCollectedAt() { return collectedAt; }
    public void setCollectedAt(Instant collectedAt) { this.collectedAt = collectedAt; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
