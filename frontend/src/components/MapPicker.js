'use client';

import dynamic from 'next/dynamic';

const MapPickerLeaflet = dynamic(() => import('./MapPickerLeaflet'), {
    ssr: false,
    loading: () => <div className="spinner">Chargement de la carte...</div>
});

const MapPicker = (props) => {
    return <MapPickerLeaflet {...props} />;
};

export default MapPicker;
