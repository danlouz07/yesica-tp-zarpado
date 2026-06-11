import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import PantallaUsuario from './components/PantallaUsuario';
import PantallaAdmin from './components/PantallaAdmin';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  // --- ESTADOS GLOBALES ---
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login');
  const [errorMsg, setErrorMsg] = useState('');

  // --- ESTADOS CLIENTE ---
  const [packages, setPackages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStatus, setCheckoutStatus] = useState('idle');

  // --- ESTADOS ADMIN ---
  const [sales, setSales] = useState([]);
  const [newPackage, setNewPackage] = useState({
    nombre: '', descripcion: '', precio: '', destino: '', imagen_url: ''
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('usuario');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setView(parsedUser.rol === 'vendedor' ? 'admin' : 'cliente');
    }
  }, []);

  useEffect(() => {
    if (view === 'cliente' || view === 'admin') fetchPackages();
    if (view === 'admin') fetchSales();
  }, [view]);

  const fetchPackages = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/paquetes`);
      if (res.ok) setPackages(await res.json());
    } catch (error) {
      console.error('Error al cargar paquetes:', error);
    }
  };

  const fetchSales = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/ventas`);
      if (res.ok) setSales(await res.json());
    } catch (error) {
      console.error('Error al cargar ventas:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('usuario');
    setUser(null);
    setView('login');
    setCart([]);
    setErrorMsg('');
  };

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
    } catch {
      setErrorMsg('No se pudo conectar con el servidor backend.');
    }
  };

  const addToCart = (pkg) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === pkg.id);
      if (existing) return prev.map((i) => i.id === pkg.id ? { ...i, cantidad: i.cantidad + 1 } : i);
      return [...prev, { ...pkg, cantidad: 1 }];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev.map((i) => i.id === id ? { ...i, cantidad: i.cantidad + delta } : i)
          .filter((i) => i.cantidad > 0)
    );
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  const calculateTotal = () => cart.reduce((sum, i) => sum + i.precio * i.cantidad, 0);

  const handleCheckout = async () => {
    if (!user || cart.length === 0) return;
    setCheckoutStatus('processing');
    try {
      const res = await fetch(`${API_BASE_URL}/ventas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario_id: user.id,
          total: calculateTotal(),
          items: cart.map((i) => ({ paquete_id: i.id, cantidad: i.cantidad, precio_unitario: i.precio }))
        })
      });
      if (res.ok) {
        setCheckoutStatus('success');
        setCart([]);
        setTimeout(() => { setCheckoutStatus('idle'); setIsCartOpen(false); }, 3000);
      } else {
        alert('Hubo un problema al procesar su compra en el servidor.');
        setCheckoutStatus('idle');
      }
    } catch {
      alert('Error de red al intentar comprar.');
      setCheckoutStatus('idle');
    }
  };

  const handleCreatePackage = async (e) => {
    e.preventDefault();
    if (!newPackage.nombre || !newPackage.descripcion || !newPackage.precio || !newPackage.destino) {
      alert('Por favor completá los campos requeridos.');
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
        setNewPackage({ nombre: '', descripcion: '', precio: '', destino: '', imagen_url: '' });
        fetchPackages();
      } else {
        const err = await res.json();
        alert(`Error: ${err.error}`);
      }
    } catch {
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
        setSales((prev) => prev.map((s) => s.id === saleId ? { ...s, estado: nuevoEstado } : s));
      } else {
        alert('No se pudo actualizar el estado de la venta.');
      }
    } catch {
      alert('Error de red al actualizar estado.');
    }
  };

  const filteredPackages = packages.filter((pkg) => {
    const query = searchQuery.toLowerCase();
    return pkg.destino.toLowerCase().includes(query) || pkg.nombre.toLowerCase().includes(query);
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* NAVBAR */}
      <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <span
            onClick={() => user?.rol === 'vendedor' ? setView('admin') : setView('cliente')}
            className="text-xl font-bold text-blue-700 cursor-pointer select-none"
          >
            Viajes Argentina
          </span>
          {user && (
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-500">
                {user.email} · <span className="font-semibold capitalize">{user.rol}</span>
              </span>
              <button
                onClick={handleLogout}
                className="border border-gray-300 text-gray-600 hover:text-red-600 hover:border-red-400 px-3 py-1 rounded-md text-sm transition-colors"
              >
                Cerrar Sesión
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* VISTAS */}
      {view === 'login' && <Login handleLogin={handleLogin} errorMsg={errorMsg} />}

      {view === 'cliente' && (
        <PantallaUsuario
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          cart={cart}
          addToCart={addToCart}
          updateCartQty={updateCartQty}
          removeFromCart={removeFromCart}
          calculateTotal={calculateTotal}
          handleCheckout={handleCheckout}
          checkoutStatus={checkoutStatus}
          isCartOpen={isCartOpen}
          setIsCartOpen={setIsCartOpen}
          filteredPackages={filteredPackages}
        />
      )}

      {view === 'admin' && (
        <PantallaAdmin
          sales={sales}
          newPackage={newPackage}
          setNewPackage={setNewPackage}
          handleCreatePackage={handleCreatePackage}
          handleUpdateStatus={handleUpdateStatus}
        />
      )}
    </div>
  );
}

export default App;
