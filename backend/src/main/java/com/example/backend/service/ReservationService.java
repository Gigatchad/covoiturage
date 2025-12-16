package com.example.backend.service;

import com.example.backend.entity.Reservation;
import com.example.backend.entity.ReservationStatus;
import com.example.backend.entity.Trip;
import com.example.backend.entity.User;
import com.example.backend.repository.ReservationRepository;
import com.example.backend.repository.TripRepository;
import com.example.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservationService {

        private final ReservationRepository reservationRepository;
        private final TripRepository tripRepository;
        private final UserRepository userRepository;

        @Transactional
        public Reservation createReservation(Long tripId, Integer seats) {
                System.out.println("Starting createReservation for tripId: " + tripId + " with seats: " + seats); // DEBUG

                String email = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                                .getUsername();
                System.out.println("User email: " + email); // DEBUG

                User passenger = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
                System.out.println("Passenger found: " + passenger.getId()); // DEBUG

                Trip trip = tripRepository.findById(tripId)
                                .orElseThrow(() -> new RuntimeException("Trajet non trouvé"));
                System.out.println("Trip found: " + trip.getId() + ", Available seats: " + trip.getAvailableSeats()); // DEBUG

                if (trip.getAvailableSeats() < seats) {
                        System.out.println("ERROR: Not enough seats"); // DEBUG
                        throw new RuntimeException("Pas assez de places disponibles");
                }

                System.out.println("Creating reservation object..."); // DEBUG
                Reservation reservation = Reservation.builder()
                                .trip(trip)
                                .passenger(passenger)
                                .seatsReserved(seats)
                                .status(ReservationStatus.PENDING)
                                .build();

                // Update trip seats
                trip.setAvailableSeats(trip.getAvailableSeats() - seats);
                tripRepository.save(trip);
                System.out.println("Trip seats updated."); // DEBUG

                Reservation savedReservation = reservationRepository.save(reservation);
                System.out.println("Reservation saved with ID: " + savedReservation.getId()); // DEBUG

                return savedReservation;
        }

        public List<Reservation> getMyReservations() {
                String email = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                                .getUsername();
                User passenger = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
                return reservationRepository.findByPassengerId(passenger.getId());
        }

        public List<Reservation> getDriverReservations() {
                String email = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                                .getUsername();
                User driver = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
                // Assuming custom query needed or filter by trip.driver
                // For simplicity, let's fetch all reservations for trips owned by this driver
                // This requires a custom repository method or stream filtering.
                // Let's use stream filtering for now as it's easier without changing Repo
                // interface immediately
                return reservationRepository.findAll().stream()
                                .filter(r -> r.getTrip().getDriver().getId().equals(driver.getId()))
                                .collect(java.util.stream.Collectors.toList());
        }

        public Reservation confirmReservation(Long id) {
                Reservation reservation = reservationRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));

                if (reservation.getStatus() != ReservationStatus.PENDING) {
                        throw new RuntimeException("La réservation n'est pas en attente");
                }

                reservation.setStatus(ReservationStatus.CONFIRMED);
                return reservationRepository.save(reservation);
        }

        @Transactional
        public Reservation rejectReservation(Long id) {
                Reservation reservation = reservationRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));

                if (reservation.getStatus() != ReservationStatus.PENDING) {
                        throw new RuntimeException("La réservation n'est pas en attente");
                }

                reservation.setStatus(ReservationStatus.REJECTED);

                // Restore seats
                Trip trip = reservation.getTrip();
                trip.setAvailableSeats(trip.getAvailableSeats() + reservation.getSeatsReserved());
                tripRepository.save(trip);

                return reservationRepository.save(reservation);
        }
}
