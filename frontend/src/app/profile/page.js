'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function ProfilePage() {
    const { authFetch, user, loading: authLoading } = useAuth();
    const [profile, setProfile] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        bio: '',
        avatarUrl: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            fetchProfile();
        }
    }, [user]);

    const fetchProfile = async () => {
        try {
            const res = await authFetch('http://localhost:8080/api/users/me');
            if (res.ok) {
                const data = await res.json();
                setProfile({
                    firstName: data.firstName || '',
                    lastName: data.lastName || '',
                    email: data.email || '',
                    phone: data.phone || '',
                    bio: data.bio || '',
                    avatarUrl: data.avatarUrl || ''
                });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setSaving(true);
        setMessage('');
        setError('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            // Retrieve token directly via localStorage or similar if authFetch wrapper doesn't support FormData easy override
            // But authFetch usually wraps fetch. We need to NOT set Content-Type header so browser sets boundary.
            // Let's assume authFetch handles this or use raw fetch with token.
            // Using authFetch but removing Content-Type header manually if possible or passing FormData directly?
            // Standard fetch with token:
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:8080/api/users/me/avatar', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                    // No Content-Type, let browser set it
                },
                body: formData
            });

            if (res.ok) {
                const updatedUser = await res.json();
                setProfile(prev => ({ ...prev, avatarUrl: updatedUser.avatarUrl }));
                setMessage('Photo mise à jour !');
                // Force user context refresh if needed?
            } else {
                throw new Error("Erreur lors de l'upload");
            }
        } catch (err) {
            console.error(err);
            setError("Impossible d'uploader l'image");
        } finally {
            setSaving(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');
        setError('');

        try {
            const res = await authFetch('http://localhost:8080/api/users/me', {
                method: 'PUT',
                body: JSON.stringify(profile)
            });

            if (res.ok) {
                setMessage('Profil mis à jour avec succès !');
                // Optional: trigger auth context reload to update header name if changed
            } else {
                throw new Error('Erreur lors de la mise à jour');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (authLoading || loading) return <div className="loading-screen"><div className="spinner"></div></div>;

    const roleColor = user?.role === 'DRIVER' ? '#10b981' : '#3b82f6';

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
                        {user?.role === 'DRIVER' ? 'Conducteur' : 'Passager'}
                    </span>
                </div>
            </nav>

            <main className="container-custom" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
                <div className="glass-card" style={{ maxWidth: '40rem', margin: '0 auto' }}>
                    <div className="auth-header">
                        <h1 className="auth-title">Mon Profil</h1>
                        <p className="auth-subtitle">Gérez vos informations personnelles</p>
                    </div>

                    {message && <div className="alert alert-success">{message}</div>}
                    {error && <div className="alert alert-error">{error}</div>}

                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
                        <div style={{
                            width: '6rem', height: '6rem', borderRadius: '50%',
                            background: '#e5e7eb', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', fontSize: '2.5rem', fontWeight: 'bold',
                            color: '#4b5563', overflow: 'hidden', border: `3px solid ${roleColor}`
                        }}>
                            {profile.avatarUrl ? (
                                <img src={profile.avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none' }} />
                            ) : (
                                <span>{profile.firstName?.[0]}{profile.lastName?.[0]}</span>
                            )}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label">Prénom</label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={profile.firstName}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Nom</label>
                                <input
                                    type="text"
                                    name="lastName"
                                    value={profile.lastName}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                name="email"
                                value={profile.email}
                                className="form-input"
                                disabled
                                style={{ opacity: 0.7, cursor: 'not-allowed' }}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Téléphone</label>
                            <input
                                type="tel"
                                name="phone"
                                value={profile.phone}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="06 12 34 56 78"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Photo de profil</label>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="form-input"
                                    style={{ flex: 1 }}
                                />
                            </div>
                            <small style={{ color: '#6b7280', display: 'block', marginTop: '0.25rem' }}>
                                Formats acceptés: JPG, PNG. La photo sera mise à jour automatiquement.
                            </small>
                            <input
                                type="hidden"
                                name="avatarUrl"
                                value={profile.avatarUrl}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Bio</label>
                            <textarea
                                name="bio"
                                value={profile.bio}
                                onChange={handleChange}
                                className="form-input"
                                rows="3"
                                placeholder="Quelques mots sur vous... (ex: J'aime la musique, je ne fume pas)"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className={`btn ${user?.role === 'DRIVER' ? 'btn-driver' : 'btn-passenger'}`}
                            style={{ width: '100%', marginTop: '1rem' }}
                        >
                            {saving ? 'Enregistrement...' : 'Mettre à jour'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}
