package com.inventory.engine.service;

import com.inventory.engine.entity.Product;
import com.inventory.engine.entity.ProductBatch;
import com.inventory.engine.repository.ProductBatchRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Core dynamic pricing engine. Triggered on-demand via a REST endpoint / UI button
 * (no cron scheduler by design). Recalculates price, discount %, and lifecycle status
 * for every batch that has not already been depleted.
 */
@Service
public class DynamicPricingService {

    private final ProductBatchRepository productBatchRepository;

    public DynamicPricingService(ProductBatchRepository productBatchRepository) {
        this.productBatchRepository = productBatchRepository;
    }

    public List<ProductBatch> recalculateBatchPrices() {
        List<ProductBatch> batches = productBatchRepository.findAll();

        for (ProductBatch batch : batches) {
            // Skip batches that are already terminal / out of stock states not driven by expiry.
            if ("DEPLETED".equals(batch.getStatus())) {
                continue;
            }

            long daysLeft = ChronoUnit.DAYS.between(LocalDate.now(), batch.getExpiryDate());
            Product product = batch.getProduct();
            BigDecimal basePrice = product.getBasePrice();
            BigDecimal minPriceFloor = product.getMinPriceFloor();

            if (daysLeft <= 0) {
                batch.setStatus("EXPIRED");
                batch.setCurrentPrice(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
                batch.setCurrentDiscountPct(new BigDecimal("100.00"));
            } else if (daysLeft <= 1) {
                batch.setStatus("DONATION_READY");
                batch.setCurrentDiscountPct(new BigDecimal("80.00"));
                batch.setCurrentPrice(max(basePrice.multiply(new BigDecimal("0.20")), minPriceFloor));
            } else if (daysLeft <= 2) {
                batch.setStatus("CRITICAL");
                batch.setCurrentDiscountPct(new BigDecimal("50.00"));
                batch.setCurrentPrice(max(basePrice.multiply(new BigDecimal("0.50")), minPriceFloor));
            } else if (daysLeft <= 5) {
                batch.setStatus("WARNING");
                batch.setCurrentDiscountPct(new BigDecimal("20.00"));
                batch.setCurrentPrice(max(basePrice.multiply(new BigDecimal("0.80")), minPriceFloor));
            } else {
                batch.setStatus("ACTIVE");
                batch.setCurrentDiscountPct(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
                batch.setCurrentPrice(basePrice);
            }

            // If stock already hit zero from reservations, DEPLETED takes precedence for display.
            if (batch.getAvailableQuantity() != null && batch.getAvailableQuantity() <= 0
                    && !"EXPIRED".equals(batch.getStatus())) {
                batch.setStatus("DEPLETED");
            }
        }

        return productBatchRepository.saveAll(batches);
    }

    private BigDecimal max(BigDecimal a, BigDecimal b) {
        BigDecimal result = a.max(b);
        return result.setScale(2, RoundingMode.HALF_UP);
    }
}
