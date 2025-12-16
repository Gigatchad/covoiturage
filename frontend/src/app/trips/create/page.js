'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import MapPicker from '@/components/MapPicker';

export default function PublishTrip() {
    const { authFetch, loading } = useAuth();
    const router = useRouter();

    const [formData, setFormData] = useState({
        departureCity: '',
        departureAddress: '',
        departureLat: null,
        departureLng: null,
        arrivalCity: '',
        arrivalAddress: '',
        arrivalLat: null,
        arrivalLng: null,
        departureTime: '',
        price: '',
        availableSeats: 3,
        description: ''
    });

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('DEPARTURE'); // DEPARTURE or ARRIVAL

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLocationSelect = (loc) => {
        if (activeTab === 'DEPARTURE') {
            setFormData(prev => ({
                ...prev,
                departureCity: loc.city || prev.departureCity,
                departureAddress: loc.address,
                departureLat: loc.lat,
                departureLng: loc.lng
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                arrivalCity: loc.city || prev.arrivalCity,
                arrivalAddress: loc.address,
                arrivalLat: loc.lat,
                arrivalLng: loc.lng
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            // Validation simple
            if (!formData.departureLat || !formData.arrivalLat) {
                // If manual entry was used without map, lat/lng might be null.
                // For now, require map selection or allow null (backend handles it?)
                // Backend expects nulls if not provided.
            }

            const tripData = {
                ...formData,
                departureTime: new Date(formData.departureTime).toISOString()
            };

            const response = await authFetch('http://localhost:8080/api/trips', {
                method: 'POST',
                body: JSON.stringify(tripData),
            });

            if (!response.ok) {
                throw new Error('Erreur lors de la création du trajet');
            }

            router.push('/dashboard/driver');
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="loading-screen"><div className="spinner"></div></div>;
    }

    return (
        <div className="dashboard">
            <nav className="navbar">
                <div className="container-custom navbar-content">
                    <Link href="/dashboard/driver" className="logo">
                        <div className="logo-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                            <svg width="18" height="18" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                            </svg>
                        </div>
                        <span>Retour</span>
                    </Link>
                    <span className="badge badge-driver">Conducteur</span>
                </div>
            </nav>

            <main className="container-custom" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
                <div className="glass-card" style={{ maxWidth: '50rem', margin: '0 auto' }}>
                    <div className="auth-header">
                        <h1 className="auth-title">Publier un trajet</h1>
                        <p className="auth-subtitle">Sélectionnez les points de départ et d'arrivée sur la carte.</p>
                    </div>

                    {error && (
                        <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            {/* Map Section */}
                            <div style={{ gridColumn: '1 / -1' }}>
                                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                                    <button
                                        type="button"
                                        className={`btn ${activeTab === 'DEPARTURE' ? 'btn-driver' : 'btn-secondary'}`}
                                        onClick={() => setActiveTab('DEPARTURE')}
                                        style={{ flex: 1, opacity: activeTab === 'DEPARTURE' ? 1 : 0.6 }}
                                    >
                                        📍 Point de Départ
                                    </button>
                                    <button
                                        type="button"
                                        className={`btn ${activeTab === 'ARRIVAL' ? 'btn-driver' : 'btn-secondary'}`}
                                        onClick={() => setActiveTab('ARRIVAL')}
                                        style={{ flex: 1, opacity: activeTab === 'ARRIVAL' ? 1 : 0.6 }}
                                    >
                                        🏁 Point d'Arrivée
                                    </button>
                                </div>

                                <MapPicker
                                    onLocationSelect={handleLocationSelect}
                                    initialPosition={activeTab === 'DEPARTURE' ? null : null}
                                />
                                <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.5rem', textAlign: 'center' }}>
                                    {activeTab === 'DEPARTURE'
                                        ? `Sélectionné : ${formData.departureAddress || 'Aucun'}`
                                        : `Sélectionné : ${formData.arrivalAddress || 'Aucun'}`
                                    }
                                </p>
                            </div>
                        </div>

                        {/* Manual Inputs (Read Only or Editable) */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div className="form-group">
                                <label className="form-label">Ville de départ</label>
                                <input
                                    type="text"
                                    name="departureCity"
                                    value={formData.departureCity}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                    placeholder="Sélectionnez sur la carte"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Ville d'arrivée</label>
                                <input
                                    type="text"
                                    name="arrivalCity"
                                    value={formData.arrivalCity}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                    placeholder="Sélectionnez sur la carte"
                                />
                            </div>
                        </div>

                        {/* Date et Prix */}
                        <h3 className="section-title" style={{ fontSize: '1rem', marginBottom: '1rem', color: '#10b981' }}>Détails</h3>
                        <div className="form-group">
                            <label className="form-label">Date et heure de départ</label>
                            <input
                                type="datetime-local"
                                name="departureTime"
                                value={formData.departureTime}
                                onChange={handleChange}
                                className="form-input"
                                required
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div className="form-group">
                                <label className="form-label">Prix par place (€)</label>
                                <input
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="25"
                                    min="0"
                                    step="0.5"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Places disponibles</label>
                                <input
                                    type="number"
                                    name="availableSeats"
                                    value={formData.availableSeats}
                                    onChange={handleChange}
                                    className="form-input"
                                    min="1"
                                    max="8"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description (optionnel)</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                className="form-input"
                                rows="3"
                                placeholder="Précisions sur le lieu de rendez-vous, taille des bagages..."
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="btn btn-driver"
                            style={{ width: '100%', marginTop: '1rem' }}
                        >
                            {submitting ? (
                                <>
                                    <div className="spinner"></div>
                                    <span>Publication...</span>
                                </>
                            ) : (
                                <>
                                    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                    </svg>
                                    <span>Publier le trajet</span>
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}
