package com.inventory.engine.service;

import com.inventory.engine.entity.DonationDispatch;
import com.inventory.engine.entity.ProductBatch;
import com.inventory.engine.entity.Reservation;
import com.inventory.engine.repository.DonationDispatchRepository;
import com.inventory.engine.repository.ProductBatchRepository;
import com.inventory.engine.repository.ReservationRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AnalyticsService {

    private static final BigDecimal AVG_WEIGHT_KG_PER_UNIT = new BigDecimal("0.5");
    private static final BigDecimal CO2_FACTOR = new BigDecimal("2.5"); // FAO standard factor

    private final ReservationRepository reservationRepository;
    private final DonationDispatchRepository donationDispatchRepository;
    private final ProductBatchRepository productBatchRepository;

    public AnalyticsService(ReservationRepository reservationRepository,
                             DonationDispatchRepository donationDispatchRepository,
                             ProductBatchRepository productBatchRepository) {
        this.reservationRepository = reservationRepository;
        this.donationDispatchRepository = donationDispatchRepository;
        this.productBatchRepository = productBatchRepository;
    }

    public Map<String, Object> getSummary() {
        List<Reservation> fulfilledReservations = reservationRepository.findByStatus("FULFILLED");
        List<DonationDispatch> collectedDonations = donationDispatchRepository.findByStatus("COLLECTED");

        BigDecimal revenueRecovered = fulfilledReservations.stream()
                .map(Reservation::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        long fulfilledUnits = fulfilledReservations.stream()
                .mapToLong(r -> r.getQuantity() == null ? 0 : r.getQuantity())
                .sum();

        long collectedUnits = collectedDonations.stream()
                .mapToLong(d -> d.getQuantity() == null ? 0 : d.getQuantity())
                .sum();

        BigDecimal totalUnits = BigDecimal.valueOf(fulfilledUnits + collectedUnits);
        BigDecimal totalWasteSavedKg = totalUnits.multiply(AVG_WEIGHT_KG_PER_UNIT)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal co2AvertedKg = totalWasteSavedKg.multiply(CO2_FACTOR)
                .setScale(2, RoundingMode.HALF_UP);

        long activeBatchesCount = productBatchRepository.countByStatus("ACTIVE");
        long criticalBatchesCount = productBatchRepository.countByStatus("CRITICAL");
        long donatedBatchesCount = productBatchRepository.countByStatus("DONATION_READY");

        Map<String, Object> summary = new HashMap<>();
        summary.put("revenueRecovered", revenueRecovered);
        summary.put("totalWasteSavedKg", totalWasteSavedKg);
        summary.put("co2AvertedKg", co2AvertedKg);
        summary.put("activeBatchesCount", activeBatchesCount);
        summary.put("criticalBatchesCount", criticalBatchesCount);
        summary.put("donatedBatchesCount", donatedBatchesCount);

        return summary;
    }

    public Map<String, Long> getStatusDistribution() {
        List<ProductBatch> allBatches = productBatchRepository.findAll();
        Map<String, Long> distribution = new HashMap<>();
        for (String status : List.of("ACTIVE", "WARNING", "CRITICAL", "DONATION_READY", "EXPIRED", "DEPLETED")) {
            distribution.put(status, allBatches.stream().filter(b -> status.equals(b.getStatus())).count());
        }
        return distribution;
    }
}
