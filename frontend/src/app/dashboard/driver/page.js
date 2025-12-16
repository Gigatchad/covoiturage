'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ChatWindow from '@/components/ChatWindow';

const ITEMS_PER_PAGE = 4;

export default function DriverDashboard() {
    const { user, logout, loading, isAuthenticated, isDriver, authFetch } = useAuth();
    const router = useRouter();
    const [currentPage, setCurrentPage] = useState(1);
    const [trips, setTrips] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [isLoadingTrips, setIsLoadingTrips] = useState(true);
    const [activeChatUser, setActiveChatUser] = useState(null);
    const [unreadCounts, setUnreadCounts] = useState({});

    useEffect(() => {
        if (!loading) {
            if (!isAuthenticated) {
                router.push('/login');
            } else if (!isDriver) {
                router.push('/dashboard/passenger');
            } else {
                fetchMyTrips();
                fetchReservations();
            }
        }
    }, [loading, isAuthenticated, isDriver, router]);

    // Poll for unread messages (désactivé dans ton code)
    useEffect(() => {
        if (reservations.length > 0) {
            const fetchUnread = async () => {
                const counts = {};
                for (const res of reservations) {
                    if (res.status === 'CONFIRMED') {
                        try {
                            const response = await authFetch(
                                `http://localhost:8080/api/messages/unread/${res.passenger.id}`
                            );
                            if (response.ok) {
                                counts[res.passenger.id] = await response.json();
                            }
                        } catch (e) {
                            console.error(e);
                        }
                    }
                }
                setUnreadCounts(counts);
            };

            fetchUnread();
            const interval = setInterval(fetchUnread, 5000);
            return () => clearInterval(interval);
        }
    }, [reservations, authFetch]);

    const fetchMyTrips = async () => {
        try {
            const response = await authFetch('http://localhost:8080/api/trips/my');
            if (response.ok) {
                const data = await response.json();
                setTrips(data);
            }
        } catch (error) {
            console.error('Error fetching trips:', error);
        } finally {
            setIsLoadingTrips(false);
        }
    };

    const fetchReservations = async () => {
        try {
            const res = await authFetch('http://localhost:8080/api/reservations/driver');
            if (res.ok) {
                const data = await res.json();
                setReservations(data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleReservationAction = async (id, action) => {
        try {
            const res = await authFetch(`http://localhost:8080/api/reservations/${id}/${action}`, {
                method: 'PUT',
            });
            if (res.ok) {
                fetchReservations();
            } else {
                alert("Erreur lors de l'action");
            }
        } catch (err) {
            console.error(err);
            alert('Erreur de connexion');
        }
    };

    // ✅ Suppression directe, sans alerts de debug
    const handleDeleteTrip = async (tripId) => {
        try {
            const response = await authFetch(`http://localhost:8080/api/trips/${tripId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                // refresh list
                fetchMyTrips();
            } else {
                let message = 'Erreur lors de la suppression.';
                try {
                    const data = await response.json();
                    message = data?.message || message;
                } catch (_) { }
                alert(message);
            }
        } catch (err) {
            console.error('Delete Request Failed:', err);
            alert('Erreur de connexion');
        }
    };

    if (loading || !user) {
        return (
            <div className="loading-screen">
                <div className="spinner"></div>
            </div>
        );
    }

    const totalPages = Math.ceil(trips.length / ITEMS_PER_PAGE) || 1;
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedTrips = trips.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const pendingReservations = reservations.filter((r) => r.status === 'PENDING');
    const confirmedReservations = reservations.filter((r) => r.status === 'CONFIRMED');

    const goToPage = (page) => {
        if (page >= 1 && page <= totalPages) setCurrentPage(page);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="dashboard">
            {/* Navigation */}
            <nav className="navbar">
                <div className="container-custom navbar-content">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Link href="/" className="logo">
                            <div
                                className="logo-icon"
                                style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
                            >
                                <svg width="18" height="18" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"
                                    />
                                </svg>
                            </div>
                            <span>CovoitGo</span>
                        </Link>
                        <span className="badge badge-driver">Conducteur</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div className="user-info">
                            {user.avatarUrl ? (
                                <img
                                    src={user.avatarUrl}
                                    alt="Profile"
                                    className="avatar"
                                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                                />
                            ) : (
                                <div
                                    className="avatar"
                                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
                                >
                                    {user.firstName?.charAt(0)}
                                    {user.lastName?.charAt(0)}
                                </div>
                            )}
                            <div className="user-details">
                                <p className="user-name">
                                    {user.firstName} {user.lastName}
                                </p>
                                <p className="user-email">{user.email}</p>
                            </div>
                        </div>

                        <button
                            className="btn btn-secondary"
                            style={{ position: 'relative', padding: '0.5rem', marginRight: '0.5rem' }}
                        >
                            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                                />
                            </svg>
                            {reservations.filter((r) => r.status === 'PENDING').length > 0 && (
                                <span
                                    style={{
                                        position: 'absolute',
                                        top: '-5px',
                                        right: '-5px',
                                        background: '#ef4444',
                                        color: 'white',
                                        borderRadius: '50%',
                                        width: '18px',
                                        height: '18px',
                                        fontSize: '0.7rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    {reservations.filter((r) => r.status === 'PENDING').length}
                                </span>
                            )}
                        </button>

                        <Link
                            href="/profile"
                            className="btn btn-secondary"
                            style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', textDecoration: 'none', marginRight: '0.5rem' }}
                        >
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
                    <h1 className="dashboard-title">
                        Bonjour, {user.firstName} ! 👋
                    </h1>
                    <p className="dashboard-subtitle">Gérez vos trajets et suivez vos réservations.</p>
                </div>

                {pendingReservations.length > 0 && (
                    <div style={{ marginBottom: '2rem' }}>
                        <div className="section-header">
                            <h2 className="section-title">Demandes de réservation ({pendingReservations.length})</h2>
                        </div>
                        <div className="trip-list">
                            {pendingReservations.map((res) => (
                                <div key={res.id} className="trip-card" style={{ borderLeft: '4px solid #f59e0b' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '100%' }}>
                                        <div className="avatar" style={{ background: '#f59e0b', width: '40px', height: '40px', fontSize: '1rem' }}>
                                            {res.passenger.firstName.charAt(0)}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 'bold' }}>
                                                {res.passenger.firstName} {res.passenger.lastName}
                                            </p>
                                            <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                                veut réserver <strong>{res.seatsReserved} place(s)</strong>
                                            </p>
                                        </div>
                                        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                                            <p style={{ fontSize: '0.875rem', fontWeight: 'bold' }}>
                                                {res.trip.departureCity} → {res.trip.arrivalCity}
                                            </p>
                                            <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                                                {formatDate(res.trip.departureTime)}
                                            </p>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
                                            <button
                                                onClick={() => handleReservationAction(res.id, 'confirm')}
                                                className="btn btn-primary"
                                                style={{ padding: '0.5rem', fontSize: '0.8rem', background: '#10b981' }}
                                            >
                                                Accepter
                                            </button>
                                            <button
                                                onClick={() => handleReservationAction(res.id, 'reject')}
                                                className="btn btn-secondary"
                                                style={{ padding: '0.5rem', fontSize: '0.8rem', color: '#ef4444', borderColor: '#ef4444' }}
                                            >
                                                Refuser
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {confirmedReservations.length > 0 && (
                    <div style={{ marginBottom: '2rem' }}>
                        <div className="section-header">
                            <h2 className="section-title">Passagers confirmés ({confirmedReservations.length})</h2>
                        </div>
                        <div className="trip-list">
                            {confirmedReservations.map((res) => (
                                <div key={res.id} className="trip-card" style={{ borderLeft: '4px solid #10b981' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '100%' }}>
                                        <div className="avatar" style={{ background: '#10b981', width: '40px', height: '40px', fontSize: '1rem' }}>
                                            {res.passenger.firstName.charAt(0)}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 'bold' }}>
                                                {res.passenger.firstName} {res.passenger.lastName}
                                            </p>
                                            <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                                Confirmé pour <strong>{res.trip.departureCity} → {res.trip.arrivalCity}</strong>
                                            </p>
                                        </div>

                                        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => {
                                                    setActiveChatUser(res.passenger);
                                                    setUnreadCounts((prev) => ({ ...prev, [res.passenger.id]: 0 }));
                                                }}
                                                className="btn btn-secondary"
                                                style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', position: 'relative' }}
                                            >
                                                💬 Contacter
                                                {unreadCounts[res.passenger.id] > 0 && (
                                                    <span
                                                        style={{
                                                            position: 'absolute',
                                                            top: '-10px',
                                                            right: '-10px',
                                                            background: '#ef4444',
                                                            color: 'white',
                                                            borderRadius: '50%',
                                                            width: '20px',
                                                            height: '20px',
                                                            fontSize: '0.75rem',
                                                            fontWeight: 'bold',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                                        }}
                                                    >
                                                        {unreadCounts[res.passenger.id]}
                                                    </span>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-value">{trips.length}</div>
                        <div className="stat-label">Trajets publiés</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">{reservations.length}</div>
                        <div className="stat-label">Total Réservations</div>
                    </div>
                </div>

                <div className="quick-actions">
                    <Link href="/trips/create" className="btn btn-driver">
                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                        Publier un trajet
                    </Link>
                    <Link
                        href="/calendar"
                        className="btn btn-secondary"
                        style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                        </svg>
                        Calendrier
                    </Link>
                </div>

                <div className="section-header">
                    <h2 className="section-title">Mes trajets</h2>
                    <p className="section-meta">
                        Page {currentPage} sur {totalPages}
                    </p>
                </div>

                {isLoadingTrips ? (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                        <div className="spinner" style={{ margin: '0 auto' }}></div>
                    </div>
                ) : (
                    <div className="trip-list">
                        {paginatedTrips.length > 0 ? (
                            paginatedTrips.map((trip) => (
                                <div key={trip.id} className="trip-card">
                                    <div className="trip-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                                        <svg width="20" height="20" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                            />
                                        </svg>
                                    </div>

                                    <div className="trip-info">
                                        <div className="trip-route">
                                            <span>{trip.departureCity}</span>
                                            <svg width="16" height="16" fill="none" stroke="#6b7280" strokeWidth="2" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                            </svg>
                                            <span>{trip.arrivalCity}</span>
                                        </div>
                                        <p className="trip-meta">
                                            {formatDate(trip.departureTime)} à {formatTime(trip.departureTime)}
                                        </p>
                                    </div>

                                    <div style={{ textAlign: 'center', padding: '0 1rem' }}>
                                        <p className="trip-price">{trip.price} €</p>
                                        <p className="trip-seats">par place</p>
                                    </div>

                                    <div style={{ textAlign: 'center', padding: '0 1rem' }}>
                                        <p style={{ fontWeight: '600' }}>{trip.availableSeats} places</p>
                                        <p className="trip-seats">disponibles</p>
                                    </div>

                                    <span className={`badge ${trip.status === 'ACTIVE' ? 'badge-confirmed' : 'badge-pending'}`}>
                                        {trip.status === 'ACTIVE' ? 'Actif' : trip.status}
                                    </span>

                                    <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
                                        <Link
                                            href={`/trips/${trip.id}/edit`}
                                            className="btn btn-secondary"
                                            style={{ padding: '0.25rem 0.5rem', textDecoration: 'none' }}
                                        >
                                            ✏️
                                        </Link>

                                        <button
                                            className="btn btn-secondary"
                                            style={{ padding: '0.25rem 0.5rem', color: '#ef4444' }}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handleDeleteTrip(trip.id);
                                            }}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="empty-state">
                                <svg className="empty-icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                <p>Vous n'avez pas encore publié de trajet.</p>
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

            {activeChatUser && <ChatWindow otherUser={activeChatUser} onClose={() => setActiveChatUser(null)} />}
        </div>
    );
}
