import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import API from '../services/api';
import { Bus, Clock, MapPin, Search } from 'lucide-react';

const createBusIcon = (busNumber) => new L.divIcon({
  className: 'custom-bus-marker bg-transparent border-none',
  html: `<div class="relative w-10 h-10">
           <img src="https://cdn-icons-png.flaticon.com/512/3448/3448339.png" class="w-full h-full drop-shadow-md" style="width: 100%; height: 100%;" />
           <div class="absolute -top-2 -right-2 bg-indigo-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold border-2 border-white shadow-sm" style="display: flex; align-items: center; justify-content: center; position: absolute; top: -8px; right: -8px; width: 24px; height: 24px; background: #4f46e5; color: white; border-radius: 50%; border: 2px solid white; font-weight: bold; font-size: 11px;">
             ${busNumber}
           </div>
         </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] !== 0) {
      map.flyTo(center, 15, { animate: true, duration: 1.5 });
    }
  }, [center, map]);
  return null;
};

const Home = () => {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBusLocation, setSelectedBusLocation] = useState(null);
  const [selectedBusId, setSelectedBusId] = useState(null);

  // College coordinates (Default Center)
  const collegeLocation = [28.7041, 77.1025]; 

  useEffect(() => {
    const fetchBuses = async () => {
      try {
        const res = await API.get('/bus/location');
        setBuses(res.data);
      } catch (err) {
        console.error('Failed to fetch buses');
      } finally {
        setLoading(false);
      }
    };

    fetchBuses();
    const interval = setInterval(fetchBuses, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col md:flex-row relative">
      {/* Sidebar for Bus List */}
      <div className="w-full md:w-80 bg-white shadow-xl flex flex-col z-10 relative">
        <div className="p-6 bg-indigo-600 text-white shrink-0">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Bus /> Live Buses
          </h2>
          <p className="text-indigo-200 mt-1 text-sm">Real-time GPS Tracking</p>
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto bg-gray-50">
          {buses.length === 0 ? (
            <div className="text-center text-gray-500 py-10 flex flex-col items-center">
              <Search className="w-12 h-12 text-gray-300 mb-2" />
              <p>No active buses found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {buses.map((bus) => (
                <div 
                  key={bus._id} 
                  onClick={() => {
                    if (bus.latitude && bus.longitude && bus.latitude !== 0) {
                      setSelectedBusLocation([bus.latitude, bus.longitude]);
                      setSelectedBusId(bus._id);
                    }
                  }}
                  className={`p-4 rounded-xl shadow-sm border transition-all cursor-pointer ${selectedBusId === bus._id ? 'border-indigo-500 bg-indigo-50 shadow-md ring-2 ring-indigo-200' : 'bg-white border-gray-100 hover:shadow-md hover:border-indigo-200'}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      Bus {bus.busNumber}
                    </h3>
                  </div>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-indigo-400" />
                      <span>Last Update: {new Date(bus.lastUpdated).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-rose-400" />
                      <span className="truncate">{bus.latitude.toFixed(4)}, {bus.longitude.toFixed(4)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 h-full z-0 relative bg-gray-200">
        <MapContainer center={collegeLocation} zoom={13} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          {selectedBusLocation && <MapUpdater center={selectedBusLocation} />}
          {buses.map((bus) => (
            bus.latitude && bus.longitude && bus.latitude !== 0 ? (
              <Marker 
                key={bus._id} 
                position={[bus.latitude, bus.longitude]} 
                icon={createBusIcon(bus.busNumber)}
              >
                <Popup className="font-sans">
                  <div className="p-1">
                    <h3 className="font-bold text-lg mb-1">Bus {bus.busNumber}</h3>
                    <p className="text-gray-600 text-sm">Active & Tracking</p>
                  </div>
                </Popup>
              </Marker>
            ) : null
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default Home;
