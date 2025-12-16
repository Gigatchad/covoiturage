package com.example.backend.repository;

import com.example.backend.entity.Rating;
import com.example.backend.entity.Trip;
import com.example.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface RatingRepository extends JpaRepository<Rating, Long> {
    List<Rating> findByDriverId(Long driverId);
    boolean existsByPassengerAndTrip(User passenger, Trip trip);

    @Query("SELECT AVG(r.score) FROM Rating r WHERE r.driver.id = :driverId")
    Double getAverageRating(Long driverId);
}
