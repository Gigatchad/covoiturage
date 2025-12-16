'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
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

const TripMapLeaflet = ({ departureLat, departureLng, arrivalLat, arrivalLng }) => {

    useEffect(() => {
        setupLeafletIcon();
    }, []);

    const dep = [departureLat || 48.8566, departureLng || 2.3522]; // Default Paris
    const arr = [arrivalLat || 45.7640, arrivalLng || 4.8357]; // Default Lyon

    // Calculate bounds simple
    const bounds = [dep, arr];

    return (
        <div style={{ width: '100%', height: '300px', borderRadius: '1rem', overflow: 'hidden' }}>
            <MapContainer bounds={bounds} boundsOptions={{ padding: [50, 50] }} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <Marker position={dep}>
                    <Popup>Départ</Popup>
                </Marker>
                <Marker position={arr}>
                    <Popup>Arrivée</Popup>
                </Marker>
                <Polyline positions={[dep, arr]} color="#10b981" />
            </MapContainer>
        </div>
    );
};

export default TripMapLeaflet;
