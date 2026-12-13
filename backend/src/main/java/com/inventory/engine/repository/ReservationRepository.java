package com.inventory.engine.repository;

import com.inventory.engine.entity.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    Optional<Reservation> findByClaimCode(String claimCode);
    List<Reservation> findByStatus(String status);
    List<Reservation> findByUser_UserId(Long userId);
}
