import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function AdminDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [tables, setTables] = useState([]);
  const [users, setUsers] = useState([]);
  const [config, setConfig] = useState({});

  useEffect(() => {
    loadData();
  }, [tab]);

  const loadData = async () => {
    try {
      if (tab === 'categories') {
        const res = await api.admin.categories.list();
        setCategories(res.data);
      } else if (tab === 'dishes') {
        const res = await api.admin.dishes.list();
        setDishes(res.data);
        const catRes = await api.admin.categories.list();
        setCategories(catRes.data);
      } else if (tab === 'tables') {
        const res = await api.admin.tables.list();
        setTables(res.data);
      } else if (tab === 'users') {
        const res = await api.admin.users.list();
        setUsers(res.data);
      } else if (tab === 'config') {
        const res = await api.config.get();
        setConfig(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await api.auth.logout();
    onLogout();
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
        <h1 style={{margin: 0, fontSize: '24px'}}>🎛️ Admin Dashboard</h1>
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

      <div style={{display: 'flex', gap: '20px', padding: '30px', maxWidth: '1400px', margin: '0 auto'}}>
        <nav style={{
          width: '220px',
          background: 'white',
          padding: '20px',
          borderRadius: '12px',
          height: 'fit-content',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          {[
            {key: 'categories', label: '📁 Categories'},
            {key: 'dishes', label: '🍽️ Dishes'},
            {key: 'tables', label: '🪑 Tables'},
            {key: 'users', label: '👥 Users'},
            {key: 'config', label: '⚙️ Settings'}
          ].map(item => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              style={{
                width: '100%',
                padding: '14px',
                marginBottom: '10px',
                background: tab === item.key ? '#667eea' : 'transparent',
                color: tab === item.key ? 'white' : '#333',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '15px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <main style={{
          flex: 1,
          background: 'white',
          padding: '30px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          {tab === 'categories' && <CategoriesTab categories={categories} onReload={loadData} />}
          {tab === 'dishes' && <DishesTab dishes={dishes} categories={categories} onReload={loadData} />}
          {tab === 'tables' && <TablesTab tables={tables} onReload={loadData} />}
          {tab === 'users' && <UsersTab users={users} onReload={loadData} />}
          {tab === 'config' && <ConfigTab config={config} onReload={loadData} />}
        </main>
      </div>
    </div>
  );
}

function CategoriesTab({ categories, onReload }) {
  const [form, setForm] = useState({ name: '', display_order: 0 });

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.admin.categories.create(form);
    setForm({ name: '', display_order: 0 });
    onReload();
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this category?')) {
      await api.admin.categories.delete(id);
      onReload();
    }
  };

  return (
    <div>
      <h2 style={{marginTop: 0, marginBottom: '25px', fontSize: '22px'}}>Categories Management</h2>
      
      <form onSubmit={handleAdd} style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '30px',
        padding: '20px',
        background: '#f9f9f9',
        borderRadius: '8px'
      }}>
        <input
          placeholder="Category name (e.g., Beverages)"
          value={form.name}
          onChange={(e) => setForm({...form, name: e.target.value})}
          style={{
            flex: 1,
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '15px'
          }}
          required
        />
        <input
          type="number"
          placeholder="Display Order"
          value={form.display_order}
          onChange={(e) => setForm({...form, display_order: e.target.value})}
          style={{
            width: '120px',
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '15px'
          }}
        />
        <button type="submit" style={{
          padding: '12px 24px',
          background: '#667eea',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '15px'
        }}>
          Add Category
        </button>
      </form>

      <table style={{width: '100%', borderCollapse: 'collapse'}}>
        <thead>
          <tr style={{background: '#f5f5f5', borderBottom: '2px solid #e0e0e0'}}>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Name</th>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Display Order</th>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Status</th>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map(cat => (
            <tr key={cat.id} style={{borderBottom: '1px solid #f0f0f0'}}>
              <td style={{padding: '12px'}}>{cat.name}</td>
              <td style={{padding: '12px'}}>{cat.display_order}</td>
              <td style={{padding: '12px'}}>
                <span style={{
                  padding: '4px 12px',
                  background: cat.active ? '#e8f5e9' : '#ffebee',
                  color: cat.active ? '#2e7d32' : '#c62828',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontWeight: '500'
                }}>
                  {cat.active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td style={{padding: '12px'}}>
                <button 
                  onClick={() => handleDelete(cat.id)} 
                  style={{
                    padding: '6px 16px',
                    background: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {categories.length === 0 && (
        <div style={{textAlign: 'center', padding: '40px', color: '#999'}}>
          No categories yet. Add your first category above!
        </div>
      )}
    </div>
  );
}

function DishesTab({ dishes, categories, onReload }) {
  const [form, setForm] = useState({ 
    category_id: '', 
    name: '', 
    price: '', 
    description: '', 
    display_order: 0 
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.admin.dishes.create(form);
    setForm({ category_id: '', name: '', price: '', description: '', display_order: 0 });
    onReload();
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this dish?')) {
      await api.admin.dishes.delete(id);
      onReload();
    }
  };

  const toggleAvailability = async (dish) => {
    await api.admin.dishes.update(dish.id, { ...dish, available: !dish.available });
    onReload();
  };

  return (
    <div>
      <h2 style={{marginTop: 0, marginBottom: '25px', fontSize: '22px'}}>Dishes Management</h2>
      
      <form onSubmit={handleAdd} style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '15px',
        marginBottom: '30px',
        padding: '20px',
        background: '#f9f9f9',
        borderRadius: '8px'
      }}>
        <select
          value={form.category_id}
          onChange={(e) => setForm({...form, category_id: e.target.value})}
          style={{
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '15px'
          }}
          required
        >
          <option value="">Select Category</option>
          {categories.filter(c => c.active).map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        
        <input
          placeholder="Dish name"
          value={form.name}
          onChange={(e) => setForm({...form, name: e.target.value})}
          style={{
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '15px'
          }}
          required
        />
        
        <input
          type="number"
          step="0.01"
          placeholder="Price (₹)"
          value={form.price}
          onChange={(e) => setForm({...form, price: e.target.value})}
          style={{
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '15px'
          }}
          required
        />
        
        <input
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({...form, description: e.target.value})}
          style={{
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '15px'
          }}
        />
        
        <button type="submit" style={{
          gridColumn: 'span 2',
          padding: '12px',
          background: '#667eea',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '15px'
        }}>
          Add Dish
        </button>
      </form>

      <table style={{width: '100%', borderCollapse: 'collapse'}}>
        <thead>
          <tr style={{background: '#f5f5f5', borderBottom: '2px solid #e0e0e0'}}>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Category</th>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Name</th>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Price</th>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Available</th>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {dishes.map(dish => (
            <tr key={dish.id} style={{borderBottom: '1px solid #f0f0f0'}}>
              <td style={{padding: '12px'}}>{dish.category_name}</td>
              <td style={{padding: '12px'}}><strong>{dish.name}</strong></td>
              <td style={{padding: '12px'}}>₹{Number(dish.price).toFixed(2)}</td>
              <td style={{padding: '12px'}}>
                <button
                  onClick={() => toggleAvailability(dish)}
                  style={{
                    padding: '4px 12px',
                    background: dish.available ? '#4CAF50' : '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  {dish.available ? 'Available' : 'Unavailable'}
                </button>
              </td>
              <td style={{padding: '12px'}}>
                <button 
                  onClick={() => handleDelete(dish.id)} 
                  style={{
                    padding: '6px 16px',
                    background: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {dishes.length === 0 && (
        <div style={{textAlign: 'center', padding: '40px', color: '#999'}}>
          No dishes yet. Add your first dish above!
        </div>
      )}
    </div>
  );
}

function TablesTab({ tables, onReload }) {
  const [tableNumber, setTableNumber] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.admin.tables.create({ table_number: tableNumber });
    setTableNumber('');
    onReload();
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this table?')) {
      await api.admin.tables.delete(id);
      onReload();
    }
  };

  const downloadQR = (table) => {
    const link = document.createElement('a');
    link.download = `table-${table.table_number}-qr.png`;
    link.href = table.qr_code;
    link.click();
  };

  return (
    <div>
      <h2 style={{marginTop: 0, marginBottom: '25px', fontSize: '22px'}}>Tables & QR Codes</h2>
      
      <form onSubmit={handleAdd} style={{
        display: 'flex',
        gap: '10px',
        marginBottom: '30px',
        padding: '20px',
        background: '#f9f9f9',
        borderRadius: '8px'
      }}>
        <input
          placeholder="Table number (e.g., 1, A1, VIP-1)"
          value={tableNumber}
          onChange={(e) => setTableNumber(e.target.value)}
          style={{
            flex: 1,
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '15px'
          }}
          required
        />
        <button type="submit" style={{
          padding: '12px 24px',
          background: '#667eea',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '15px'
        }}>
          Generate QR Code
        </button>
      </form>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '20px'
      }}>
        {tables.map(table => (
          <div key={table.id} style={{
            border: '2px solid #e0e0e0',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center',
            background: 'white'
          }}>
            <h3 style={{margin: '0 0 15px 0', fontSize: '20px'}}>Table {table.table_number}</h3>
            <img 
              src={table.qr_code} 
              alt="QR Code" 
              style={{
                width: '180px',
                height: '180px',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                padding: '10px'
              }} 
            />
            <div style={{display: 'flex', gap: '10px', marginTop: '15px'}}>
              <button 
                onClick={() => downloadQR(table)} 
                style={{
                  flex: 1,
                  padding: '10px',
                  background: '#4CAF50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Download
              </button>
              <button 
                onClick={() => handleDelete(table.id)} 
                style={{
                  flex: 1,
                  padding: '10px',
                  background: '#f44336',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {tables.length === 0 && (
        <div style={{textAlign: 'center', padding: '40px', color: '#999'}}>
          No tables yet. Create your first table and QR code above!
        </div>
      )}
    </div>
  );
}

function UsersTab({ users, onReload }) {
  const [form, setForm] = useState({ 
    username: '', 
    password: '', 
    role: 'reception', 
    pin: '' 
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.admin.users.create(form);
    setForm({ username: '', password: '', role: 'reception', pin: '' });
    onReload();
  };

  return (
    <div>
      <h2 style={{marginTop: 0, marginBottom: '25px', fontSize: '22px'}}>Users Management</h2>
      
      <form onSubmit={handleAdd} style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '15px',
        marginBottom: '30px',
        padding: '20px',
        background: '#f9f9f9',
        borderRadius: '8px'
      }}>
        <input
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({...form, username: e.target.value})}
          style={{
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '15px'
          }}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({...form, password: e.target.value})}
          style={{
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '15px'
          }}
          required
        />
        <select
          value={form.role}
          onChange={(e) => setForm({...form, role: e.target.value})}
          style={{
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '15px'
          }}
        >
          <option value="reception">Reception</option>
          <option value="kitchen">Kitchen</option>
          <option value="admin">Admin</option>
        </select>
        <input
          placeholder="PIN (optional, 4-6 digits)"
          value={form.pin}
          onChange={(e) => setForm({...form, pin: e.target.value.replace(/\D/g, '')})}
          maxLength="6"
          style={{
            padding: '12px',
            border: '2px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '15px'
          }}
        />
        <button type="submit" style={{
          gridColumn: 'span 2',
          padding: '12px',
          background: '#667eea',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '15px'
        }}>
          Add User
        </button>
      </form>

      <table style={{width: '100%', borderCollapse: 'collapse'}}>
        <thead>
          <tr style={{background: '#f5f5f5', borderBottom: '2px solid #e0e0e0'}}>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Username</th>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Role</th>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>PIN</th>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Status</th>
            <th style={{padding: '12px', textAlign: 'left', fontWeight: '600'}}>Created</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id} style={{borderBottom: '1px solid #f0f0f0'}}>
              <td style={{padding: '12px'}}><strong>{user.username}</strong></td>
              <td style={{padding: '12px'}}>
                <span style={{
                  padding: '4px 12px',
                  background: user.role === 'admin' ? '#e3f2fd' : user.role === 'reception' ? '#f3e5f5' : '#fff3e0',
                  color: user.role === 'admin' ? '#1976d2' : user.role === 'reception' ? '#7b1fa2' : '#e65100',
                  borderRadius: '12px',
                  fontSize: '13px',
                  textTransform: 'capitalize',
                  fontWeight: '500'
                }}>
                  {user.role}
                </span>
              </td>
              <td style={{padding: '12px'}}>{user.pin ? '✓ Set' : '—'}</td>
              <td style={{padding: '12px'}}>
                <span style={{
                  padding: '4px 12px',
                  background: user.active ? '#e8f5e9' : '#ffebee',
                  color: user.active ? '#2e7d32' : '#c62828',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontWeight: '500'
                }}>
                  {user.active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td style={{padding: '12px', fontSize: '14px', color: '#666'}}>
                {new Date(user.created_at).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ConfigTab({ config, onReload }) {
  const [form, setForm] = useState(config);

  useEffect(() => {
    setForm(config);
  }, [config]);

  const handleSave = async (e) => {
    e.preventDefault();
    await api.config.update(form);
    alert('Configuration saved successfully!');
    onReload();
  };

  return (
    <div>
      <h2 style={{marginTop: 0, marginBottom: '25px', fontSize: '22px'}}>Café Settings</h2>
      
      <form onSubmit={handleSave} style={{maxWidth: '600px'}}>
        <div style={{marginBottom: '25px'}}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontWeight: '600',
            fontSize: '15px'
          }}>
            Café Name
          </label>
          <input
            value={form.cafe_name || ''}
            onChange={(e) => setForm({...form, cafe_name: e.target.value})}
            style={{
              width: '100%',
              padding: '12px',
              border: '2px solid #e0e0e0',
              borderRadius: '6px',
              fontSize: '15px',
              boxSizing: 'border-box'
            }}
            placeholder="My Café"
          />
        </div>

        <div style={{marginBottom: '25px'}}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontWeight: '600',
            fontSize: '15px'
          }}>
            Theme Color
          </label>
          <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
            <input
              type="color"
              value={form.theme_color || '#667eea'}
              onChange={(e) => setForm({...form, theme_color: e.target.value})}
              style={{
                width: '80px',
                height: '45px',
                border: '2px solid #e0e0e0',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            />
            <input
              value={form.theme_color || '#667eea'}
              onChange={(e) => setForm({...form, theme_color: e.target.value})}
              style={{
                flex: 1,
                padding: '12px',
                border: '2px solid #e0e0e0',
                borderRadius: '6px',
                fontSize: '15px'
              }}
              placeholder="#667eea"
            />
          </div>
        </div>

        <div style={{marginBottom: '25px'}}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontWeight: '600',
            fontSize: '15px'
          }}>
            WhatsApp Number (for notifications)
          </label>
          <input
            placeholder="+919876543210"
            value={form.whatsapp_number || ''}
            onChange={(e) => setForm({...form, whatsapp_number: e.target.value})}
            style={{
              width: '100%',
              padding: '12px',
              border: '2px solid #e0e0e0',
              borderRadius: '6px',
              fontSize: '15px',
              boxSizing: 'border-box'
            }}
          />
          <small style={{color: '#666', fontSize: '13px', marginTop: '5px', display: 'block'}}>
            Format: +[country code][number] (e.g., +919876543210)
          </small>
        </div>

        <button type="submit" style={{
          padding: '14px 40px',
          background: '#667eea',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '16px'
        }}>
          Save Configuration
        </button>
      </form>
    </div>
  );
}