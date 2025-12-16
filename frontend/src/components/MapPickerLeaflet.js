'use client';

import { useState, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Next.js
const setupLeafletIcon = () => {
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
};

const LocationMarker = ({ position, setPosition, onLocationSelect, setSearchQuery }) => {
    const map = useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;
            setPosition([lat, lng]);
            map.flyTo([lat, lng], map.getZoom());

            // Reverse geocoding
            fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
                .then(res => res.json())
                .then(data => {
                    const city = data.address?.city || data.address?.town || data.address?.village || '';
                    onLocationSelect({
                        lat,
                        lng,
                        address: data.display_name,
                        city: city
                    });
                    setSearchQuery(data.display_name);
                })
                .catch(err => console.error("Geocoding error", err));
        },
    });

    return position === null ? null : (
        <Marker position={position}></Marker>
    );
};

const MapPickerLeaflet = ({ onLocationSelect, initialPosition }) => {
    const mapRef = useRef(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [position, setPosition] = useState(initialPosition || [46.603354, 1.888334]); // Center of France
    const [zoom, setZoom] = useState(6);

    useEffect(() => {
        setupLeafletIcon();
    }, []);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery) return;

        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
            const data = await res.json();
            if (data && data.length > 0) {
                setSearchResults(data);
                const firstResult = data[0];
                const lat = parseFloat(firstResult.lat);
                const lon = parseFloat(firstResult.lon);
                setPosition([lat, lon]);
                const newZoom = 13;
                setZoom(newZoom);

                // Update map view manually since state update might not trigger flyTo if component re-mounts or other issues coverage
                if (mapRef.current) {
                    mapRef.current.flyTo([lat, lon], newZoom);
                }

                const city = firstResult.address?.city || firstResult.address?.town || firstResult.address?.village || firstResult.display_name.split(',')[0];

                onLocationSelect({
                    lat,
                    lng: lon,
                    address: firstResult.display_name,
                    city: city
                });
            }
        } catch (error) {
            console.error('Search error:', error);
        }
    };

    return (
        <div style={{ width: '100%', height: '400px', borderRadius: '1rem', overflow: 'hidden', position: 'relative' }}>
            <div style={{
                position: 'absolute',
                top: '10px',
                left: '50px',
                right: '10px',
                zIndex: 1000,
                background: 'white',
                padding: '0.5rem',
                borderRadius: '0.5rem',
                display: 'flex',
                gap: '0.5rem',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher une ville ou adresse..."
                    style={{ flex: 1, border: '1px solid #ddd', padding: '0.5rem', borderRadius: '0.25rem', color: 'black' }}
                />
                <button onClick={handleSearch} style={{ background: '#10b981', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '0.25rem', cursor: 'pointer' }}>
                    🔍
                </button>
            </div>

            <MapContainer center={position} zoom={zoom} style={{ height: '100%', width: '100%' }} ref={mapRef}>
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <LocationMarker
                    position={position}
                    setPosition={setPosition}
                    onLocationSelect={onLocationSelect}
                    setSearchQuery={setSearchQuery}
                />
            </MapContainer>
        </div>
    );
};

export default MapPickerLeaflet;
