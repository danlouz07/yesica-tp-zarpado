import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import ClienteDashboard from './components/ClienteDashboard';
import AdminDashboard from './components/AdminDashboard';

// Dirección base de la API del backend
const API_BASE_URL = 'http://localhost:5000/api';

// App: el "cerebro" de la aplicación
// Acá guardamos todos los estados y hacemos los fetch a la API
function App() {

  // --- ESTADOS GLOBALES ---
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login'); // puede ser 'login', 'cliente' o 'admin'
  const [errorMsg, setErrorMsg] = useState('');

  // --- ESTADOS DEL CLIENTE ---
  const [packages, setPackages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStatus, setCheckoutStatus] = useState('idle'); // 'idle', 'processing', 'success'

  // --- ESTADOS DEL VENDEDOR ---
  const [sales, setSales] = useState([]);
  const [newPackage, setNewPackage] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    destino: '',
    imagen_url: ''
  });

  // Acá verificamos si el usuario ya había iniciado sesión antes (localStorage)
  useEffect(() => {
    const savedUser = localStorage.getItem('usuario');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      // Decidimos qué pantalla mostrar según el rol
      if (parsedUser.rol === 'vendedor') {
        setView('admin');
      } else {
        setView('cliente');
      }
    }
  }, []);

  // Acá cargamos los datos cuando cambia la vista
  useEffect(() => {
    if (view === 'cliente' || view === 'admin') {
      fetchPackages(); // Siempre cargamos los paquetes
    }
    if (view === 'admin') {
      fetchSales(); // Las ventas solo las carga el vendedor
    }
  }, [view]);

  // --- PETICIONES A LA API ---

  // Trae todos los paquetes disponibles desde el backend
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

  // Trae todas las ventas registradas (solo para el admin)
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

  // Cierra la sesión del usuario y vuelve al login
  const handleLogout = () => {
    localStorage.removeItem('usuario');
    setUser(null);
    setView('login');
    setCart([]);
    setErrorMsg('');
  };

  // Manda el email y la contraseña al backend y guarda la sesión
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

  // --- LÓGICA DEL CARRITO ---

  // Agrega un paquete al carrito (si ya existe, suma la cantidad)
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

  // Suma o resta la cantidad de un item (si llega a 0, lo elimina)
  const updateCartQty = (id, delta) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.id === id) {
            const newQty = item.cantidad + delta;
            if (newQty > 0) {
              return { ...item, cantidad: newQty };
            } else {
              return null; // Lo marcamos para eliminar
            }
          }
          return item;
        })
        .filter(Boolean); // Eliminamos los que quedaron en null
    });
  };

  // Elimina un item del carrito por su id
  const removeFromCart = (id) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  // Calcula el precio total sumando precio * cantidad de cada item
  const calculateTotal = () => {
    return cart.reduce((total, item) => total + item.precio * item.cantidad, 0);
  };

  // Envía la orden de compra al backend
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
        setCart([]); // Vaciamos el carrito después de la compra

        // Mostramos la pantalla de éxito 3 segundos y volvemos al catálogo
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

  // --- LÓGICA DEL VENDEDOR ---

  // Manda el formulario de nuevo paquete al backend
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
        setNewPackage({ nombre: '', descripcion: '', precio: '', destino: '', imagen_url: '' });
        fetchPackages(); // Refrescamos el catálogo
      } else {
        const errData = await res.json();
        alert(`Error: ${errData.error}`);
      }
    } catch (error) {
      alert('Error al intentar agregar el paquete.');
    }
  };

  // Cambia el estado de una venta (pendiente → entregado o anulado)
  const handleUpdateStatus = async (saleId, nuevoEstado) => {
    try {
      const res = await fetch(`${API_BASE_URL}/ventas/${saleId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (res.ok) {
        // Actualizamos el estado en la lista local para no hacer otro fetch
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

  // --- RENDER: lo que se muestra en pantalla ---
  return (
    <div>
      {/* BARRA DE NAVEGACIÓN - aparece en todas las pantallas */}
      <nav className="bg-indigo-900 text-white px-6 py-3 flex items-center justify-between shadow">
        {/* Logo clickeable - lleva a la pantalla según el rol */}
        <a
          className="text-xl font-bold cursor-pointer"
          onClick={() => user?.rol === 'vendedor' ? setView('admin') : setView('cliente')}
        >
          Viajes<span className="text-orange-400">Argentina</span>
        </a>

        {/* Info del usuario y botón de cerrar sesión (solo si hay sesión activa) */}
        {user && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-indigo-200">
              Sesión: <strong className="text-white">{user.email}</strong>{' '}
              ({user.rol === 'vendedor' ? 'Vendedor' : 'Cliente'})
            </span>
            <button
              onClick={handleLogout}
              className="bg-white text-indigo-900 text-sm font-semibold px-3 py-1 rounded hover:bg-gray-100 transition-colors"
            >
              Cerrar Sesión
            </button>
          </div>
        )}
      </nav>

      {/* VISTA LOGIN */}
      {view === 'login' && (
        <Login handleLogin={handleLogin} errorMsg={errorMsg} />
      )}

      {/* VISTA CLIENTE */}
      {view === 'cliente' && (
        <ClienteDashboard
          packages={packages}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          cart={cart}
          isCartOpen={isCartOpen}
          setIsCartOpen={setIsCartOpen}
          checkoutStatus={checkoutStatus}
          addToCart={addToCart}
          updateCartQty={updateCartQty}
          removeFromCart={removeFromCart}
          calculateTotal={calculateTotal}
          handleCheckout={handleCheckout}
        />
      )}

      {/* VISTA VENDEDOR */}
      {view === 'admin' && (
        <AdminDashboard
          newPackage={newPackage}
          setNewPackage={setNewPackage}
          handleCreatePackage={handleCreatePackage}
          sales={sales}
          handleUpdateStatus={handleUpdateStatus}
        />
      )}
    </div>
  );
}

export default App;
