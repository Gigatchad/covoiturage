'use client';

import dynamic from 'next/dynamic';

const TripMapLeaflet = dynamic(() => import('./TripMapLeaflet'), {
    ssr: false,
    loading: () => <div className="spinner">Chargement de la carte...</div>
});

const TripMap = (props) => {
    return <TripMapLeaflet {...props} />;
};

export default TripMap;
