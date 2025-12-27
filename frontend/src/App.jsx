import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import api from './utils/api';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import ReceptionDashboard from './components/ReceptionDashboard';
import KitchenDashboard from './components/KitchenDashboard';
import CustomerMenu from './components/CustomerMenu';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.auth.me()
      .then(res => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        fontSize: '20px',
        color: '#666'
      }}>
        Loading...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/login" 
          element={user ? <Navigate to="/" /> : <Login onLogin={setUser} />} 
        />
        
        <Route 
          path="/order/:tableNumber?" 
          element={<CustomerMenu />} 
        />
        
        <Route 
          path="/" 
          element={
            !user ? <Navigate to="/login" /> :
            user.role === 'admin' ? <AdminDashboard user={user} onLogout={() => setUser(null)} /> :
            user.role === 'reception' ? <ReceptionDashboard user={user} onLogout={() => setUser(null)} /> :
            <KitchenDashboard user={user} onLogout={() => setUser(null)} />
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}