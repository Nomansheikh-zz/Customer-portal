import React, { useState, useEffect, useRef } from 'react';
import { useJsApiLoader } from '@react-google-maps/api';
import ReactGoogleAutocomplete from 'react-google-autocomplete';
import { IoClose } from "react-icons/io5";

const libraries = ['places', 'marker', 'geocode'];

const GoogleMapModal = ({ isOpen, onClose, selectedAddress, selectedCountry,selectedLatitude,selectedLongitude,getLatitude,getLongitude }) => {
    const [latitude, setLatitude] = useState(0);
    const [longitude, setLongitude] = useState(0);
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const [city, setCity] = useState('');
    const [country, setCountry] = useState('');
    const [countryCode, setCountryCode] = useState('');
    const [map, setMap] = useState(null);
    const [marker, setMarker] = useState(null);

    const mapRef = useRef(null);
    const markerRef = useRef(null);

    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_APP_GOOGLE_API_KEY,
        libraries,
    });

    useEffect(() => {
        if (isLoaded) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLatitude(position.coords.latitude);
                    setLongitude(position.coords.longitude);
                },
                (error) => console.error('Error fetching location:', error)
            );
        }
    }, [isLoaded]);

    useEffect(() => {
        if (isLoaded && isOpen) {
            if(getLatitude){
                setLatitude(getLatitude)
            }
            if(getLongitude){
                setLongitude(getLongitude)
            }
            setTimeout(() => initMap(), 500);
        }
    }, [isLoaded, isOpen]);
    useEffect(() => {
        if (map && marker) {
            const newLatLng = { lat: latitude, lng: longitude };

            // Move marker to new position
            marker.position = newLatLng;

            // Recenter map
            map.setCenter(newLatLng);
        }
    }, [latitude, longitude]);
    const initMap = async () => {
        if (!mapRef.current) return;

        // Load the 'marker' library explicitly
        const { AdvancedMarkerElement } = await window.google.maps.importLibrary("marker");

        const latLng = new window.google.maps.LatLng(latitude, longitude);
        const mapInstance = new window.google.maps.Map(mapRef.current, {
            center: latLng,
            zoom: 14,
            mapId: import.meta.env.VITE_APP_GOOGLE_API_KEY
        });

        const markerInstance = new window.google.maps.marker.AdvancedMarkerElement({
            map: mapInstance,
            position: latLng,
            gmpDraggable: true,
        });

        markerInstance.addListener('dragend', (event) => {
            const newLat = event.latLng.lat();
            const newLng = event.latLng.lng();
            setLatitude(newLat);
            setLongitude(newLng);
            reverseGeocode(event.latLng);
        });

        markerRef.current = markerInstance;
        setMap(mapInstance);
        setMarker(markerInstance);
    };

    const handlePlaceChanged = (place) => {
        setAddress(place)
        if (place.geometry) {
            setAddress("")
            const { lat, lng } = place.geometry.location;
            setLatitude(lat());
            setLongitude(lng());
            setAddress(place.formatted_address);
            reverseGeocode(place.geometry.location);
        }
    };

    const reverseGeocode = (latLng) => {
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ location: latLng }, (results, status) => {
            if (status === 'OK' && results[0]) {
                let newCity = '';
                let newCountry = '';
                let newCountryCode = '';

                results[0].address_components.forEach((component) => {
                    if (component.types.includes('locality')) {
                        newCity = component.long_name;
                    } else if (component.types.includes('country')) {
                        newCountry = component.long_name;
                        newCountryCode = component.short_name;
                    }
                });

                setCity(newCity);
                setCountry(newCountry);
                setCountryCode(newCountryCode);
                setAddress(results[0].formatted_address);
            }
        });
    };

    const saveLocation = () => {
        setLoading(true);
        selectedAddress(address);
        selectedCountry(country,city);
        selectedLatitude(latitude);
        selectedLongitude(longitude);
        onClose();
        setLoading(false);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50 px-[10px]">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-[650px] max-h-full">
                {/* Modal Header */}
                <div className="flex justify-between items-start p-4 border-b">
                    <h3 className="text-[16px] md:text-xl lg:text-xl font-semibold">Add Branch Location</h3>
                    <span onClick={onClose} className="text-gray-500 hover:text-gray-700 text-[26px] cursor-pointer mt-[4px]">
                        <IoClose className='text-[24px]' />
                    </span>
                </div>

                {/* Address Search */}
                <div className="mb-4 mt-4 px-4">
                    <ReactGoogleAutocomplete
                        apiKey={import.meta.env.VITE_APP_GOOGLE_API_KEY}
                        className="form-control p-2 border rounded w-full"
                        placeholder="Search address"
                        onPlaceSelected={handlePlaceChanged}
                        onChange={(e) => handlePlaceChanged(e.target.value)}
                        value={address}
                        options={{
                            types: ['geocode'],
                            componentRestrictions: { country: ['sa'] },
                            /*componentRestrictions: { country: ['au', 'sa', 'ae'] },*/
                        }}
                    />
                </div>

                {/* Map */}
                <div ref={mapRef} className="w-[90%] m-auto h-64 rounded-md mb-4" style={{ minHeight: '300px' }}></div>

                {/* Save Button */}
                <div className="flex justify-end px-4 pb-4">
                    <button type="button" onClick={saveLocation}
                            className={`relative flex items-center justify-center w-[83px] text-white font-medium rounded-lg text-sm px-5 pt-[7px] pb-[8px] bg-[#4994ec] hover:bg-[#3f80cd] transition-all focus:outline-none ${loading && 'pointer-events-none disabled'}`}>
                        {loading ? <span className="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span> : 'Save'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GoogleMapModal;
