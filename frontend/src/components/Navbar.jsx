import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('driverId');
    localStorage.removeItem('name');
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-600 text-white shadow-md w-full h-16 shrink-0 flex items-center justify-between px-6 z-50 relative">
      <Link to="/" className="text-xl font-bold tracking-wider hover:text-indigo-200 transition-colors">
        CampusBus Track
      </Link>
      <div className="flex gap-4 items-center">
        <Link to="/" className="hover:text-indigo-200 transition-colors">Map</Link>
        {!token ? (
          <Link to="/login" className="bg-white text-indigo-600 px-4 py-2 rounded-md font-semibold hover:bg-gray-100 transition-colors">Login</Link>
        ) : (
          <>
            {role === 'admin' && <Link to="/admin" className="hover:text-indigo-200 transition-colors">Admin Dashboard</Link>}
            {role === 'driver' && <Link to="/driver" className="hover:text-indigo-200 transition-colors">Driver Dashboard</Link>}
            <button 
              onClick={handleLogout}
              className="bg-indigo-800 text-white px-4 py-2 rounded-md font-semibold hover:bg-indigo-900 transition-colors"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
