import React from 'react';

function PantallaUsuario({
  searchQuery,
  setSearchQuery,
  cart,
  addToCart,
  updateCartQty,
  removeFromCart,
  calculateTotal,
  handleCheckout,
  checkoutStatus,
  isCartOpen,
  setIsCartOpen,
  filteredPackages
}) {
  const totalItems = cart.reduce((acc, curr) => acc + curr.cantidad, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* SECCIÓN BÚSQUEDA */}
      <div className="bg-blue-700 px-6 py-10 flex flex-col items-center text-center">
        <h2 className="text-white text-2xl font-bold mb-1">Buscá tus paquetes turísticos</h2>
        <p className="text-blue-200 text-sm mb-5">Los mejores destinos a un solo clic de distancia</p>
        <input
          type="text"
          placeholder="Ingresá un destino (ej. Bariloche, Mendoza, Iguazú...)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full max-w-xl rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
      </div>

      {/* CATÁLOGO */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {filteredPackages.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages.map((pkg) => (
              <div key={pkg.id} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                <img src={pkg.imagen_url} alt={pkg.nombre} className="w-full h-44 object-cover" />
                <div className="p-4 flex flex-col gap-2">
                  <span className="text-xs font-semibold text-blue-600 uppercase">{pkg.destino}</span>
                  <h3 className="text-base font-bold text-gray-800">{pkg.nombre}</h3>
                  <p className="text-sm text-gray-500 flex-1">{pkg.descripcion}</p>
                  <div className="flex items-end justify-between pt-3 border-t border-gray-100 mt-2">
                    <div>
                      <p className="text-xs text-gray-400">Precio por persona</p>
                      <p className="text-lg font-bold text-gray-800">${pkg.precio.toLocaleString('es-AR')}</p>
                    </div>
                    <button
                      onClick={() => addToCart(pkg)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-md transition-colors"
                    >
                      Comprar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-400 py-12">No se encontraron paquetes para ese destino.</p>
        )}
      </div>

      {/* BOTÓN FLOTANTE CARRITO */}
      <button
        onClick={() => setIsCartOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white w-14 h-14 rounded-full shadow-md flex items-center justify-center text-xl z-40"
        title="Ver carrito"
      >
        🛒
        {totalItems > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
            {totalItems}
          </span>
        )}
      </button>

      {/* SIDEBAR CARRITO */}
      {isCartOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-50 flex justify-end"
          onClick={() => checkoutStatus === 'idle' && setIsCartOpen(false)}
        >
          <div
            className="bg-white w-full max-w-sm h-full flex flex-col shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header carrito */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-800">Mi Carrito</h3>
              <button
                onClick={() => setIsCartOpen(false)}
                disabled={checkoutStatus === 'processing'}
                className="text-gray-400 hover:text-gray-700 text-lg"
              >
                ✖
              </button>
            </div>

            {/* Estados del carrito */}
            {checkoutStatus === 'processing' && (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
                <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                <p className="font-semibold text-gray-700">Procesando Pago Seguro...</p>
                <p className="text-sm text-gray-400">Estamos validando tu compra con el servidor.</p>
              </div>
            )}

            {checkoutStatus === 'success' && (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
                <div className="w-14 h-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-2xl font-bold">
                  ✓
                </div>
                <p className="font-bold text-gray-800 text-lg">¡Pago Aprobado!</p>
                <p className="text-sm text-gray-500">Tu orden fue registrada con éxito. ¡Buen viaje!</p>
              </div>
            )}

            {checkoutStatus === 'idle' && (
              <>
                {/* Lista de items */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                  {cart.length > 0 ? cart.map((item) => (
                    <div key={item.id} className="flex gap-3 bg-gray-50 rounded-lg p-3 border border-gray-100">
                      <img src={item.imagen_url} alt={item.nombre} className="w-14 h-14 object-cover rounded-md" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-800">{item.nombre}</p>
                        <p className="text-xs text-gray-400">${item.precio.toLocaleString('es-AR')} c/u</p>
                        <div className="flex items-center gap-2 mt-1">
                          <button onClick={() => updateCartQty(item.id, -1)} className="w-6 h-6 border border-gray-300 rounded text-sm flex items-center justify-center hover:bg-gray-100">-</button>
                          <span className="text-sm">{item.cantidad}</span>
                          <button onClick={() => updateCartQty(item.id, 1)} className="w-6 h-6 border border-gray-300 rounded text-sm flex items-center justify-center hover:bg-gray-100">+</button>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-gray-700">${(item.precio * item.cantidad).toLocaleString('es-AR')}</p>
                        <button onClick={() => removeFromCart(item.id)} className="text-xs text-red-400 hover:text-red-600 mt-1">Eliminar</button>
                      </div>
                    </div>
                  )) : (
                    <p className="text-center text-gray-400 mt-10 text-sm">El carrito está vacío. ¡Agregá algún paquete!</p>
                  )}
                </div>

                {/* Footer carrito */}
                {cart.length > 0 && (
                  <div className="border-t border-gray-200 px-5 py-4">
                    <div className="flex justify-between text-base font-bold text-gray-800 mb-3">
                      <span>Total:</span>
                      <span>${calculateTotal().toLocaleString('es-AR')}</span>
                    </div>
                    <button
                      onClick={handleCheckout}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-md text-sm transition-colors"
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
  );
}

export default PantallaUsuario;
