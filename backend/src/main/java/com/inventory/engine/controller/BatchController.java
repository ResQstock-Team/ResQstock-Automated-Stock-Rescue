package com.inventory.engine.controller;

import com.inventory.engine.dto.BatchInwardRequest;
import com.inventory.engine.entity.ProductBatch;
import com.inventory.engine.service.BatchService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/batches")
public class BatchController {

    private final BatchService batchService;

    public BatchController(BatchService batchService) {
        this.batchService = batchService;
    }

    @GetMapping
    public ResponseEntity<List<ProductBatch>> getAllBatches() {
        return ResponseEntity.ok(batchService.getAllBatches());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductBatch> getBatch(@PathVariable Long id) {
        return ResponseEntity.ok(batchService.getBatchById(id));
    }

    @PostMapping
    public ResponseEntity<ProductBatch> inwardBatch(@Valid @RequestBody BatchInwardRequest request) {
        ProductBatch created = batchService.inwardBatch(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // On-demand pricing engine trigger (no cron scheduler, by design).
    @PostMapping("/run-pricing")
    public ResponseEntity<List<ProductBatch>> runPricingEngine() {
        return ResponseEntity.ok(batchService.runPricingEngine());
    }

    @GetMapping("/shopper-eligible")
    public ResponseEntity<List<ProductBatch>> getShopperEligibleBatches() {
        return ResponseEntity.ok(batchService.getShopperEligibleBatches());
    }

    @GetMapping("/donation-ready")
    public ResponseEntity<List<ProductBatch>> getDonationReadyBatches() {
        return ResponseEntity.ok(batchService.getDonationReadyBatches());
    }
}
