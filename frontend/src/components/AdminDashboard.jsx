import React from 'react';

// AdminDashboard: pantalla del vendedor
// Tiene el formulario para cargar paquetes y la tabla de ventas recibidas
function AdminDashboard({
  newPackage,
  setNewPackage,
  handleCreatePackage,
  sales,
  handleUpdateStatus,
}) {

  // Función para determinar el color del badge según el estado de la venta
  function getEstadoClases(estado) {
    if (estado === 'pendiente') {
      return 'bg-amber-100 text-amber-800 border border-amber-300';
    } else if (estado === 'entregado') {
      return 'bg-emerald-100 text-emerald-800 border border-emerald-300';
    } else if (estado === 'anulado') {
      return 'bg-red-100 text-red-800 border border-red-300';
    }
    // Por defecto, gris
    return 'bg-gray-100 text-gray-600';
  }

  return (
    // Layout de dos columnas: formulario a la izquierda, tabla a la derecha
    <div className="min-h-screen bg-slate-50 p-6 flex gap-6">

      {/* ============================================
          COLUMNA IZQUIERDA: FORMULARIO DE NUEVO PAQUETE
          ============================================ */}
      <aside className="w-80 flex-shrink-0">
        <div className="bg-white rounded-xl shadow p-5">
          <h3 className="font-bold text-indigo-900 text-lg mb-4 border-b pb-2">
            Cargar Nuevo Paquete
          </h3>

          {/* Formulario - llama a handleCreatePackage al enviarse */}
          <form onSubmit={handleCreatePackage} className="space-y-3">

            {/* Campo: Nombre del paquete */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Nombre del Paquete *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Paquete Ushuaia Premium"
                value={newPackage.nombre}
                onChange={(e) => setNewPackage({ ...newPackage, nombre: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            {/* Campo: Destino */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Destino *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Ushuaia"
                value={newPackage.destino}
                onChange={(e) => setNewPackage({ ...newPackage, destino: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            {/* Campo: Precio */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Precio Final ($) *
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="Ej: 155000"
                value={newPackage.precio}
                onChange={(e) => setNewPackage({ ...newPackage, precio: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            {/* Campo: Descripción */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Descripción del Viaje *
              </label>
              <textarea
                required
                rows="3"
                placeholder="Ej: Vuelo ida y vuelta + 4 noches..."
                value={newPackage.descripcion}
                onChange={(e) => setNewPackage({ ...newPackage, descripcion: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-vertical font-sans"
              />
            </div>

            {/* Campo: URL de imagen (opcional) */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                URL de Imagen (Opcional)
              </label>
              <input
                type="url"
                placeholder="Ej: https://imagenes.com/viaje.jpg"
                value={newPackage.imagen_url}
                onChange={(e) => setNewPackage({ ...newPackage, imagen_url: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>

            {/* Botón de enviar el formulario */}
            <button
              type="submit"
              className="w-full bg-indigo-900 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg text-sm transition-colors mt-2"
            >
              Crear Paquete
            </button>

          </form>
        </div>
      </aside>

      {/* ============================================
          COLUMNA DERECHA: TABLA DE VENTAS RECIBIDAS
          ============================================ */}
      <main className="flex-1 min-w-0">
        <div className="bg-white rounded-xl shadow p-5">
          <h3 className="font-bold text-indigo-900 text-lg mb-4 border-b pb-2">
            Registro de Compras Recibidas
          </h3>

          {/* Mostramos la tabla solo si hay ventas cargadas */}
          {sales.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-600 text-left">
                    <th className="px-3 py-2 font-semibold">ID Orden</th>
                    <th className="px-3 py-2 font-semibold">Cliente</th>
                    <th className="px-3 py-2 font-semibold">Fecha</th>
                    <th className="px-3 py-2 font-semibold">Detalle de Productos</th>
                    <th className="px-3 py-2 font-semibold">Total</th>
                    <th className="px-3 py-2 font-semibold">Estado</th>
                    <th className="px-3 py-2 font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-gray-50">

                      {/* ID de la orden */}
                      <td className="px-3 py-3 font-bold text-gray-700"># {sale.id}</td>

                      {/* Email del cliente */}
                      <td className="px-3 py-3 text-gray-600">{sale.cliente_email}</td>

                      {/* Fecha formateada en español argentino */}
                      <td className="px-3 py-3 text-gray-500 whitespace-nowrap">
                        {new Date(sale.fecha).toLocaleString('es-AR')}
                      </td>

                      {/* Lista de los productos comprados en esa orden */}
                      <td className="px-3 py-3">
                        <ul className="space-y-1">
                          {sale.detalles?.map((det) => (
                            <li key={det.id} className="text-gray-600">
                              • {det.paquete_nombre} x{det.cantidad} (${det.precio_unitario.toLocaleString('es-AR')})
                            </li>
                          ))}
                        </ul>
                      </td>

                      {/* Total de la venta en color azul */}
                      <td className="px-3 py-3 font-bold text-indigo-900 whitespace-nowrap">
                        ${sale.total.toLocaleString('es-AR')}
                      </td>

                      {/* Badge de estado con colores según corresponda */}
                      <td className="px-3 py-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getEstadoClases(sale.estado)}`}>
                          {sale.estado}
                        </span>
                      </td>

                      {/* Botones de acción - solo se muestran si el estado es "pendiente" */}
                      <td className="px-3 py-3">
                        {sale.estado === 'pendiente' ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleUpdateStatus(sale.id, 'entregado')}
                              title="Marcar como entregado y finalizado"
                              className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold px-3 py-1 rounded transition-colors"
                            >
                              Entregar
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(sale.id, 'anulado')}
                              title="Anular esta orden de compra"
                              className="bg-red-500 hover:bg-red-600 text-white text-xs font-semibold px-3 py-1 rounded transition-colors"
                            >
                              Anular
                            </button>
                          </div>
                        ) : (
                          // Si ya está cerrada, no hay acciones disponibles
                          <span className="text-xs text-gray-400">Sin acciones</span>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            // Mensaje cuando todavía no hay ventas registradas
            <p className="text-gray-400 text-sm text-center py-10">
              Aún no se registraron ventas en el sistema.
            </p>
          )}

        </div>
      </main>

    </div>
  );
}

export default AdminDashboard;
