package com.example.backend.controller;

import com.example.backend.entity.Reservation;
import com.example.backend.service.ReservationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @PostMapping
    public ResponseEntity<Reservation> createReservation(@RequestBody Map<String, Object> payload) {
        System.out.println("Controller: Received reservation request. Payload: " + payload); // DEBUG

        if (payload.get("tripId") == null || payload.get("seats") == null) {
            System.out.println("Controller: Missing tripId or seats"); // DEBUG
            return ResponseEntity.badRequest().build();
        }

        try {
            Long tripId = Long.valueOf(payload.get("tripId").toString());
            Integer seats = Integer.valueOf(payload.get("seats").toString());
            System.out.println("Controller: Parsed tripId=" + tripId + ", seats=" + seats); // DEBUG

            return ResponseEntity.ok(reservationService.createReservation(tripId, seats));
        } catch (Exception e) {
            System.out.println("Controller: Error processing request: " + e.getMessage()); // DEBUG
            e.printStackTrace();
            throw e;
        }
    }

    @GetMapping("/my")
    public ResponseEntity<List<Reservation>> getMyReservations() {
        return ResponseEntity.ok(reservationService.getMyReservations());
    }

    @GetMapping("/driver")
    public ResponseEntity<List<Reservation>> getDriverReservations() {
        return ResponseEntity.ok(reservationService.getDriverReservations());
    }

    @PutMapping("/{id}/confirm")
    public ResponseEntity<Reservation> confirmReservation(@PathVariable Long id) {
        return ResponseEntity.ok(reservationService.confirmReservation(id));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<Reservation> rejectReservation(@PathVariable Long id) {
        return ResponseEntity.ok(reservationService.rejectReservation(id));
    }
}
