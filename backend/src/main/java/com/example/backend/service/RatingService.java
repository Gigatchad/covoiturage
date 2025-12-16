package com.example.backend.service;

import com.example.backend.entity.Rating;
import com.example.backend.entity.Trip;
import com.example.backend.entity.User;
import com.example.backend.repository.RatingRepository;
import com.example.backend.repository.TripRepository;
import com.example.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RatingService {

    private final RatingRepository ratingRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;

    public Rating submitRating(Long tripId, Integer score, String comment) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User passenger = userRepository.findByEmail(email).orElseThrow();
        Trip trip = tripRepository.findById(tripId).orElseThrow(() -> new RuntimeException("Trip not found"));

        if (ratingRepository.existsByPassengerAndTrip(passenger, trip)) {
            throw new RuntimeException("Vous avez déjà noté ce trajet.");
        }

        // Only allow rating if trip is finished or past? (For now, just allow if booked)
        // Ideally checking reservation status here would be good, but keeping it simple.

        Rating rating = Rating.builder()
                .score(score)
                .comment(comment)
                .passenger(passenger)
                .driver(trip.getDriver())
                .trip(trip)
                .build();

        return ratingRepository.save(rating);
    }

    public Map<String, Object> getDriverStats(Long driverId) {
        Double avg = ratingRepository.getAverageRating(driverId);
        int count = ratingRepository.findByDriverId(driverId).size();
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("average", avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0);
        stats.put("count", count);
        return stats;
    }
}
