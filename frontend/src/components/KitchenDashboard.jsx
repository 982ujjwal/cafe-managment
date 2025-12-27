import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function KitchenDashboard({ user, onLogout }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadOrders = async () => {
    try {
      const res = await api.kitchen.orders.list();
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await api.auth.logout();
    onLogout();
  };

  const updateStatus = async (id, status) => {
    await api.kitchen.orders.updateStatus(id, status);
    loadOrders();
  };

  return (
    <div style={{minHeight: '100vh', background: '#1a1a1a', color: 'white'}}>
      <header style={{
        background: '#FF6B6B',
        padding: '25px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
      }}>
        <h1 style={{margin: 0, fontSize: '32px', fontWeight: 'bold'}}>🍳 Kitchen Orders</h1>
        <button 
          onClick={handleLogout} 
          style={{
            padding: '12px 24px',
            background: 'white',
            color: '#FF6B6B',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600'
          }}
        >
          Logout
        </button>
      </header>

      <div style={{
        padding: '30px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
        gap: '25px'
      }}>
        {orders.map(order => (
          <div 
            key={order.id} 
            style={{
              background: '#2a2a2a',
              padding: '30px',
              borderRadius: '16px',
              border: '4px solid #FF6B6B',
              boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h2 style={{margin: 0, fontSize: '36px', fontWeight: 'bold'}}>#{order.id}</h2>
              <span style={{
                padding: '10px 20px',
                background: getKitchenStatusColor(order.status),
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: 'bold',
                textTransform: 'uppercase'
              }}>
                {order.status}
              </span>
            </div>

            <div style={{marginBottom: '20px', fontSize: '20px'}}>
              <strong>Table:</strong> <span style={{color: '#FFD700'}}>{order.table_number || 'N/A'}</span>
            </div>

            <div style={{marginBottom: '25px'}}>
              {order.items?.map(item => (
                <div 
                  key={item.id}
                  style={{
                    padding: '15px',
                    marginBottom: '12px',
                    background: '#1a1a1a',
                    borderRadius: '10px',
                    fontSize: '18px',
                    borderLeft: '5px solid #FF6B6B'
                  }}
                >
                  <div style={{fontWeight: 'bold', fontSize: '20px'}}>
                    <span style={{
                      display: 'inline-block',
                      minWidth: '40px',
                      padding: '5px 10px',
                      background: '#FF6B6B',
                      borderRadius: '6px',
                      marginRight: '10px',
                      textAlign: 'center'
                    }}>
                      {item.quantity}x
                    </span>
                    {item.dish_name}
                  </div>
                  {item.notes && (
                    <div style={{
                      fontSize: '16px',
                      color: '#ffeb3b',
                      marginTop: '10px',
                      padding: '8px',
                      background: 'rgba(255, 235, 59, 0.1)',
                      borderRadius: '6px'
                    }}>
                      ⚠️ Note: {item.notes}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div style={{
              fontSize: '14px',
              color: '#999',
              marginBottom: '20px'
            }}>
              {new Date(order.created_at).toLocaleTimeString()}
            </div>

            <div style={{display: 'flex', gap: '12px'}}>
              {order.status === 'pending' && (
                <button 
                  onClick={() => updateStatus(order.id, 'confirmed')}
                  style={{
                    flex: 1,
                    padding: '18px',
                    background: '#4CAF50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '18px',
                    fontWeight: 'bold'
                  }}
                >
                  ✓ Accept
                </button>
              )}
              
              {order.status === 'confirmed' && (
                <button 
                  onClick={() => updateStatus(order.id, 'preparing')}
                  style={{
                    flex: 1,
                    padding: '18px',
                    background: '#2196F3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '18px',
                    fontWeight: 'bold'
                  }}
                >
                  🔥 Start Cooking
                </button>
              )}
              
              {order.status === 'preparing' && (
                <button 
                  onClick={() => updateStatus(order.id, 'ready')}
                  style={{
                    flex: 1,
                    padding: '18px',
                    background: '#9C27B0',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '18px',
                    fontWeight: 'bold'
                  }}
                >
                  ✓ Ready to Serve
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {orders.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '100px 20px',
          fontSize: '24px',
          color: '#666'
        }}>
          <div style={{fontSize: '80px', marginBottom: '20px'}}>😴</div>
          <h3 style={{margin: 0, fontSize: '28px'}}>No orders in queue</h3>
          <p style={{fontSize: '18px'}}>New orders will appear here</p>
        </div>
      )}
    </div>
  );
}

function getKitchenStatusColor(status) {
  const colors = {
    pending: '#FF9800',
    confirmed: '#4CAF50',
    preparing: '#2196F3',
    ready: '#9C27B0'
  };
  return colors[status] || '#999';
}
