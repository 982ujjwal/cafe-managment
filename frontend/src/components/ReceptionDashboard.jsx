import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function ReceptionDashboard({ user, onLogout }) {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadOrders = async () => {
    try {
      const res = await api.reception.orders.list();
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
    await api.reception.orders.update(id, { status });
    loadOrders();
  };

  const viewOrderDetails = async (orderId) => {
    const res = await api.reception.orders.get(orderId);
    setSelectedOrder(res.data);
  };

  return (
    <div style={{minHeight: '100vh', background: '#f5f5f5'}}>
      <header style={{
        background: '#667eea',
        color: 'white',
        padding: '20px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{margin: 0, fontSize: '24px'}}>🧾 Reception - Orders</h1>
        <div style={{display: 'flex', alignItems: 'center', gap: '20px'}}>
          <span>Welcome, <strong>{user.username}</strong></span>
          <button 
            onClick={handleLogout} 
            style={{
              padding: '10px 20px',
              background: 'white',
              color: '#667eea',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <div style={{padding: '30px', maxWidth: '1400px', margin: '0 auto'}}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '20px'
        }}>
          {orders.map(order => (
            <div 
              key={order.id} 
              style={{
                background: 'white',
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                borderLeft: `5px solid ${getStatusColor(order.status)}`
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px'
              }}>
                <h3 style={{margin: 0, fontSize: '20px'}}>Order #{order.id}</h3>
                <span style={{
                  padding: '6px 14px',
                  background: getStatusColor(order.status),
                  color: 'white',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: '600',
                  textTransform: 'capitalize'
                }}>
                  {order.status}
                </span>
              </div>

              <div style={{marginBottom: '15px', color: '#555'}}>
                <p style={{margin: '5px 0', fontSize: '15px'}}>
                  <strong>Table:</strong> {order.table_number || 'N/A'}
                </p>
                {order.customer_name && (
                  <p style={{margin: '5px 0', fontSize: '15px'}}>
                    <strong>Customer:</strong> {order.customer_name}
                  </p>
                )}
                <p style={{margin: '5px 0', fontSize: '15px'}}>
                  <strong>Total:</strong> ₹{Number(order.total_amount).toFixed(2)}
                </p>
                <p style={{margin: '5px 0', fontSize: '13px', color: '#999'}}>
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>

              <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
                <button 
                  onClick={() => viewOrderDetails(order.id)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: '#2196F3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  View Details
                </button>
                
                {order.status === 'pending' && (
                  <button 
                    onClick={() => updateStatus(order.id, 'confirmed')}
                    style={{
                      flex: 1,
                      padding: '10px',
                      background: '#4CAF50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                  >
                    Confirm
                  </button>
                )}
                
                {order.status === 'ready' && (
                  <button 
                    onClick={() => updateStatus(order.id, 'served')}
                    style={{
                      flex: 1,
                      padding: '10px',
                      background: '#9C27B0',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                  >
                    Mark Served
                  </button>
                )}
                
                <button 
                  onClick={() => updateStatus(order.id, 'cancelled')}
                  style={{
                    padding: '10px 16px',
                    background: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </div>

        {orders.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '80px 20px',
            background: 'white',
            borderRadius: '12px',
            color: '#999'
          }}>
            <div style={{fontSize: '48px', marginBottom: '20px'}}>📭</div>
            <h3 style={{margin: 0, fontSize: '20px'}}>No active orders</h3>
            <p>New orders will appear here automatically</p>
          </div>
        )}
      </div>

      {selectedOrder && (
        <OrderDetailsModal 
          order={selectedOrder} 
          onClose={() => setSelectedOrder(null)} 
        />
      )}
    </div>
  );
}

function OrderDetailsModal({ order, onClose }) {
  return (
    <div 
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'white',
          padding: '30px',
          borderRadius: '12px',
          maxWidth: '500px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'auto'
        }}
      >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h2 style={{margin: 0}}>Order #{order.id}</h2>
          <button 
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#999'
            }}
          >
            ×
          </button>
        </div>

        <div style={{marginBottom: '20px'}}>
          <p><strong>Table:</strong> {order.table_number || 'N/A'}</p>
          <p><strong>Status:</strong> <span style={{
            padding: '4px 12px',
            background: getStatusColor(order.status),
            color: 'white',
            borderRadius: '12px',
            fontSize: '13px'
          }}>{order.status}</span></p>
          <p><strong>Time:</strong> {new Date(order.created_at).toLocaleString()}</p>
        </div>

        <h3 style={{marginBottom: '15px'}}>Items:</h3>
        <div style={{marginBottom: '20px'}}>
          {order.items?.map(item => (
            <div 
              key={item.id}
              style={{
                padding: '12px',
                background: '#f5f5f5',
                borderRadius: '8px',
                marginBottom: '10px'
              }}
            >
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <strong>{item.quantity}x {item.dish_name}</strong>
                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
              {item.notes && (
                <div style={{fontSize: '14px', color: '#666', marginTop: '5px'}}>
                  Note: {item.notes}
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{
          borderTop: '2px solid #e0e0e0',
          paddingTop: '15px',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '18px',
          fontWeight: 'bold'
        }}>
          <span>Total:</span>
          <span>₹{Number(order.total_amount).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

function getStatusColor(status) {
  const colors = {
    pending: '#FF9800',
    confirmed: '#4CAF50',
    preparing: '#2196F3',
    ready: '#9C27B0',
    served: '#607D8B',
    cancelled: '#f44336'
  };
  return colors[status] || '#999';
}
