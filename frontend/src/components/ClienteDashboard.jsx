import React from 'react';
import CartSidebar from './CartSidebar';

// ClienteDashboard: pantalla principal del cliente
// Muestra el buscador, las tarjetas de paquetes y el botón flotante del carrito
function ClienteDashboard({
  packages,
  searchQuery,
  setSearchQuery,
  cart,
  isCartOpen,
  setIsCartOpen,
  checkoutStatus,
  addToCart,
  updateCartQty,
  removeFromCart,
  calculateTotal,
  handleCheckout,
}) {

  // Filtramos los paquetes según lo que escribe el usuario en el buscador
  const filteredPackages = packages.filter((pkg) => {
    const query = searchQuery.toLowerCase();
    const coincideDestino = pkg.destino.toLowerCase().includes(query);
    const coincideNombre = pkg.nombre.toLowerCase().includes(query);
    return coincideDestino || coincideNombre;
  });

  return (
    // Fondo gris claro para toda la pantalla del cliente
    <div className="min-h-screen bg-gray-100">

      {/* SECCIÓN DE BÚSQUEDA - franja azul oscura arriba */}
      <header className="bg-indigo-900 text-white py-10 px-4 text-center">
        <h2 className="text-2xl font-bold mb-1">Buscá tus paquetes turísticos</h2>
        <p className="text-indigo-200 text-sm mb-5">Los mejores destinos a un solo clic de distancia</p>

        {/* Caja de búsqueda con fondo blanco y borde para que se lea bien */}
        <div className="max-w-xl mx-auto">
          <input
            type="text"
            placeholder="Ingresá un destino (ej. Bariloche, Mendoza, Iguazú...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 rounded-lg text-gray-800 bg-white border-2 border-indigo-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 placeholder-gray-400"
          />
        </div>
      </header>

      {/* CATÁLOGO DE PAQUETES - grilla de tarjetas */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Si hay paquetes para mostrar, los mostramos uno por uno */}
          {filteredPackages.length > 0 ? (
            filteredPackages.map((pkg) => (
              <article key={pkg.id} className="bg-white rounded-xl shadow hover:shadow-md overflow-hidden flex flex-col">

                {/* Imagen del destino */}
                <img
                  src={pkg.imagen_url}
                  alt={pkg.nombre}
                  className="w-full h-44 object-cover"
                />

                {/* Contenido de la tarjeta */}
                <div className="p-4 flex flex-col flex-1">
                  {/* Etiqueta del destino */}
                  <span className="text-xs font-semibold text-orange-500 uppercase tracking-wide mb-1">
                    {pkg.destino}
                  </span>

                  {/* Nombre del paquete */}
                  <h3 className="font-bold text-gray-800 text-base mb-2">{pkg.nombre}</h3>

                  {/* Descripción */}
                  <p className="text-gray-500 text-sm flex-1">{pkg.descripcion}</p>

                  {/* Precio y botón de comprar */}
                  <div className="flex items-center justify-between mt-4">
                    <div>
                      <p className="text-xs text-gray-400">Precio final por persona</p>
                      <p className="text-lg font-bold text-indigo-900">
                        ${pkg.precio.toLocaleString('es-AR')}
                      </p>
                    </div>
                    <button
                      onClick={() => addToCart(pkg)}
                      className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-4 py-2 rounded-lg transition-colors"
                    >
                      Comprar
                    </button>
                  </div>
                </div>

              </article>
            ))
          ) : (
            // Mensaje cuando no hay resultados para el buscador
            <p className="col-span-3 text-center text-gray-400 py-12">
              No se encontraron paquetes para ese destino.
            </p>
          )}

        </div>
      </main>

      {/* BOTÓN FLOTANTE DEL CARRITO - aparece abajo a la derecha */}
      <button
        onClick={() => setIsCartOpen(true)}
        title="Ver carrito de compras"
        className="fixed bottom-6 right-6 bg-indigo-900 hover:bg-indigo-700 text-white w-14 h-14 rounded-full shadow-lg text-2xl flex items-center justify-center z-30 transition-colors"
      >
        🛒
        {/* Indicador de cantidad - solo aparece si hay items */}
        {cart.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
            {cart.reduce((acc, curr) => acc + curr.cantidad, 0)}
          </span>
        )}
      </button>

      {/* SIDEBAR DEL CARRITO - componente separado */}
      <CartSidebar
        isCartOpen={isCartOpen}
        setIsCartOpen={setIsCartOpen}
        cart={cart}
        checkoutStatus={checkoutStatus}
        updateCartQty={updateCartQty}
        removeFromCart={removeFromCart}
        calculateTotal={calculateTotal}
        handleCheckout={handleCheckout}
      />

    </div>
  );
}

export default ClienteDashboard;
