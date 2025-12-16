'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import dynamic from 'next/dynamic';

// Dynamically import TripMap to avoid SSR issues with Leaflet
const TripMap = dynamic(() => import('@/components/TripMap'), { ssr: false });

function TripDetailsContent() {
    const { id } = useParams();
    const { authFetch, user, isAuthenticated } = useAuth();
    const router = useRouter();

    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reserving, setReserving] = useState(false);
    const [reservationSuccess, setReservationSuccess] = useState(false);

    useEffect(() => {
        const fetchTrip = async () => {
            try {
                const res = await authFetch(`http://localhost:8080/api/trips/${id}`);
                if (!res.ok) {
                    if (res.status === 404) throw new Error('Trajet non trouvé');
                    throw new Error('Erreur lors du chargement du trajet');
                }
                const data = await res.json();
                setTrip(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (id && isAuthenticated) {
            fetchTrip();
        } else if (!isAuthenticated) {
            // Redirect or show login prompt if handled by middleware/layout
            // user might be null initially
        }
    }, [id, authFetch, isAuthenticated]);

    const handleReserve = async (seats = 1) => {
        console.log('handleReserve called with seats:', seats); // DEBUG
        // Skipped confirm for debugging
        // if (!confirm(`Envoyer une demande pour ${seats} place(s) ?`)) return;

        setReserving(true);
        try {
            const payload = {
                tripId: trip.id,
                seats: parseInt(seats)
            };
            console.log('Sending reservation request:', payload); // DEBUG

            const res = await authFetch('http://localhost:8080/api/reservations', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            console.log('Response status:', res.status); // DEBUG

            if (!res.ok) {
                const errorData = await res.json();
                console.error('Reservation failed:', errorData); // DEBUG
                throw new Error(errorData.message || 'Erreur lors de la réservation');
            }

            setReservationSuccess(true);
            // Refresh trip data to update seats
            const tripRes = await authFetch(`http://localhost:8080/api/trips/${id}`);
            const tripData = await tripRes.json();
            setTrip(tripData);

        } catch (err) {
            alert(err.message);
        } finally {
            setReserving(false);
        }
    };

    if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
    if (error) return <div className="alert alert-error container-custom" style={{ marginTop: '2rem' }}>{error}</div>;
    if (!trip) return null;

    return (
        <div className="dashboard">
            <nav className="navbar">
                <div className="container-custom navbar-content">
                    <Link href="/dashboard/passenger" className="logo">
                        <div className="logo-icon" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}>
                            <svg width="18" height="18" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                            </svg>
                        </div>
                        <span>Retour</span>
                    </Link>
                    <span className="badge badge-passenger">Passager</span>
                </div>
            </nav>

            <main className="container-custom" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
                <div className="glass-card" style={{ maxWidth: '60rem', margin: '0 auto' }}>

                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <h1 className="auth-title" style={{ marginBottom: '0.5rem' }}>
                                {trip.departureCity} <span style={{ color: '#9ca3af' }}>➔</span> {trip.arrivalCity}
                            </h1>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6b7280' }}>
                                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <span>{new Date(trip.departureTime).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}</span>
                            </div>
                        </div>

                        <div className="trip-price" style={{ fontSize: '2rem' }}>
                            {trip.price} €
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>

                        {/* Left Column: Details */}
                        <div>
                            <div style={{ marginBottom: '2rem' }}>
                                <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#3b82f6' }}>Itinéraire</h3>

                                <div className="timeline">
                                    <div className="timeline-item">
                                        <div className="timeline-dot"></div>
                                        <div className="timeline-content">
                                            <div className="timeline-time">{new Date(trip.departureTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                                            <div className="timeline-city">{trip.departureCity}</div>
                                            {trip.departureAddress && <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>{trip.departureAddress}</div>}
                                        </div>
                                    </div>
                                    <div className="timeline-item">
                                        <div className="timeline-dot" style={{ background: '#ef4444' }}></div>
                                        <div className="timeline-content">
                                            <div className="timeline-city">{trip.arrivalCity}</div>
                                            {trip.arrivalAddress && <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>{trip.arrivalAddress}</div>}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#3b82f6' }}>Conducteur</h3>
                                <div style={{ display: 'flex', items: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.5)', borderRadius: '1rem' }}>
                                    <div style={{ width: '3rem', height: '3rem', borderRadius: '50%', background: '#d1d5db', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                                        {trip.driver.firstName[0]}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: '600' }}>{trip.driver.firstName} {trip.driver.lastName}</div>
                                        <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>Membre vérifié</div>
                                    </div>
                                </div>
                            </div>

                            {trip.description && (
                                <div style={{ marginBottom: '2rem' }}>
                                    <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#3b82f6' }}>Informations</h3>
                                    <p style={{ lineHeight: '1.6', color: '#374151' }}>{trip.description}</p>
                                </div>
                            )}
                        </div>

                        {/* Right Column: Map & Action */}
                        <div>
                            {/* Map Visualization */}
                            <div style={{ marginBottom: '2rem', borderRadius: '1rem', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                                <TripMap
                                    departureLat={trip.departureLat}
                                    departureLng={trip.departureLng}
                                    arrivalLat={trip.arrivalLat}
                                    arrivalLng={trip.arrivalLng}
                                />
                            </div>

                            {/* Reservation Box */}
                            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '1rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                    <span style={{ color: '#6b7280' }}>Places disponibles</span>
                                    <span style={{ fontWeight: '600', color: trip.availableSeats > 0 ? '#10b981' : '#ef4444' }}>
                                        {trip.availableSeats} place{trip.availableSeats > 1 ? 's' : ''}
                                    </span>
                                </div>

                                {reservationSuccess ? (
                                    <div className="alert alert-success">
                                        ✅ Demande envoyée au conducteur !
                                        <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                                            Vous serez notifié dès qu'il acceptera.
                                        </p>
                                        <Link href="/dashboard/passenger" style={{ display: 'block', marginTop: '0.5rem', fontWeight: 'bold' }}>
                                            Voir mes demandes
                                        </Link>
                                    </div>
                                ) : (
                                    <>
                                        <div style={{ marginBottom: '1rem' }}>
                                            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', color: '#4b5563' }}>Nombre de places</label>
                                            <select
                                                style={{ width: '100%', padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', color: '#000000', backgroundColor: '#ffffff' }}
                                                id="seats-select"
                                            >
                                                {[...Array(Math.min(trip.availableSeats, 4))].map((_, i) => (
                                                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <button
                                            onClick={() => {
                                                const seats = document.getElementById('seats-select').value;
                                                handleReserve(seats);
                                            }}
                                            disabled={trip.availableSeats === 0 || reserving}
                                            className="btn btn-passenger"
                                            style={{ width: '100%' }}
                                        >
                                            {reserving ? 'Envoi en cours...' : (trip.availableSeats === 0 ? 'Complet' : 'Demander une réservation')}
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </main>
        </div>
    );
}

export default function TripDetails() {
    return (
        <Suspense fallback={<div className="loading-screen"><div className="spinner"></div></div>}>
            <TripDetailsContent />
        </Suspense>
    );
}
