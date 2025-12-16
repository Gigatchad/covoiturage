package com.example.backend.service;

import com.example.backend.entity.Trip;
import com.example.backend.entity.TripStatus;
import com.example.backend.entity.User;
import com.example.backend.repository.ReservationRepository;
import com.example.backend.repository.TripRepository;
import com.example.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TripService {

    private final TripRepository tripRepository;
    private final UserRepository userRepository;
    private final ReservationRepository reservationRepository;

    public Trip createTrip(Trip trip) {
        // Get current user from security context
        String email = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                .getUsername();
        User driver = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        trip.setDriver(driver);
        trip.setStatus(TripStatus.ACTIVE);
        return tripRepository.save(trip);
    }

    public List<Trip> getAllActiveTrips() {
        return tripRepository.findByStatus(TripStatus.ACTIVE);
    }

    public List<Trip> getMyTrips() {
        String email = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                .getUsername();
        User driver = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        return tripRepository.findByDriverIdAndStatus(driver.getId(), TripStatus.ACTIVE);
    }

    public List<Trip> searchTrips(String from, String to, String date) {
        return tripRepository
                .findByDepartureCityContainingIgnoreCaseAndArrivalCityContainingIgnoreCaseAndDepartureTimeAfterAndStatus(
                        from, to, LocalDateTime.now(), TripStatus.ACTIVE);
    }

    public Trip getTripById(Long id) {
        return tripRepository.findById(id).orElseThrow(() -> new RuntimeException("Trajet non trouvé"));
    }

    public Trip updateTrip(Long id, Trip tripDetails) {
        Trip trip = getTripById(id);

        trip.setDepartureCity(tripDetails.getDepartureCity());
        trip.setArrivalCity(tripDetails.getArrivalCity());
        trip.setDepartureAddress(tripDetails.getDepartureAddress());
        trip.setArrivalAddress(tripDetails.getArrivalAddress());
        trip.setDepartureLat(tripDetails.getDepartureLat());
        trip.setDepartureLng(tripDetails.getDepartureLng());
        trip.setArrivalLat(tripDetails.getArrivalLat());
        trip.setArrivalLng(tripDetails.getArrivalLng());
        trip.setDepartureTime(tripDetails.getDepartureTime());
        trip.setPrice(tripDetails.getPrice());
        trip.setAvailableSeats(tripDetails.getAvailableSeats());
        trip.setDescription(tripDetails.getDescription());

        return tripRepository.save(trip);
    }

    public void deleteTrip(Long id) {
        long reservationCount = reservationRepository.countByTripId(id);
        System.out.println("DEBUG: Deleting trip " + id + ". Reservation count: " + reservationCount);
        if (reservationCount > 0) {
            throw new RuntimeException("Impossible de supprimer ce trajet car il contient des réservations.");
        }
        tripRepository.deleteById(id);
    }
}
