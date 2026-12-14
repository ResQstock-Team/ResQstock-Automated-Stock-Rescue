package com.inventory.engine.service;

import com.inventory.engine.dto.ReservationRequest;
import java.time.LocalDate;
import com.inventory.engine.entity.ProductBatch;
import com.inventory.engine.entity.Reservation;
import com.inventory.engine.entity.User;
import com.inventory.engine.repository.ProductBatchRepository;
import com.inventory.engine.repository.ReservationRepository;
import com.inventory.engine.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Random;
import org.springframework.transaction.annotation.Transactional;
/**
 * Straightforward, non-locking stock handling by design (5/10 difficulty project):
 * a simple read-check-write using standard JPA saves. No SELECT FOR UPDATE / retry loops.
 */
@Service
public class ReservationService {

    private final ProductBatchRepository productBatchRepository;
    private final ReservationRepository reservationRepository;
    private final UserRepository userRepository;
    private final DynamicPricingService dynamicPricingService;
    private final Random random = new Random();

    public ReservationService(ProductBatchRepository productBatchRepository,
                               ReservationRepository reservationRepository,
                               UserRepository userRepository,
                               DynamicPricingService dynamicPricingService) {
        this.productBatchRepository = productBatchRepository;
        this.reservationRepository = reservationRepository;
        this.userRepository = userRepository;
        this.dynamicPricingService = dynamicPricingService;
    }

    public Reservation createReservation(ReservationRequest request) {
        ProductBatch batch = productBatchRepository.findById(request.getBatchId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Batch not found: " + request.getBatchId()));

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found: " + request.getUserId()));
        if (batch.getExpiryDate() != null && !batch.getExpiryDate().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This batch has expired");
        }
        if (!List.of("WARNING", "CRITICAL").contains(batch.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This batch is not available for reservation");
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

        BigDecimal totalAmount = batch.getCurrentPrice().multiply(BigDecimal.valueOf(request.getQuantity()));

        Reservation reservation = new Reservation();
        reservation.setBatch(batch);
        reservation.setUser(user);
        reservation.setQuantity(request.getQuantity());
        reservation.setTotalAmount(totalAmount);
        reservation.setClaimCode(generateUniqueClaimCode());
        reservation.setStatus("PENDING");

        return reservationRepository.save(reservation);
    }

    private String generateUniqueClaimCode() {
        String code;
        do {
            code = "CLM-" + (1000 + random.nextInt(9000));
        } while (reservationRepository.findByClaimCode(code).isPresent());
        return code;
    }

    public Reservation fulfillByClaimCode(String claimCode) {
        Reservation reservation = reservationRepository.findByClaimCode(claimCode)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No reservation found for claim code: " + claimCode));

        if (!"PENDING".equals(reservation.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Reservation is not pending (current status: " + reservation.getStatus() + ")");
        }

        reservation.setStatus("FULFILLED");
        return reservationRepository.save(reservation);
    }
    @Transactional
    public Reservation cancelReservation(Long reservationId, Long userId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservation not found: " + reservationId));

        if (!reservation.getUser().getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only cancel your own reservations");
        }
        if (!"PENDING".equals(reservation.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Only PENDING reservations can be cancelled (current status: " + reservation.getStatus() + ")");
        }

        // Give the stock back.
        ProductBatch batch = reservation.getBatch();
        batch.setAvailableQuantity(batch.getAvailableQuantity() + reservation.getQuantity());
        if ("DEPLETED".equals(batch.getStatus())) {
            // The pricing engine skips DEPLETED batches, so reset first; the recalculation
            // below then assigns the correct expiry-based status.
            batch.setStatus("ACTIVE");
        }
        productBatchRepository.save(batch);

        reservation.setStatus("CANCELLED");
        Reservation saved = reservationRepository.save(reservation);

        dynamicPricingService.recalculateBatchPrices();
        return saved;
    }
    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }
}
