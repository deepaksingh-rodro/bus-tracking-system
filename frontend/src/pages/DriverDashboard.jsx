import React, { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import { MapPin, Navigation, MapPinOff, AlertTriangle } from 'lucide-react';

const DriverDashboard = () => {
  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState(null);
  const [location, setLocation] = useState(null);
  const [busInfo, setBusInfo] = useState(null);
  const watchIdRef = useRef(null);
  const driverName = localStorage.getItem('name');

  useEffect(() => {
    const fetchBusInfo = async () => {
      try {
        const res = await API.get('/driver/my-bus');
        setBusInfo(res.data);
      } catch (err) {
        console.error('Failed to get bus info');
      }
    };
    fetchBusInfo();
    return () => stopTracking(); // Cleanup on unmount
  }, []);

  const startTracking = () => {
    setError(null);
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setTracking(true);
    // Send location aggressively when button is clicked
    navigator.geolocation.getCurrentPosition(
      (position) => sendLocation(position.coords),
      (err) => { setError(err.message); setTracking(false); },
      { enableHighAccuracy: true }
    );

    alert("Make sure you keep this tab open or your device screen on for accurate tracking.");

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        sendLocation(position.coords);
      },
      (err) => {
        console.error(err);
        setError(`GPS Error: ${err.message}`);
        setTracking(false);
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 }
    );

    // Also fallback to interval polling in case watchPosition sleeps
    window.pollingInterval = setInterval(() => {
        if (tracking) {
           navigator.geolocation.getCurrentPosition(
              (position) => sendLocation(position.coords),
              () => {},
              { enableHighAccuracy: true }
            );
        }
    }, 5000);
  };

  const stopTracking = () => {
    setTracking(false);
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    if (window.pollingInterval) {
      clearInterval(window.pollingInterval);
    }
  };

  const sendLocation = async (coords) => {
    const { latitude, longitude } = coords;
    setLocation({ latitude, longitude });
    try {
      await API.post('/driver/update-location', {
        latitude,
        longitude
      });
      console.log('Location updated to backend');
    } catch (err) {
      console.error('Failed to upload location', err);
    }
  };

  return (
    <div className="min-h-full flex items-center justify-center bg-gray-100 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-indigo-600 p-8 text-center text-white relative">
           <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] animate-pulse"></div>
           <div className="relative z-10">
              <div className="w-20 h-20 bg-white/20 mx-auto rounded-full flex items-center justify-center mb-4 backdrop-blur-sm border border-white/30 shadow-lg">
                <Navigation size={40} className="text-white" />
              </div>
              <h2 className="text-3xl font-bold tracking-tight">Hello, {driverName}</h2>
              <p className="mt-2 text-indigo-100 font-medium">Bus {busInfo ? busInfo.busNumber : '...'}</p>
           </div>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-lg flex items-start gap-3 border border-red-200 shadow-sm">
              <AlertTriangle className="shrink-0 mt-0.5" />
              <p className="text-sm font-semibold">{error}</p>
            </div>
          )}

          <div className="text-center mb-8">
            <p className="text-gray-500 font-medium pb-2">Tracking Status</p>
            <div className={`inline-flex items-center gap-2 px-6 py-2 rounded-full font-bold text-sm shadow-sm transition-all duration-300 ${tracking ? 'bg-green-100 text-green-700 border border-green-300' : 'bg-gray-100 text-gray-600 border border-gray-300'}`}>
              <div className={`w-3 h-3 rounded-full ${tracking ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
              {tracking ? 'ACTIVE & SHARING' : 'STOPPED'}
            </div>
          </div>

          <button
            onClick={tracking ? stopTracking : startTracking}
            className={`w-full py-4 px-6 rounded-xl text-lg font-bold shadow-lg transition-all duration-300 transform active:scale-95 flex justify-center items-center gap-3 ${
              tracking 
                ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/30' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/30'
            }`}
          >
            {tracking ? <MapPinOff size={24} /> : <MapPin size={24} />}
            {tracking ? 'Stop Broadcasting Location' : 'Start Broadcasting'}
          </button>

          {tracking && location && (
            <div className="mt-8 bg-gray-50 rounded-lg p-4 text-center border border-gray-200">
              <p className="text-xs text-gray-500 uppercase tracking-widest font-bold mb-2">Current Coordinates</p>
              <div className="flex justify-center gap-4 align-middle text-indigo-600 font-mono text-sm">
                 <div className="bg-white px-3 py-1 rounded shadow-sm border border-gray-100">{location.latitude.toFixed(6)}</div>
                 <div className="bg-white px-3 py-1 rounded shadow-sm border border-gray-100">{location.longitude.toFixed(6)}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;
