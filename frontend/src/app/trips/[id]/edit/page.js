'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import MapPicker from '@/components/MapPicker';

export default function EditTrip() {
    const { authFetch, loading: authLoading } = useAuth();
    const router = useRouter();
    const { id } = useParams();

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

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('DEPARTURE');

    useEffect(() => {
        if (id) fetchTrip();
    }, [id]);

    const fetchTrip = async () => {
        try {
            const res = await authFetch(`http://localhost:8080/api/trips/${id}`);
            if (res.ok) {
                const data = await res.json();
                setFormData({
                    departureCity: data.departureCity || '',
                    departureAddress: data.departureAddress || '',
                    departureLat: data.departureLat,
                    departureLng: data.departureLng,
                    arrivalCity: data.arrivalCity || '',
                    arrivalAddress: data.arrivalAddress || '',
                    arrivalLat: data.arrivalLat,
                    arrivalLng: data.arrivalLng,
                    departureTime: data.departureTime, // Assuming backend sends ISO string compatible with input? Might need formatting.
                    price: data.price,
                    availableSeats: data.availableSeats,
                    description: data.description || ''
                });
            } else {
                setError('Impossible de charger le trajet');
            }
        } catch (err) {
            console.error(err);
            setError('Erreur de connexion');
        } finally {
            setLoading(false);
        }
    };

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
            const response = await authFetch(`http://localhost:8080/api/trips/${id}`, {
                method: 'PUT',
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error('Erreur lors de la modification');
            }

            router.push('/dashboard/driver');
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (authLoading || loading) return <div className="loading-screen"><div className="spinner"></div></div>;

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
                    <span className="badge badge-driver">Modifier le trajet</span>
                </div>
            </nav>

            <main className="container-custom" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
                <div className="glass-card" style={{ maxWidth: '50rem', margin: '0 auto' }}>
                    <div className="auth-header">
                        <h1 className="auth-title">Modifier le trajet</h1>
                    </div>

                    {error && <div className="alert alert-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div style={{ gridColumn: '1 / -1' }}>
                                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                                    <button
                                        type="button"
                                        className={`btn ${activeTab === 'DEPARTURE' ? 'btn-driver' : 'btn-secondary'}`}
                                        onClick={() => setActiveTab('DEPARTURE')}
                                        style={{ flex: 1, opacity: activeTab === 'DEPARTURE' ? 1 : 0.6 }}
                                    >
                                        📍 Départ
                                    </button>
                                    <button
                                        type="button"
                                        className={`btn ${activeTab === 'ARRIVAL' ? 'btn-driver' : 'btn-secondary'}`}
                                        onClick={() => setActiveTab('ARRIVAL')}
                                        style={{ flex: 1, opacity: activeTab === 'ARRIVAL' ? 1 : 0.6 }}
                                    >
                                        🏁 Arrivée
                                    </button>
                                </div>

                                <MapPicker
                                    onLocationSelect={handleLocationSelect}
                                    initialPosition={null}
                                />
                                <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.5rem', textAlign: 'center' }}>
                                    {activeTab === 'DEPARTURE'
                                        ? `Départ actuel : ${formData.departureAddress}`
                                        : `Arrivée actuelle : ${formData.arrivalAddress}`
                                    }
                                </p>
                            </div>
                        </div>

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
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Date et heure</label>
                            <input
                                type="datetime-local"
                                name="departureTime"
                                value={formData.departureTime ? new Date(formData.departureTime).toISOString().slice(0, 16) : ''}
                                onChange={handleChange}
                                className="form-input"
                                required
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div className="form-group">
                                <label className="form-label">Prix (€)</label>
                                <input
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Places</label>
                                <input
                                    type="number"
                                    name="availableSeats"
                                    value={formData.availableSeats}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                className="form-input"
                                rows="3"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="btn btn-driver"
                            style={{ width: '100%', marginTop: '1rem' }}
                        >
                            {submitting ? 'Modification...' : 'Enregistrer les modifications'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}
