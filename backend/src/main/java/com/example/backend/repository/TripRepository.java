package com.example.backend.repository;

import com.example.backend.entity.Trip;
import com.example.backend.entity.TripStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TripRepository extends JpaRepository<Trip, Long> {

        // Rechercher les trajets actifs proposés par un conducteur spécifique
        List<Trip> findByDriverIdAndStatus(Long driverId, TripStatus status);

        // Rechercher les trajets actifs
        List<Trip> findByStatus(TripStatus status);

        // Recherche basique
        List<Trip> findByDepartureCityContainingIgnoreCaseAndArrivalCityContainingIgnoreCaseAndDepartureTimeAfterAndStatus(
                        String departureCity,
                        String arrivalCity,
                        LocalDateTime departureTime,
                        TripStatus status);

        // Méthode de recherche avec filtres optionnels via Query (pour plus de
        // flexibilité)
        @Query("SELECT t FROM Trip t WHERE " +
                        "t.status = 'ACTIVE' AND " +
                        "t.departureTime > :now AND " +
                        "t.availableSeats > 0 AND " +
                        "(:departureCity IS NULL OR LOWER(t.departureCity) LIKE LOWER(CONCAT('%', :departureCity, '%'))) AND "
                        +
                        "(:arrivalCity IS NULL OR LOWER(t.arrivalCity) LIKE LOWER(CONCAT('%', :arrivalCity, '%'))) AND "
                        +
                        "(:date IS NULL OR DATE(t.departureTime) = DATE(:date)) AND " +
                        "(:maxPrice IS NULL OR t.price <= :maxPrice)")
        List<Trip> searchTrips(
                        @Param("departureCity") String departureCity,
                        @Param("arrivalCity") String arrivalCity,
                        @Param("date") LocalDateTime date,
                        @Param("maxPrice") BigDecimal maxPrice,
                        @Param("now") LocalDateTime now);
}
