import React from 'react';

// Componente de Login: muestra el formulario de inicio de sesión
function Login({ handleLogin, errorMsg }) {
  return (
    // Fondo gris claro que ocupa toda la pantalla, centrado con flexbox
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">

      {/* Tarjeta blanca del formulario */}
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">

        {/* Título y subtítulo del login */}
        <h2 className="text-2xl font-bold text-indigo-900 mb-1 text-center">
          ¡Hola! Para empezar
        </h2>
        <p className="text-gray-500 text-sm text-center mb-6">
          Iniciá sesión para ver ofertas o gestionar ventas
        </p>

        {/* Si hay un error, lo mostramos en un cartelito rojo */}
        {errorMsg && (
          <div className="bg-red-100 text-red-700 border border-red-300 rounded-lg px-4 py-2 mb-4 text-sm">
            {errorMsg}
          </div>
        )}

        {/* Formulario de login - llama a handleLogin cuando se envía */}
        <form onSubmit={handleLogin} className="space-y-4">

          {/* Campo de email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Correo Electrónico
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              placeholder="ejemplo@correo.com"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          {/* Campo de contraseña */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              id="password"
              name="password"
              required
              placeholder="••••••••"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          {/* Botón de enviar el formulario */}
          <button
            type="submit"
            className="w-full bg-indigo-900 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition-colors"
          >
            Ingresar
          </button>
        </form>

        {/* Cartelito de ayuda con las cuentas de prueba del proyecto */}
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
          <p className="font-bold mb-1">Cuentas de prueba para el proyecto:</p>
          <p>• <strong>Cliente:</strong> cliente@test.com / user123</p>
          <p>• <strong>Vendedor:</strong> vendedor@test.com / admin123</p>
        </div>

      </div>
    </div>
  );
}

export default Login;
