package com.inventory.engine.controller;

import com.inventory.engine.dto.ReservationRequest;
import com.inventory.engine.entity.Reservation;
import com.inventory.engine.service.ReservationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @GetMapping
    public ResponseEntity<List<Reservation>> getAllReservations() {
        return ResponseEntity.ok(reservationService.getAllReservations());
    }

    @PostMapping
    public ResponseEntity<Reservation> createReservation(@Valid @RequestBody ReservationRequest request) {
        Reservation created = reservationService.createReservation(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // Shopper pickup verification: cashier confirms the claim code / QR ticket in person.
    @PostMapping("/fulfill")
    public ResponseEntity<Reservation> fulfill(@RequestParam String claimCode) {
        return ResponseEntity.ok(reservationService.fulfillByClaimCode(claimCode));
    }
    // Shopper cancels their own PENDING reservation; stock is returned to the batch.
    @PostMapping("/{id}/cancel")
    public ResponseEntity<Reservation> cancel(@PathVariable Long id, @RequestParam Long userId) {
        return ResponseEntity.ok(reservationService.cancelReservation(id, userId));
    }
}
