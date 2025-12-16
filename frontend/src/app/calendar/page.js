'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function CalendarPage() {
    const { user, authFetch, loading } = useAuth();
    const [trips, setTrips] = useState([]);
    const [currentDate, setCurrentDate] = useState(new Date());

    useEffect(() => {
        if (user) fetchTrips();
    }, [user]);

    const fetchTrips = async () => {
        try {
            const endpoint = user.role === 'DRIVER' ? '/api/trips/my' : '/api/reservations/my';
            const res = await authFetch(`http://localhost:8080${endpoint}`);
            if (res.ok) {
                const data = await res.json();
                // Normalize data structure if passenger
                const normalize = user.role === 'DRIVER' ? data : data.map(r => ({ ...r.trip, reservationStatus: r.status }));
                setTrips(normalize);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const daysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

    const getDaysArray = () => {
        const days = [];
        const totalDays = daysInMonth(currentDate);
        const startDay = firstDayOfMonth(currentDate);

        // Padding for previous month
        for (let i = 0; i < (startDay === 0 ? 6 : startDay - 1); i++) {
            days.push(null);
        }

        for (let i = 1; i <= totalDays; i++) {
            days.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i));
        }
        return days;
    };

    const getTripsForDate = (date) => {
        if (!date) return [];
        return trips.filter(t => {
            const tripDate = new Date(t.departureTime);
            return tripDate.getDate() === date.getDate() &&
                tripDate.getMonth() === date.getMonth() &&
                tripDate.getFullYear() === date.getFullYear();
        });
    };

    const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));

    const roleColor = user?.role === 'DRIVER' ? '#10b981' : '#8b5cf6';

    if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

    return (
        <div className="dashboard">
            <nav className="navbar">
                <div className="container-custom navbar-content">
                    <Link href={user?.role === 'DRIVER' ? "/dashboard/driver" : "/dashboard/passenger"} className="logo">
                        <div className="logo-icon" style={{ background: `linear-gradient(135deg, ${roleColor}, #000)` }}>
                            <svg width="18" height="18" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                            </svg>
                        </div>
                        <span>Retour</span>
                    </Link>
                    <span className={`badge ${user?.role === 'DRIVER' ? 'badge-driver' : 'badge-passenger'}`}>
                        Calendrier
                    </span>
                </div>
            </nav>

            <main className="container-custom" style={{ paddingTop: '2rem' }}>
                <div className="glass-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <button onClick={prevMonth} className="btn btn-secondary">←</button>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                            {currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                        </h2>
                        <button onClick={nextMonth} className="btn btn-secondary">→</button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1rem' }}>
                        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => (
                            <div key={d} style={{ textAlign: 'center', fontWeight: 'bold', color: '#6b7280' }}>{d}</div>
                        ))}

                        {getDaysArray().map((date, i) => {
                            const dayTrips = getTripsForDate(date);
                            return (
                                <div key={i} style={{
                                    minHeight: '100px',
                                    background: date ? 'rgba(255,255,255,0.5)' : 'transparent',
                                    borderRadius: '0.5rem',
                                    padding: '0.5rem',
                                    border: date ? '1px solid #e5e7eb' : 'none'
                                }}>
                                    {date && (
                                        <>
                                            <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>{date.getDate()}</div>
                                            {dayTrips.map(t => (
                                                <div key={t.id} style={{
                                                    background: roleColor,
                                                    color: 'white',
                                                    fontSize: '0.7rem',
                                                    padding: '0.2rem 0.4rem',
                                                    borderRadius: '0.25rem',
                                                    marginBottom: '0.2rem',
                                                    cursor: 'pointer'
                                                }}>
                                                    {new Date(t.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} {t.arrivalCity}
                                                </div>
                                            ))}
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>
        </div>
    );
}
