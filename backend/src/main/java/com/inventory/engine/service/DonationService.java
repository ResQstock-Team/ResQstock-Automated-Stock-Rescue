package com.inventory.engine.service;

import com.inventory.engine.dto.DonationClaimRequest;
import com.inventory.engine.entity.DonationDispatch;
import com.inventory.engine.entity.ProductBatch;
import com.inventory.engine.entity.User;
import com.inventory.engine.repository.DonationDispatchRepository;
import com.inventory.engine.repository.ProductBatchRepository;
import com.inventory.engine.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Random;

@Service
public class DonationService {

    private final ProductBatchRepository productBatchRepository;
    private final DonationDispatchRepository donationDispatchRepository;
    private final UserRepository userRepository;
    private final Random random = new Random();

    public DonationService(ProductBatchRepository productBatchRepository,
                            DonationDispatchRepository donationDispatchRepository,
                            UserRepository userRepository) {
        this.productBatchRepository = productBatchRepository;
        this.donationDispatchRepository = donationDispatchRepository;
        this.userRepository = userRepository;
    }

    public DonationDispatch claimSurplus(DonationClaimRequest request) {
        ProductBatch batch = productBatchRepository.findById(request.getBatchId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Batch not found: " + request.getBatchId()));

        User ngoUser = userRepository.findById(request.getNgoUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "NGO user not found: " + request.getNgoUserId()));

        if (!"DONATION_READY".equals(batch.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Batch is not marked DONATION_READY");
        }

        if (batch.getAvailableQuantity() == null || batch.getAvailableQuantity() < request.getQuantity()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Out of Stock");
        }

        int remaining = batch.getAvailableQuantity() - request.getQuantity();
        batch.setAvailableQuantity(remaining);
        if (remaining == 0) {
            batch.setStatus("DEPLETED");
        }
        productBatchRepository.save(batch);

        DonationDispatch dispatch = new DonationDispatch();
        dispatch.setBatch(batch);
        dispatch.setNgoUser(ngoUser);
        dispatch.setQuantity(request.getQuantity());
        dispatch.setHandoverOtp(generateOtp());
        dispatch.setStatus("ALLOCATED");

        return donationDispatchRepository.save(dispatch);
    }

    private String generateOtp() {
        int otp = 100000 + random.nextInt(900000);
        return String.valueOf(otp);
    }

    public DonationDispatch verifyHandover(Long donationId, String otp) {
        DonationDispatch dispatch = donationDispatchRepository.findById(donationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donation not found: " + donationId));

        if (!"ALLOCATED".equals(dispatch.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Donation is not pending handover (current status: " + dispatch.getStatus() + ")");
        }

        if (!dispatch.getHandoverOtp().equals(otp)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid OTP");
        }

        dispatch.setStatus("COLLECTED");
        dispatch.setCollectedAt(Instant.now());
        return donationDispatchRepository.save(dispatch);
    }

    public List<DonationDispatch> getAllDonations() {
        return donationDispatchRepository.findAll();
    }
}
