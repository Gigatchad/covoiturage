package com.example.backend.repository;

import com.example.backend.entity.Reservation;
import com.example.backend.entity.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByPassengerId(Long passengerId);

    List<Reservation> findByTripId(Long tripId);

    // Vérifier si un passager a déjà réservé pour un trajet
    boolean existsByTripIdAndPassengerIdAndStatusNot(Long tripId, Long passengerId, ReservationStatus status);

    long countByTripId(Long tripId);
}
