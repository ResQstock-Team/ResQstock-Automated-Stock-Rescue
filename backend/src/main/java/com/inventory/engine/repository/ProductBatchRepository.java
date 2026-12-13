package com.inventory.engine.repository;

import com.inventory.engine.entity.ProductBatch;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductBatchRepository extends JpaRepository<ProductBatch, Long> {
    Optional<ProductBatch> findByBatchCode(String batchCode);
    List<ProductBatch> findByStatusIn(List<String> statuses);
    List<ProductBatch> findByStatus(String status);
    long countByStatus(String status);
}
