package com.example.backend.controller;

import com.example.backend.entity.Trip;
import com.example.backend.service.TripService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
@RequiredArgsConstructor
public class TripController {

    private final TripService tripService;

    @PostMapping
    public ResponseEntity<Trip> createTrip(@RequestBody Trip trip) {
        return ResponseEntity.ok(tripService.createTrip(trip));
    }

    @GetMapping
    public ResponseEntity<List<Trip>> getAllActiveTrips() {
        return ResponseEntity.ok(tripService.getAllActiveTrips());
    }

    @GetMapping("/search")
    public ResponseEntity<List<Trip>> searchTrips(
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) String date) {
        return ResponseEntity.ok(tripService.searchTrips(from, to, date));
    }

    @GetMapping("/my")
    public ResponseEntity<List<Trip>> getMyTrips() {
        return ResponseEntity.ok(tripService.getMyTrips());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Trip> getTripById(@PathVariable Long id) {
        return ResponseEntity.ok(tripService.getTripById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Trip> updateTrip(@PathVariable Long id, @RequestBody Trip tripDetails) {
        return ResponseEntity.ok(tripService.updateTrip(id, tripDetails));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTrip(@PathVariable Long id) {
        return processDelete(id);
    }

    @PostMapping("/{id}/delete")
    public ResponseEntity<?> deleteTripPost(@PathVariable Long id) {
        return processDelete(id);
    }

    private ResponseEntity<?> processDelete(Long id) {
        System.out.println("DEBUG: Receive delete request for trip ID: " + id);
        try {
            tripService.deleteTrip(id);
            System.out.println("DEBUG: Trip " + id + " deleted successfully.");
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            System.out.println("DEBUG: Failed to delete trip " + id + ": " + e.getMessage());
            return ResponseEntity.badRequest().body(java.util.Collections.singletonMap("message", e.getMessage()));
        }
    }
}
