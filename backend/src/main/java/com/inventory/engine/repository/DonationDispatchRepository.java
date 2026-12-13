package com.inventory.engine.repository;

import com.inventory.engine.entity.DonationDispatch;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DonationDispatchRepository extends JpaRepository<DonationDispatch, Long> {
    List<DonationDispatch> findByStatus(String status);
    List<DonationDispatch> findByNgoUser_UserId(Long ngoUserId);
}
