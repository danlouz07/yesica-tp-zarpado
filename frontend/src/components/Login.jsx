import React from 'react';

function Login({ handleLogin, errorMsg }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white border border-gray-200 shadow-sm rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">¡Hola! Para empezar</h2>
        <p className="text-gray-500 text-sm mb-6">Iniciá sesión para ver ofertas o gestionar ventas</p>

        {errorMsg && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 text-sm px-4 py-3 rounded mb-4">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Correo Electrónico
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              placeholder="ejemplo@correo.com"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              id="password"
              name="password"
              required
              placeholder="••••••••"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-md text-sm transition-colors"
          >
            Ingresar
          </button>
        </form>

        <div className="mt-6 bg-gray-50 border border-dashed border-gray-300 rounded-md p-4 text-sm text-gray-500 space-y-1">
          <p className="font-semibold text-gray-700">Cuentas de prueba:</p>
          <p>• <strong>Cliente:</strong> cliente@test.com / user123</p>
          <p>• <strong>Vendedor:</strong> vendedor@test.com / admin123</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
