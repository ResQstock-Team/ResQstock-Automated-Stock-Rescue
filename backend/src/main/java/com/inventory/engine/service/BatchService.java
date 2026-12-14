package com.inventory.engine.service;

import com.inventory.engine.dto.BatchInwardRequest;
import com.inventory.engine.entity.Product;
import com.inventory.engine.entity.ProductBatch;
import com.inventory.engine.repository.ProductBatchRepository;
import com.inventory.engine.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class BatchService {

    private final ProductBatchRepository productBatchRepository;
    private final ProductRepository productRepository;
    private final DynamicPricingService dynamicPricingService;

    public BatchService(ProductBatchRepository productBatchRepository,
                         ProductRepository productRepository,
                         DynamicPricingService dynamicPricingService) {
        this.productBatchRepository = productBatchRepository;
        this.productRepository = productRepository;
        this.dynamicPricingService = dynamicPricingService;
    }

    public List<ProductBatch> getAllBatches() {
        return productBatchRepository.findAll();
    }

    public ProductBatch getBatchById(Long id) {
        return productBatchRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Batch not found: " + id));
    }

    public ProductBatch inwardBatch(BatchInwardRequest request) {
        productBatchRepository.findByBatchCode(request.getBatchCode()).ifPresent(b -> {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Batch code already exists: " + request.getBatchCode());
        });

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found: " + request.getProductId()));

        ProductBatch batch = new ProductBatch();
        batch.setProduct(product);
        batch.setBatchCode(request.getBatchCode());
        batch.setInitialQuantity(request.getQuantity());
        batch.setAvailableQuantity(request.getQuantity());
        batch.setCostPrice(request.getCostPrice());
        batch.setCurrentPrice(product.getBasePrice());
        batch.setManufactureDate(request.getMfgDate());
        batch.setExpiryDate(request.getExpDate());
        batch.setStatus("ACTIVE");

        ProductBatch saved = productBatchRepository.save(batch);

        // Immediately reflect correct pricing/status for the newly inwarded batch.
        dynamicPricingService.recalculateBatchPrices();

        return productBatchRepository.findById(saved.getBatchId()).orElse(saved);
    }

    public List<ProductBatch> runPricingEngine() {
        return dynamicPricingService.recalculateBatchPrices();
    }

    public List<ProductBatch> getShopperEligibleBatches() {
        // Statuses depend on today's date, so refresh them before listing.
        dynamicPricingService.recalculateBatchPrices();
        return productBatchRepository.findByStatusIn(List.of("WARNING", "CRITICAL")).stream()
                .filter(b -> b.getAvailableQuantity() != null && b.getAvailableQuantity() > 0)
                .toList();
    }

    public List<ProductBatch> getDonationReadyBatches() {
        dynamicPricingService.recalculateBatchPrices();
        return productBatchRepository.findByStatus("DONATION_READY").stream()
                .filter(b -> b.getAvailableQuantity() != null && b.getAvailableQuantity() > 0)
                .toList();
    }
}
