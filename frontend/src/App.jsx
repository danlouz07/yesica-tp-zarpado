import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  // --- ESTADOS GLOBALES ---
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login'); // 'login', 'cliente', 'admin'
  const [errorMsg, setErrorMsg] = useState('');

  // --- ESTADOS CLIENTE ---
  const [packages, setPackages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStatus, setCheckoutStatus] = useState('idle'); // 'idle', 'processing', 'success'

  // --- ESTADOS VENDEDOR (ADMIN) ---
  const [sales, setSales] = useState([]);
  const [newPackage, setNewPackage] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    destino: '',
    imagen_url: ''
  });

  // Verificar si hay sesión guardada al iniciar la aplicación
  useEffect(() => {
    const savedUser = localStorage.getItem('usuario');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setView(parsedUser.rol === 'vendedor' ? 'admin' : 'cliente');
    }
  }, []);

  // Cargar paquetes cuando entramos a la vista cliente o admin
  useEffect(() => {
    if (view === 'cliente' || view === 'admin') {
      fetchPackages();
    }
    if (view === 'admin') {
      fetchSales();
    }
  }, [view]);

  // --- PETICIONES API ---
  const fetchPackages = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/paquetes`);
      if (res.ok) {
        const data = await res.json();
        setPackages(data);
      }
    } catch (error) {
      console.error('Error al cargar paquetes:', error);
    }
  };

  const fetchSales = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/ventas`);
      if (res.ok) {
        const data = await res.json();
        setSales(data);
      }
    } catch (error) {
      console.error('Error al cargar ventas:', error);
    }
  };

  // --- ACCIONES GENERALES ---
  const handleLogout = () => {
    localStorage.removeItem('usuario');
    setUser(null);
    setView('login');
    setCart([]);
    setErrorMsg('');
  };

  // --- LÓGICA DE LOGIN ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (res.ok) {
        setUser(data);
        localStorage.setItem('usuario', JSON.stringify(data));
        setView(data.rol === 'vendedor' ? 'admin' : 'cliente');
      } else {
        setErrorMsg(data.error || 'Error al iniciar sesión.');
      }
    } catch (error) {
      setErrorMsg('No se pudo conectar con el servidor backend.');
    }
  };

  // --- LÓGICA DEL CARRITO (CLIENTE) ---
  const addToCart = (pkg) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === pkg.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === pkg.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [...prevCart, { ...pkg, cantidad: 1 }];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.id === id) {
            const newQty = item.cantidad + delta;
            return newQty > 0 ? { ...item, cantidad: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const removeFromCart = (id) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + item.precio * item.cantidad, 0);
  };

  const handleCheckout = async () => {
    if (!user || cart.length === 0) return;

    setCheckoutStatus('processing');

    const orderData = {
      usuario_id: user.id,
      total: calculateTotal(),
      items: cart.map((item) => ({
        paquete_id: item.id,
        cantidad: item.cantidad,
        precio_unitario: item.precio
      }))
    };

    try {
      const res = await fetch(`${API_BASE_URL}/ventas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      if (res.ok) {
        setCheckoutStatus('success');
        setCart([]); // Vaciar el carrito
        
        // Simular pantalla de éxito durante 3 segundos antes de volver al catálogo
        setTimeout(() => {
          setCheckoutStatus('idle');
          setIsCartOpen(false);
        }, 3000);
      } else {
        alert('Hubo un problema al procesar su compra en el servidor.');
        setCheckoutStatus('idle');
      }
    } catch (error) {
      alert('Error de red al intentar comprar.');
      setCheckoutStatus('idle');
    }
  };

  // --- LÓGICA DE VENDEDOR / ADMIN ---
  const handleCreatePackage = async (e) => {
    e.preventDefault();
    if (!newPackage.nombre || !newPackage.descripcion || !newPackage.precio || !newPackage.destino) {
      alert('Por favor completa los campos requeridos.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/paquetes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPackage)
      });

      if (res.ok) {
        alert('¡Paquete creado con éxito!');
        setNewPackage({
          nombre: '',
          descripcion: '',
          precio: '',
          destino: '',
          imagen_url: ''
        });
        fetchPackages(); // Refrescar catálogo local
      } else {
        const errData = await res.json();
        alert(`Error: ${errData.error}`);
      }
    } catch (error) {
      alert('Error al intentar agregar el paquete.');
    }
  };

  const handleUpdateStatus = async (saleId, nuevoEstado) => {
    try {
      const res = await fetch(`${API_BASE_URL}/ventas/${saleId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (res.ok) {
        // Actualizar el estado de la venta localmente
        setSales((prevSales) =>
          prevSales.map((sale) =>
            sale.id === saleId ? { ...sale, estado: nuevoEstado } : sale
          )
        );
      } else {
        alert('No se pudo actualizar el estado de la venta.');
      }
    } catch (error) {
      alert('Error de red al actualizar estado.');
    }
  };

  // --- FILTRO DE PAQUETES ---
  const filteredPackages = packages.filter((pkg) => {
    const query = searchQuery.toLowerCase();
    return (
      pkg.destino.toLowerCase().includes(query) ||
      pkg.nombre.toLowerCase().includes(query)
    );
  });

  return (
    <div>
      {/* BARRA DE NAVEGACIÓN */}
      <nav className="navbar">
        <div className="navbar-container">
          <a className="logo" onClick={() => user?.rol === 'vendedor' ? setView('admin') : setView('cliente')}>
            Viajes<span>Despegar</span>
          </a>
          {user && (
            <div className="nav-actions">
              <span className="user-info">
                Sesión: <strong>{user.email}</strong> ({user.rol === 'vendedor' ? 'Vendedor' : 'Cliente'})
              </span>
              <button onClick={handleLogout} className="btn-logout">
                Cerrar Sesión
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* VISTA 1: LOGIN */}
      {view === 'login' && (
        <div className="login-container">
          <div className="login-card">
            <h2 className="login-title">¡Hola! Para empezar</h2>
            <p className="login-subtitle">Iniciá sesión para ver ofertas o gestionar ventas</p>

            {errorMsg && <div className="error-message">{errorMsg}</div>}

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="email">Correo Electrónico</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  placeholder="ejemplo@correo.com"
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">Contraseña</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  required
                  placeholder="••••••••"
                  className="form-control"
                />
              </div>
              <button type="submit" className="btn-primary">Ingresar</button>
            </form>

            <div className="login-demo-helper">
              <p><strong>Cuentas de prueba para el proyecto:</strong></p>
              <p>• <strong>Cliente:</strong> cliente@test.com / user123</p>
              <p>• <strong>Vendedor:</strong> vendedor@test.com / admin123</p>
            </div>
          </div>
        </div>
      )}

      {/* VISTA 2: CLIENTE */}
      {view === 'cliente' && (
        <div className="main-layout">
          {/* SECCIÓN DE BÚSQUEDA */}
          <header className="search-section">
            <h2>Buscá tus paquetes turísticos</h2>
            <p>Los mejores destinos a un solo clic de distancia</p>
            <div className="search-bar">
              <div className="search-input-wrapper">
                <input
                  type="text"
                  placeholder="Ingresá un destino (ej. Bariloche, Mendoza, Iguazú...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
            </div>
          </header>

          {/* CATÁLOGO DE PAQUETES */}
          <main className="catalog-container">
            <div className="catalog-grid">
              {filteredPackages.length > 0 ? (
                filteredPackages.map((pkg) => (
                  <article key={pkg.id} className="package-card">
                    <img
                      src={pkg.imagen_url}
                      alt={pkg.nombre}
                      className="package-img"
                    />
                    <div className="package-content">
                      <span className="package-tag">{pkg.destino}</span>
                      <h3 className="package-title">{pkg.nombre}</h3>
                      <p className="package-desc">{pkg.descripcion}</p>
                      
                      <div className="package-footer">
                        <div className="price-wrapper">
                          <span className="price-label">Precio final por persona</span>
                          <span className="price-amount">${pkg.precio.toLocaleString('es-AR')}</span>
                        </div>
                        <button
                          onClick={() => addToCart(pkg)}
                          className="btn-add-cart"
                        >
                          Comprar
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <p className="cart-empty">No se encontraron paquetes para ese destino.</p>
              )}
            </div>
          </main>

          {/* BOTÓN FLOTANTE CARRITO */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="cart-floating-btn"
            title="Ver carrito de compras"
          >
            🛒
            {cart.length > 0 && (
              <span className="cart-count">
                {cart.reduce((acc, curr) => acc + curr.cantidad, 0)}
              </span>
            )}
          </button>

          {/* SIDEBAR DEL CARRITO */}
          {isCartOpen && (
            <div className="cart-sidebar-backdrop" onClick={() => checkoutStatus === 'idle' && setIsCartOpen(false)}>
              <div className="cart-sidebar" onClick={(e) => e.stopPropagation()}>
                <div className="cart-header">
                  <h3>Mi Carrito</h3>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="btn-close"
                    disabled={checkoutStatus === 'processing'}
                  >
                    ✖
                  </button>
                </div>

                {checkoutStatus === 'processing' ? (
                  <div className="loading-overlay">
                    <div className="spinner"></div>
                    <h4>Procesando Pago Seguro...</h4>
                    <p>Por favor espera 2 segundos, estamos validando la compra con el servidor.</p>
                  </div>
                ) : checkoutStatus === 'success' ? (
                  <div className="success-overlay">
                    <div className="success-icon">✓</div>
                    <h4>¡Pago Aprobado!</h4>
                    <p>Tu orden ha sido registrada con éxito en el sistema. ¡Buen viaje!</p>
                  </div>
                ) : (
                  <>
                    <div className="cart-items-list">
                      {cart.length > 0 ? (
                        cart.map((item) => (
                          <div key={item.id} className="cart-item">
                            <img
                              src={item.imagen_url}
                              alt={item.nombre}
                              className="cart-item-img"
                            />
                            <div className="cart-item-details">
                              <h4 className="cart-item-title">{item.nombre}</h4>
                              <p className="cart-item-price">${item.precio.toLocaleString('es-AR')} c/u</p>
                              
                              <div className="cart-item-qty">
                                <button
                                  onClick={() => updateCartQty(item.id, -1)}
                                  className="btn-qty"
                                >
                                  -
                                </button>
                                <span>{item.cantidad}</span>
                                <button
                                  onClick={() => updateCartQty(item.id, 1)}
                                  className="btn-qty"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                            <div>
                              <p className="price-tag">${(item.precio * item.cantidad).toLocaleString('es-AR')}</p>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="btn-remove-item"
                              >
                                Eliminar
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="cart-empty">El carrito está vacío. ¡Agregá algún paquete!</p>
                      )}
                    </div>

                    {cart.length > 0 && (
                      <div className="cart-footer">
                        <div className="cart-total-row">
                          <span>Total:</span>
                          <span>${calculateTotal().toLocaleString('es-AR')}</span>
                        </div>
                        <button
                          onClick={handleCheckout}
                          className="btn-secondary-action"
                        >
                          Finalizar Compra
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* VISTA 3: VENDEDOR (ADMIN) */}
      {view === 'admin' && (
        <div className="admin-layout">
          {/* COLUMNA IZQUIERDA: FORMULARIO */}
          <aside className="admin-sidebar-form">
            <h3>Cargar Nuevo Paquete</h3>
            <form onSubmit={handleCreatePackage}>
              <div className="form-group">
                <label>Nombre del Paquete *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Paquete Ushuaia Premium"
                  value={newPackage.nombre}
                  onChange={(e) => setNewPackage({ ...newPackage, nombre: e.target.value })}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Destino *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Ushuaia"
                  value={newPackage.destino}
                  onChange={(e) => setNewPackage({ ...newPackage, destino: e.target.value })}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Precio Final ($) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="Ej: 155000"
                  value={newPackage.precio}
                  onChange={(e) => setNewPackage({ ...newPackage, precio: e.target.value })}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Descripción del Viaje *</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Ej: Vuelo ida y vuelta + 4 noches con excursión al Parque Nacional Tierra del Fuego..."
                  value={newPackage.descripcion}
                  onChange={(e) => setNewPackage({ ...newPackage, descripcion: e.target.value })}
                  className="form-control"
                  style={{ fontFamily: 'inherit', resize: 'vertical' }}
                />
              </div>
              <div className="form-group">
                <label>URL de Imagen (Opcional)</label>
                <input
                  type="url"
                  placeholder="Ej: https://imagenes.com/viaje.jpg"
                  value={newPackage.imagen_url}
                  onChange={(e) => setNewPackage({ ...newPackage, imagen_url: e.target.value })}
                  className="form-control"
                />
              </div>
              <button type="submit" className="btn-primary">Crear Paquete</button>
            </form>
          </aside>

          {/* COLUMNA DERECHA: REGISTRO DE VENTAS */}
          <main className="admin-main-panel">
            <section className="admin-card-list">
              <h3>Registro de Compras Recibidas</h3>
              <div className="table-responsive">
                {sales.length > 0 ? (
                  <table className="sales-table">
                    <thead>
                      <tr>
                        <th>ID Orden</th>
                        <th>Cliente</th>
                        <th>Fecha</th>
                        <th>Detalle de Productos</th>
                        <th>Total</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sales.map((sale) => (
                        <tr key={sale.id}>
                          <td><strong># {sale.id}</strong></td>
                          <td>{sale.cliente_email}</td>
                          <td>{new Date(sale.fecha).toLocaleString('es-AR')}</td>
                          <td>
                            <ul className="order-items-list">
                              {sale.detalles?.map((det) => (
                                <li key={det.id}>
                                  • {det.paquete_nombre} x{det.cantidad} (${det.precio_unitario.toLocaleString('es-AR')})
                                </li>
                              ))}
                            </ul>
                          </td>
                          <td className="price-tag">${sale.total.toLocaleString('es-AR')}</td>
                          <td>
                            <span className={`badge badge-${sale.estado}`}>
                              {sale.estado}
                            </span>
                          </td>
                          <td>
                            {sale.estado === 'pendiente' && (
                              <div className="action-buttons">
                                <button
                                  onClick={() => handleUpdateStatus(sale.id, 'entregado')}
                                  className="btn-action-success"
                                  title="Marcar como entregado y finalizado"
                                >
                                  Entregar
                                </button>
                                <button
                                  onClick={() => handleUpdateStatus(sale.id, 'anulado')}
                                  className="btn-action-danger"
                                  title="Anular esta orden de compra"
                                >
                                  Anular
                                </button>
                              </div>
                            )}
                            {sale.estado !== 'pendiente' && (
                              <span style={{ fontSize: '0.8rem', color: 'gray' }}>Sin acciones</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="cart-empty" style={{ padding: '2rem 0' }}>Aún no se registraron ventas en el sistema.</p>
                )}
              </div>
            </section>
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
