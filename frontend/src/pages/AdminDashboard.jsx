import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { UserPlus, Bus as BusIcon, Users, RefreshCw, ShieldCheck, Edit2, X, Trash2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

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

const AdminDashboard = () => {
  const [drivers, setDrivers] = useState([]);
  const [buses, setBuses] = useState([]);
  const [editingDriverId, setEditingDriverId] = useState(null);
  const [selectedBusLocation, setSelectedBusLocation] = useState(null);
  const [selectedBusId, setSelectedBusId] = useState(null);
  const [form, setForm] = useState({ name: '', username: '', password: '', busNumber: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      const [dRes, bRes] = await Promise.all([
        API.get('/admin/drivers'),
        API.get('/admin/buses')
      ]);
      setDrivers(dRes.data);
      setBuses(bRes.data);
    } catch (err) {
      console.error('Error fetching data');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleEditClick = (driver) => {
    setEditingDriverId(driver._id);
    setForm({
      name: driver.name,
      username: driver.username,
      password: '', // Leave blank to not change password
      busNumber: driver.assignedBus || ''
    });
    setMessage('');
  };

  const handleCancelEdit = () => {
    setEditingDriverId(null);
    setForm({ name: '', username: '', password: '', busNumber: '' });
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      if (editingDriverId) {
        await API.put(`/admin/edit-driver/${editingDriverId}`, form);
        setMessage({ type: 'success', text: 'Driver updated successfully!' });
      } else {
        await API.post('/admin/add-driver', form);
        setMessage({ type: 'success', text: 'Driver added successfully!' });
      }
      setEditingDriverId(null);
      setForm({ name: '', username: '', password: '', busNumber: '' });
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to process request' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('Are you sure you want to delete this driver?')) return;
    setLoading(true);
    try {
      await API.delete(`/admin/delete-driver/${id}`);
      setMessage({ type: 'success', text: 'Driver deleted successfully!' });
      if (editingDriverId === id) {
        handleCancelEdit();
      }
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to delete driver' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full bg-gray-50 flex flex-col md:flex-row">
      <div className="w-full md:w-96 bg-white shadow-lg overflow-y-auto">
        <div className="p-6 bg-indigo-900 text-white sticky top-0 z-10">
          <h2 className="text-2xl font-bold flex items-center gap-2"><ShieldCheck /> Admin Workspace</h2>
          <p className="text-indigo-200 mt-1 text-sm">Manage drivers and fleet</p>
        </div>

        <div className="p-6">
          <h3 className="text-lg font-bold text-gray-800 flex items-center justify-between gap-2 mb-4 border-b pb-2">
            <div className="flex items-center gap-2">
              {editingDriverId ? <Edit2 size={20}/> : <UserPlus size={20}/>}
              {editingDriverId ? 'Edit Driver' : 'Add New Driver'}
            </div>
            {editingDriverId && (
              <button type="button" onClick={handleCancelEdit} className="text-gray-400 hover:text-red-500 transition-colors">
                <X size={20} />
              </button>
            )}
          </h3>
          
          {message && (
            <div className={`p-3 rounded-md mb-4 text-sm font-medium ${message.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-600">Full Name</label>
              <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="mt-1 w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 outline-none"/>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600">Username</label>
              <input type="text" required value={form.username} onChange={e => setForm({...form, username: e.target.value})} className="mt-1 w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 outline-none"/>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600">Password {editingDriverId && <span className="font-normal text-gray-400 ml-1">(Leave blank to keep current)</span>}</label>
              <input type="password" required={!editingDriverId} value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="mt-1 w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 outline-none"/>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600">Assigned Bus Number</label>
              <input type="text" required value={form.busNumber} onChange={e => setForm({...form, busNumber: e.target.value})} className="mt-1 w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 outline-none"/>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-md transition-colors disabled:opacity-50">
              {loading ? 'Processing...' : (editingDriverId ? 'Update Driver' : 'Assign Driver & Bus')}
            </button>
          </form>
        </div>

        <div className="p-6 border-t bg-gray-50">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4"><Users size={20}/> Active Drivers</h3>
          <div className="space-y-3">
            {drivers.map(d => (
              <div 
                key={d._id} 
                onClick={() => {
                  const bus = buses.find(b => b.driverId?._id === d._id || b.busNumber === d.assignedBus);
                  if (bus && bus.latitude && bus.longitude && bus.latitude !== 0) {
                    setSelectedBusLocation([bus.latitude, bus.longitude]);
                    setSelectedBusId(bus._id);
                  }
                }}
                className={`p-3 rounded-lg border shadow-sm flex justify-between items-center transition-all cursor-pointer ${
                  selectedBusId && buses.find(b => b._id === selectedBusId)?.busNumber === d.assignedBus
                    ? 'border-indigo-500 bg-indigo-50 shadow-md ring-2 ring-indigo-200' 
                    : 'bg-white border-gray-200 hover:shadow-md hover:border-indigo-200'
                }`}
              >
                <div>
                  <p className="font-bold text-gray-800">{d.name}</p>
                  <p className="text-xs text-gray-500">@{d.username}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full font-semibold border border-indigo-200">
                    Bus {d.assignedBus}
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => handleEditClick(d)} className="text-gray-400 hover:text-indigo-600 p-1 hover:bg-indigo-50 rounded-md transition-colors" title="Edit Driver Details">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDeleteClick(d._id)} className="text-gray-400 hover:text-red-600 p-1 hover:bg-red-50 rounded-md transition-colors" title="Delete Driver">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 bg-gray-200 relative h-full">
        <MapContainer center={[28.7041, 77.1025]} zoom={12} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
          {selectedBusLocation && <MapUpdater center={selectedBusLocation} />}
          {buses.map((bus) => (
             bus.latitude && bus.longitude && bus.latitude !== 0 ? (
              <Marker key={bus._id} position={[bus.latitude, bus.longitude]} icon={createBusIcon(bus.busNumber)}>
                <Popup>
                  <p className="font-bold">Bus: {bus.busNumber}</p>
                  <p className="text-sm text-gray-600">Driver: {bus.driverId?.name}</p>
                </Popup>
              </Marker>
             ) : null
          ))}
        </MapContainer>
        <button onClick={fetchData} className="absolute top-4 right-4 z-[400] bg-white p-3 rounded-full shadow-lg text-indigo-600 hover:bg-gray-100 transition-colors">
          <RefreshCw size={24} />
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;
