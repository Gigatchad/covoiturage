'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ChatWindow from '@/components/ChatWindow';

const ITEMS_PER_PAGE = 4;

export default function PassengerDashboard() {
    const { user, logout, loading, isAuthenticated, isPassenger, authFetch } = useAuth();
    const router = useRouter();
    const [currentPage, setCurrentPage] = useState(1);
    const [searchFrom, setSearchFrom] = useState('');
    const [searchTo, setSearchTo] = useState('');
    const [availableTrips, setAvailableTrips] = useState([]);
    const [myReservations, setMyReservations] = useState([]);
    const [loadingTrips, setLoadingTrips] = useState(true);
    const [activeChatUser, setActiveChatUser] = useState(null);
    const [unreadCounts, setUnreadCounts] = useState({});

    useEffect(() => {
        if (!loading) {
            if (!isAuthenticated) {
                router.push('/login');
            } else if (!isPassenger) {
                router.push('/dashboard/driver');
            } else {
                fetchData();
            }
        }
    }, [loading, isAuthenticated, isPassenger, router]);

    // Poll for unread messages
    useEffect(() => {
        if (myReservations.length > 0) {
            const fetchUnread = async () => {
                const counts = {};
                for (const booking of myReservations) {
                    if (booking.status === 'CONFIRMED') {
                        try {
                            const res = await authFetch(`http://localhost:8080/api/messages/unread/${booking.trip.driver.id}`);
                            if (res.ok) {
                                counts[booking.trip.driver.id] = await res.json();
                            }
                        } catch (e) { console.error(e); }
                    }
                }
                setUnreadCounts(counts);
            };
            fetchUnread();
            const interval = setInterval(fetchUnread, 5000);
            return () => clearInterval(interval);
        }
    }, [myReservations]);

    const fetchData = async () => {
        setLoadingTrips(true);
        try {
            // Fetch available trips
            const tripsResponse = await authFetch('http://localhost:8080/api/trips');
            if (tripsResponse.ok) {
                const tripsData = await tripsResponse.json();
                setAvailableTrips(tripsData);
            }

            // Fetch my reservations
            const reservationsResponse = await authFetch('http://localhost:8080/api/reservations/my');
            if (reservationsResponse.ok) {
                const reservationsData = await reservationsResponse.json();
                setMyReservations(reservationsData);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoadingTrips(false);
        }
    };

    const handleSearch = async () => {
        setLoadingTrips(true);
        try {
            const params = new URLSearchParams();
            if (searchFrom) params.append('from', searchFrom);
            if (searchTo) params.append('to', searchTo);

            const response = await authFetch(`http://localhost:8080/api/trips/search?${params.toString()}`);
            if (response.ok) {
                const data = await response.json();
                setAvailableTrips(data);
                setCurrentPage(1);
            }
        } catch (error) {
            console.error('Error searching trips:', error);
        } finally {
            setLoadingTrips(false);
        }
    };

    const handleReserve = async (tripId) => {
        const seats = 1; // Default
        try {
            const response = await authFetch('http://localhost:8080/api/reservations', {
                method: 'POST',
                body: JSON.stringify({ tripId, seats })
            });

            if (response.ok) {
                alert('Demande de réservation envoyée !');
                fetchData();
            } else {
                alert('Erreur lors de la réservation');
            }
        } catch (error) {
            console.error('Error reserving trip:', error);
            alert('Erreur lors de la réservation');
        }
    };

    if (loading || !user) {
        return <div className="loading-screen"><div className="spinner"></div></div>;
    }

    const totalPages = Math.ceil(availableTrips.length / ITEMS_PER_PAGE) || 1;
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedTrips = availableTrips.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const goToPage = (page) => {
        if (page >= 1 && page <= totalPages) setCurrentPage(page);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: 'numeric', month: 'long'
        });
    };

    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleTimeString('fr-FR', {
            hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="dashboard">
            {/* Navigation */}
            <nav className="navbar">
                <div className="container-custom navbar-content">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Link href="/" className="logo">
                            <div className="logo-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)' }}>
                                <svg width="18" height="18" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <span>CovoitGo</span>
                        </Link>
                        <span className="badge badge-passenger">Passager</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div className="user-info">
                            <div className="avatar" style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)' }}>
                                {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                            </div>
                            <div className="user-details">
                                <p className="user-name">{user.firstName} {user.lastName}</p>
                                <p className="user-email">{user.email}</p>
                            </div>
                        </div>
                        <Link href="/profile" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', textDecoration: 'none', marginRight: '0.5rem' }}>
                            Mon Profil
                        </Link>
                        <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                            Déconnexion
                        </button>
                    </div>
                </div>
            </nav>

            <main className="container-custom" style={{ paddingTop: '1.5rem', paddingBottom: '2rem' }}>
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Bonjour, {user.firstName} ! 🚗</h1>
                    <p className="dashboard-subtitle">Trouvez le trajet parfait pour votre prochaine destination.</p>
                </div>

                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-value">{myReservations.length}</div>
                        <div className="stat-label">Trajets effectués</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">€{myReservations.length * 20}</div>
                        <div className="stat-label">Économisés(est.)</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">{myReservations.length * 15}</div>
                        <div className="stat-label">kg CO₂ épargnés</div>
                    </div>
                </div>

                {myReservations.length > 0 && (
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 className="section-title" style={{ marginBottom: '1rem' }}>Mes réservations</h2>
                        <div className="bookings-grid">
                            {myReservations.map((booking) => (
                                <div key={booking.id} className="booking-card">
                                    <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', background: booking.status === 'CONFIRMED' ? '#10b981' : '#fbbf24', flexShrink: 0 }}></div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontWeight: '500' }}>{booking.trip.departureCity} → {booking.trip.arrivalCity}</p>
                                        <p style={{ fontSize: '0.875rem', color: '#a0a0b0' }}>{formatDate(booking.trip.departureTime)} • {booking.trip.driver.firstName}</p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <span className={`badge ${booking.status === 'CONFIRMED' ? 'badge-confirmed' : 'badge-pending'}`}>
                                            {booking.status}
                                        </span>
                                        {booking.status === 'CONFIRMED' && (
                                            <button
                                                onClick={() => {
                                                    setActiveChatUser(booking.trip.driver);
                                                    setUnreadCounts(prev => ({ ...prev, [booking.trip.driver.id]: 0 }));
                                                }}
                                                className="btn btn-secondary"
                                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', position: 'relative' }}
                                            >
                                                💬 Discuter
                                                {unreadCounts[booking.trip.driver.id] > 0 && (
                                                    <span style={{
                                                        position: 'absolute', top: '-10px', right: '-10px',
                                                        background: '#ef4444', color: 'white', borderRadius: '50%',
                                                        width: '20px', height: '20px', fontSize: '0.75rem', fontWeight: 'bold',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                                    }}>
                                                        {unreadCounts[booking.trip.driver.id]}
                                                    </span>
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="search-box">
                    <h3 style={{ fontWeight: '600', marginBottom: '1rem' }}>🔍 Rechercher un trajet</h3>
                    <div className="search-grid">
                        <div>
                            <label className="form-label">Départ</label>
                            <input
                                type="text"
                                value={searchFrom}
                                onChange={(e) => setSearchFrom(e.target.value)}
                                className="form-input"
                                placeholder="Ville de départ"
                            />
                        </div>
                        <div>
                            <label className="form-label">Destination</label>
                            <input
                                type="text"
                                value={searchTo}
                                onChange={(e) => setSearchTo(e.target.value)}
                                className="form-input"
                                placeholder="Ville d'arrivée"
                            />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                            <button onClick={handleSearch} className="btn btn-passenger" style={{ width: '100%' }}>
                                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                Rechercher
                            </button>
                        </div>
                    </div>
                </div>

                <div className="section-header">
                    <h2 className="section-title">Trajets disponibles</h2>
                    <p className="section-meta">{availableTrips.length} trajets • Page {currentPage}/{totalPages}</p>
                </div>

                {loadingTrips ? (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                        <div className="spinner" style={{ margin: '0 auto' }}></div>
                    </div>
                ) : (
                    <div className="trip-list">
                        {paginatedTrips.length > 0 ? (
                            paginatedTrips.map((trip) => (
                                <div key={trip.id} className="trip-card">
                                    <div className="trip-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)' }}>
                                        <span style={{ fontWeight: '700', color: 'white' }}>{trip.driver.firstName.charAt(0)}</span>
                                    </div>

                                    <div className="trip-info">
                                        <div className="trip-route">
                                            <span>{trip.departureCity}</span>
                                            <svg width="16" height="16" fill="none" stroke="#8b5cf6" strokeWidth="2" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                            </svg>
                                            <span>{trip.arrivalCity}</span>
                                        </div>
                                        <p className="trip-meta">{formatDate(trip.departureTime)} à {formatTime(trip.departureTime)} • {trip.driver.firstName}</p>
                                    </div>

                                    <div style={{ textAlign: 'center', padding: '0 0.75rem' }}>
                                        <p style={{ fontSize: '1.125rem', fontWeight: '700', color: '#a78bfa' }}>{trip.price} €</p>
                                        <p className="trip-seats">{trip.availableSeats} places</p>
                                    </div>

                                    <Link
                                        href={`/trips/${trip.id}`}
                                        className="btn btn-passenger"
                                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', textDecoration: 'none' }}
                                    >
                                        Voir détails
                                    </Link>
                                </div>
                            ))
                        ) : (
                            <div className="empty-state">
                                <svg className="empty-icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p>Aucun trajet disponible pour cette recherche</p>
                            </div>
                        )}
                    </div>
                )}

                {totalPages > 1 && (
                    <div className="pagination">
                        <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} className="page-btn">
                            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>

                        {[...Array(totalPages)].map((_, i) => (
                            <button
                                key={i + 1}
                                onClick={() => goToPage(i + 1)}
                                className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                            >
                                {i + 1}
                            </button>
                        ))}

                        <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} className="page-btn">
                            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                )}
            </main>

            {activeChatUser && (
                <ChatWindow
                    otherUser={activeChatUser}
                    onClose={() => setActiveChatUser(null)}
                />
            )}
        </div>
    );
}
