import React from 'react';

// CartSidebar: el panel del carrito que aparece a la derecha de la pantalla
// Recibe por props todo lo que necesita del App.jsx
function CartSidebar({
  isCartOpen,
  setIsCartOpen,
  cart,
  checkoutStatus,
  updateCartQty,
  removeFromCart,
  calculateTotal,
  handleCheckout,
}) {

  // Si el carrito está cerrado, no mostramos nada
  if (!isCartOpen) {
    return null;
  }

  return (
    // Fondo oscuro semitransparente que cubre toda la pantalla (bg-black/50 = 50% transparencia en Tailwind v4)
    <div
      className="fixed inset-0 bg-black/50 z-40"
      onClick={() => {
        // Solo se puede cerrar haciendo clic en el fondo si no estamos procesando
        if (checkoutStatus === 'idle') {
          setIsCartOpen(false);
        }
      }}
    >
      {/* Panel del carrito fijo a la derecha */}
      <div
        className="fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 flex flex-col"
        onClick={(e) => e.stopPropagation()} // Evita que se cierre al hacer clic adentro
      >

        {/* Encabezado del carrito con botón de cerrar */}
        <div className="flex items-center justify-between bg-indigo-900 text-white px-4 py-3">
          <h3 className="font-bold text-lg">Mi Carrito</h3>
          <button
            onClick={() => setIsCartOpen(false)}
            disabled={checkoutStatus === 'processing'}
            className="text-white hover:text-gray-300 font-bold text-xl disabled:opacity-50"
          >
            ✖
          </button>
        </div>

        {/* Pantalla de "Procesando pago..." */}
        {checkoutStatus === 'processing' && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-900 rounded-full animate-spin mb-4"></div>
            <h4 className="font-bold text-indigo-900 mb-2">Procesando Pago Seguro...</h4>
            <p className="text-gray-500 text-sm">Por favor espera 2 segundos, estamos validando la compra con el servidor.</p>
          </div>
        )}

        {/* Pantalla de "¡Pago Aprobado!" cuando la compra fue exitosa */}
        {checkoutStatus === 'success' && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-emerald-600 text-3xl font-bold">✓</span>
            </div>
            <h4 className="font-bold text-emerald-700 text-lg mb-2">¡Pago Aprobado!</h4>
            <p className="text-gray-500 text-sm">Tu orden ha sido registrada con éxito en el sistema. ¡Buen viaje!</p>
          </div>
        )}

        {/* Vista normal del carrito cuando no se está procesando nada */}
        {checkoutStatus === 'idle' && (
          <>
            {/* Lista de productos en el carrito */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <div key={item.id} className="flex items-start gap-3 border-b pb-3">
                    {/* Imagen chica del paquete */}
                    <img
                      src={item.imagen_url}
                      alt={item.nombre}
                      className="w-14 h-14 rounded object-cover flex-shrink-0"
                    />
                    {/* Detalles del item */}
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-gray-800">{item.nombre}</p>
                      <p className="text-gray-400 text-xs">${item.precio.toLocaleString('es-AR')} c/u</p>
                      {/* Botones para cambiar la cantidad */}
                      <div className="flex items-center gap-2 mt-1">
                        <button
                          onClick={() => updateCartQty(item.id, -1)}
                          className="w-6 h-6 bg-gray-200 hover:bg-gray-300 rounded text-sm font-bold"
                        >
                          -
                        </button>
                        <span className="text-sm">{item.cantidad}</span>
                        <button
                          onClick={() => updateCartQty(item.id, 1)}
                          className="w-6 h-6 bg-gray-200 hover:bg-gray-300 rounded text-sm font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    {/* Precio total del item y botón de eliminar */}
                    <div className="text-right">
                      <p className="font-bold text-indigo-900 text-sm">
                        ${(item.precio * item.cantidad).toLocaleString('es-AR')}
                      </p>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-400 hover:text-red-600 text-xs mt-1"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                // Mensaje cuando el carrito está vacío
                <p className="text-gray-400 text-sm text-center mt-8">
                  El carrito está vacío. ¡Agregá algún paquete!
                </p>
              )}
            </div>

            {/* Pie del carrito: total y botón de comprar - solo si hay items */}
            {cart.length > 0 && (
              <div className="border-t p-4 space-y-3">
                <div className="flex justify-between font-bold text-gray-800">
                  <span>Total:</span>
                  <span>${calculateTotal().toLocaleString('es-AR')}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded-lg transition-colors"
                >
                  Finalizar Compra
                </button>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}

export default CartSidebar;
