import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';

export default function CustomerMenu() {
  const { tableNumber } = useParams();
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    loadMenu();
  }, [tableNumber]);

  const loadMenu = async () => {
    try {
      const res = await api.customer.menu(tableNumber);
      setMenu(res.data.menu);
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = (dish) => {
    const existing = cart.find(item => item.dish_id === dish.id);
    if (existing) {
      setCart(cart.map(item => 
        item.dish_id === dish.id 
          ? {...item, quantity: item.quantity + 1} 
          : item
      ));
    } else {
      setCart([...cart, {
        dish_id: dish.id,
        dish_name: dish.name,
        price: dish.price,
        quantity: 1,
        notes: ''
      }]);
    }
  };

  const removeFromCart = (dishId) => {
    setCart(cart.filter(item => item.dish_id !== dishId));
  };

  const updateQuantity = (dishId, quantity) => {
    if (quantity < 1) {
      removeFromCart(dishId);
    } else {
      setCart(cart.map(item => 
        item.dish_id === dishId ? {...item, quantity} : item
      ));
    }
  };

  const getTotalAmount = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      alert('Please add items to cart');
      return;
    }

    try {
      await api.customer.order({
        table_number: tableNumber || 'Walk-in',
        customer_name: customerName,
        items: cart,
        notes
      });
      setOrderPlaced(true);
      setCart([]);
      setCustomerName('');
      setNotes('');
      setTimeout(() => setOrderPlaced(false), 5000);
    } catch (err) {
      alert('Failed to place order. Please try again.');
    }
  };

  if (orderPlaced) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        textAlign: 'center',
        padding: '20px'
      }}>
        <div>
          <div style={{fontSize: '80px', marginBottom: '20px'}}>✅</div>
          <h1 style={{fontSize: '42px', marginBottom: '20px'}}>Order Placed Successfully!</h1>
          <p style={{fontSize: '20px', marginBottom: '30px'}}>
            Your order has been sent to the kitchen.
          </p>
          <button 
            onClick={() => window.location.reload()}
            style={{
              padding: '15px 40px',
              background: 'white',
              color: '#667eea',
              border: 'none',
              borderRadius: '8px',
              fontSize: '18px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Order More
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{minHeight: '100vh', background: '#f5f5f5'}}>
      <header style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '25px 20px',
        textAlign: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{margin: 0, fontSize: '28px', fontWeight: 'bold'}}>🍽️ Menu</h1>
        {tableNumber && (
          <p style={{margin: '10px 0 0 0', fontSize: '16px', opacity: 0.9}}>
            Table {tableNumber}
          </p>
        )}
      </header>

      <div style={{padding: '20px', maxWidth: '1200px', margin: '0 auto'}}>
        {menu.map(category => (
          <div key={category.id} style={{marginBottom: '40px'}}>
            <h2 style={{
              fontSize: '24px',
              marginBottom: '20px',
              color: '#333',
              paddingBottom: '10px',
              borderBottom: '3px solid #667eea'
            }}>
              {category.name}
            </h2>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '20px'
            }}>
              {category.dishes.map(dish => (
                <div 
                  key={dish.id}
                  style={{
                    background: 'white',
                    padding: '20px',
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  {dish.image_url && (
                    <img 
                      src={dish.image_url} 
                      alt={dish.name}
                      style={{
                        width: '100%',
                        height: '160px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        marginBottom: '15px'
                      }}
                    />
                  )}
                  
                  <h3 style={{margin: '0 0 8px 0', fontSize: '18px', color: '#333'}}>
                    {dish.name}
                  </h3>
                  
                  {dish.description && (
                    <p style={{
                      margin: '0 0 12px 0',
                      fontSize: '14px',
                      color: '#666',
                      lineHeight: '1.4'
                    }}>
                      {dish.description}
                    </p>
                  )}
                  
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 'auto'
                  }}>
                    <span style={{
                      fontSize: '20px',
                      fontWeight: 'bold',
                      color: '#667eea'
                    }}>
                      ₹{Number(dish.price).toFixed(2)}
                    </span>
                    
                    <button 
                      onClick={() => addToCart(dish)}
                      style={{
                        padding: '10px 20px',
                        background: '#667eea',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '15px',
                        fontWeight: '600'
                      }}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {menu.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            background: 'white',
            borderRadius: '12px'
          }}>
            <div style={{fontSize: '60px', marginBottom: '20px'}}>🍴</div>
            <h3 style={{color: '#999'}}>Menu is being prepared...</h3>
          </div>
        )}
      </div>

      {/* Fixed Cart Button */}
      {cart.length > 0 && (
        <button 
          onClick={() => setShowCart(true)}
          style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            padding: '18px 28px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            cursor: 'pointer',
            fontSize: '18px',
            fontWeight: 'bold',
            boxShadow: '0 4px 16px rgba(102, 126, 234, 0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            zIndex: 100
          }}
        >
          🛒 Cart ({cart.length})
          <span style={{
            background: 'white',
            color: '#667eea',
            padding: '4px 10px',
            borderRadius: '12px',
            fontSize: '16px'
          }}>
            ₹{getTotalAmount().toFixed(2)}
          </span>
        </button>
      )}

      {/* Cart Modal */}
      {showCart && (
        <div 
          onClick={() => setShowCart(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            zIndex: 1000
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'white',
              width: '100%',
              maxWidth: '600px',
              maxHeight: '80vh',
              borderRadius: '20px 20px 0 0',
              padding: '30px',
              overflow: 'auto'
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '25px'
            }}>
              <h2 style={{margin: 0, fontSize: '24px'}}>Your Cart</h2>
              <button 
                onClick={() => setShowCart(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '28px',
                  cursor: 'pointer',
                  color: '#999'
                }}
              >
                ×
              </button>
            </div>

            <div style={{marginBottom: '25px'}}>
              <input
                type="text"
                placeholder="Your name (optional)"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '8px',
                  fontSize: '15px',
                  marginBottom: '15px',
                  boxSizing: 'border-box'
                }}
              />
              
              <textarea
                placeholder="Special instructions (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="3"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '8px',
                  fontSize: '15px',
                  resize: 'vertical',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <div style={{marginBottom: '25px'}}>
              {cart.map(item => (
                <div 
                  key={item.dish_id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '15px',
                    background: '#f5f5f5',
                    borderRadius: '8px',
                    marginBottom: '12px'
                  }}
                >
                  <div style={{flex: 1}}>
                    <strong style={{fontSize: '16px'}}>{item.dish_name}</strong>
                    <div style={{fontSize: '14px', color: '#666', marginTop: '5px'}}>
                      ₹{Number(item.price).toFixed(2)} each
                    </div>
                  </div>
                  
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <button 
                      onClick={() => updateQuantity(item.dish_id, item.quantity - 1)}
                      style={{
                        width: '32px',
                        height: '32px',
                        background: '#e0e0e0',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '18px',
                        fontWeight: 'bold'
                      }}
                    >
                      −
                    </button>
                    
                    <span style={{
                      minWidth: '30px',
                      textAlign: 'center',
                      fontWeight: 'bold',
                      fontSize: '16px'
                    }}>
                      {item.quantity}
                    </span>
                    
                    <button 
                      onClick={() => updateQuantity(item.dish_id, item.quantity + 1)}
                      style={{
                        width: '32px',
                        height: '32px',
                        background: '#667eea',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '18px',
                        fontWeight: 'bold'
                      }}
                    >
                      +
                    </button>
                    
                    <button 
                      onClick={() => removeFromCart(item.dish_id)}
                      style={{
                        padding: '8px',
                        background: '#f44336',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        marginLeft: '10px'
                      }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div style={{
              borderTop: '2px solid #e0e0e0',
              paddingTop: '20px',
              marginBottom: '20px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '22px',
                fontWeight: 'bold',
                marginBottom: '20px'
              }}>
                <span>Total:</span>
                <span style={{color: '#667eea'}}>₹{getTotalAmount().toFixed(2)}</span>
              </div>

              <button 
                onClick={placeOrder}
                style={{
                  width: '100%',
                  padding: '16px',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                Place Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}