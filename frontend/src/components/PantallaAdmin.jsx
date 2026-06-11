import React from 'react';

function PantallaAdmin({ sales, newPackage, setNewPackage, handleCreatePackage, handleUpdateStatus }) {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* FORMULARIO DE CARGA */}
        <aside className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 h-fit">
          <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">Cargar Nuevo Paquete</h3>
          <form onSubmit={handleCreatePackage} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Paquete *</label>
              <input
                type="text"
                required
                placeholder="Ej: Paquete Ushuaia Premium"
                value={newPackage.nombre}
                onChange={(e) => setNewPackage({ ...newPackage, nombre: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Destino *</label>
              <input
                type="text"
                required
                placeholder="Ej: Ushuaia"
                value={newPackage.destino}
                onChange={(e) => setNewPackage({ ...newPackage, destino: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Precio Final ($) *</label>
              <input
                type="number"
                required
                min="1"
                placeholder="Ej: 155000"
                value={newPackage.precio}
                onChange={(e) => setNewPackage({ ...newPackage, precio: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descripción *</label>
              <textarea
                required
                rows="3"
                placeholder="Ej: Vuelo ida y vuelta + 4 noches con excursión..."
                value={newPackage.descripcion}
                onChange={(e) => setNewPackage({ ...newPackage, descripcion: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">URL de Imagen (Opcional)</label>
              <input
                type="url"
                placeholder="https://imagenes.com/viaje.jpg"
                value={newPackage.imagen_url}
                onChange={(e) => setNewPackage({ ...newPackage, imagen_url: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-md text-sm transition-colors"
            >
              Crear Paquete
            </button>
          </form>
        </aside>

        {/* TABLA DE VENTAS */}
        <main className="lg:col-span-2 bg-white border border-gray-200 rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">Registro de Compras</h3>
          {sales.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-gray-50 text-gray-600 font-semibold">
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2">Cliente</th>
                    <th className="px-3 py-2">Fecha</th>
                    <th className="px-3 py-2">Detalle</th>
                    <th className="px-3 py-2">Total</th>
                    <th className="px-3 py-2">Estado</th>
                    <th className="px-3 py-2">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale) => (
                    <tr key={sale.id} className="border-t border-gray-100 hover:bg-gray-50">
                      <td className="px-3 py-3 font-bold text-gray-700">#{sale.id}</td>
                      <td className="px-3 py-3 text-gray-600">{sale.cliente_email}</td>
                      <td className="px-3 py-3 text-gray-500">{new Date(sale.fecha).toLocaleString('es-AR')}</td>
                      <td className="px-3 py-3">
                        <ul className="space-y-0.5 text-gray-500">
                          {sale.detalles?.map((det) => (
                            <li key={det.id}>• {det.paquete_nombre} x{det.cantidad}</li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-3 py-3 font-bold text-gray-700">${sale.total.toLocaleString('es-AR')}</td>
                      <td className="px-3 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold uppercase ${
                          sale.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                          sale.estado === 'entregado' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {sale.estado}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        {sale.estado === 'pendiente' ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleUpdateStatus(sale.id, 'entregado')}
                              className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-medium px-3 py-1 rounded transition-colors"
                            >
                              Entregar
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(sale.id, 'anulado')}
                              className="bg-red-500 hover:bg-red-600 text-white text-xs font-medium px-3 py-1 rounded transition-colors"
                            >
                              Anular
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">Sin acciones</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-gray-400 py-10 text-sm">Aún no se registraron ventas en el sistema.</p>
          )}
        </main>
      </div>
    </div>
  );
}

export default PantallaAdmin;
