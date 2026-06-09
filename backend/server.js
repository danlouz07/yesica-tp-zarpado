const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Ruta al archivo de Base de Datos JSON
const dbPath = path.resolve(__dirname, 'database.json');

// Estructura de base de datos inicial (seed data)
const dbSemilla = {
  usuarios: [
    { id: 1, email: 'cliente@test.com', password: 'user123', rol: 'cliente' },
    { id: 2, email: 'vendedor@test.com', password: 'admin123', rol: 'vendedor' }
  ],
  paquetes: [
    {
      id: 1,
      nombre: 'Paquete Bariloche',
      descripcion: 'Vuelo directo ida y vuelta + 5 noches de hotel 3 estrellas céntrico + Excursión clásica al Circuito Chico y Cerro Catedral.',
      precio: 185000.00,
      destino: 'Bariloche',
      imagen_url: 'https://images.unsplash.com/photo-1590050752117-238cb061295a?q=80&w=600&auto=format&fit=crop'
    },
    {
      id: 2,
      nombre: 'Paquete Mendoza',
      descripcion: 'Bus semicama ida y vuelta + 4 noches en posada boutique + Degustación de vinos y almuerzo en bodega premium en Luján de Cuyo.',
      precio: 125000.00,
      destino: 'Mendoza',
      imagen_url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?q=80&w=600&auto=format&fit=crop'
    },
    {
      id: 3,
      nombre: 'Paquete Cataratas del Iguazú',
      descripcion: 'Vuelo ida y vuelta + Traslados incluidos + 4 noches de hotel con desayuno y pileta + Entrada guiada a las pasarelas del Parque Nacional.',
      precio: 142000.00,
      destino: 'Iguazu',
      imagen_url: 'https://images.unsplash.com/photo-1588612140411-fa52e46b9a97?q=80&w=600&auto=format&fit=crop'
    },
    {
      id: 4,
      nombre: 'Paquete Mar del Plata',
      descripcion: 'Bus de larga distancia ida y vuelta + 6 noches de hotel a 2 cuadras de la playa + Desayuno continental incluido.',
      precio: 89000.00,
      destino: 'Mar del Plata',
      imagen_url: 'https://images.unsplash.com/photo-1619542402915-dcaf30e4e2a1?q=80&w=600&auto=format&fit=crop'
    }
  ],
  ventas: [],
  detalle_ventas: []
};

// Funciones Helper para leer y escribir el archivo JSON (actúa como motor de base de datos)
async function leerDB() {
  try {
    const data = await fs.readFile(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // Si el archivo no existe, lo creamos con los datos semilla
    if (error.code === 'ENOENT') {
      await escribirDB(dbSemilla);
      console.log('Base de datos JSON creada y sembrada con éxito en backend/database.json');
      return dbSemilla;
    }
    throw error;
  }
}

async function escribirDB(data) {
  await fs.writeFile(dbPath, JSON.stringify(data, null, 2), 'utf8');
}

// Inicializar la base de datos al arrancar el servidor
leerDB().then(() => {
  console.log('Base de datos JSON inicializada correctamente.');
});

// ----------------------------------------------------
// RUTAS DE LA API
// ----------------------------------------------------

// 1. LOGIN DE USUARIOS
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Faltan ingresar datos requeridos.' });
  }

  try {
    const db = await leerDB();
    const usuario = db.usuarios.find(u => u.email === email && u.password === password);

    if (usuario) {
      // Devolvemos el usuario sin la contraseña por seguridad
      res.json({
        id: usuario.id,
        email: usuario.email,
        rol: usuario.rol
      });
    } else {
      res.status(401).json({ error: 'Credenciales inválidas. Comprobá el correo y contraseña.' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor en el login.' });
  }
});

// 2. OBTENER CATÁLOGO DE PAQUETES
app.get('/api/paquetes', async (req, res) => {
  try {
    const db = await leerDB();
    res.json(db.paquetes);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los paquetes turísticos.' });
  }
});

// 3. CARGAR UN NUEVO PAQUETE (Admin/Vendedor)
app.post('/api/paquetes', async (req, res) => {
  const { nombre, descripcion, precio, destino, imagen_url } = req.body;

  if (!nombre || !descripcion || !precio || !destino) {
    return res.status(400).json({ error: 'Faltan completar campos obligatorios del paquete.' });
  }

  const finalImageUrl = imagen_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=600&auto=format&fit=crop';

  try {
    const db = await leerDB();
    const nuevoId = db.paquetes.reduce((max, p) => p.id > max ? p.id : max, 0) + 1;

    const nuevoPaquete = {
      id: nuevoId,
      nombre,
      descripcion,
      precio: parseFloat(precio),
      destino,
      imagen_url: finalImageUrl
    };

    db.paquetes.push(nuevoPaquete);
    await escribirDB(db);

    res.status(201).json(nuevoPaquete);
  } catch (error) {
    res.status(500).json({ error: 'Error al dar de alta el paquete turístico.' });
  }
});

// 4. REALIZAR COMPRA CON PAGO SIMULADO (Cliente)
app.post('/api/ventas', async (req, res) => {
  const { usuario_id, items, total } = req.body;

  if (!usuario_id || !items || !items.length || !total) {
    return res.status(400).json({ error: 'Faltan datos de la compra o el carrito está vacío.' });
  }

  try {
    // SIMULACIÓN DE PROCESAMIENTO DE PAGO (Espera de 2 segundos)
    console.log(`[PAGO] Iniciando procesamiento de pago simulado para el usuario ${usuario_id}...`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('[PAGO] Pago procesado con éxito por pasarela simulada.');

    const db = await leerDB();
    
    // Generar ID de la venta
    const ventaId = db.ventas.reduce((max, v) => v.id > max ? v.id : max, 0) + 1;
    const fecha = new Date().toISOString();
    const estado = 'pendiente';

    // Registrar la cabecera de la venta
    const nuevaVenta = {
      id: ventaId,
      usuario_id: parseInt(usuario_id),
      fecha,
      total: parseFloat(total),
      estado
    };
    db.ventas.push(nuevaVenta);

    // Registrar los detalles de la venta
    let detalleId = db.detalle_ventas.reduce((max, d) => d.id > max ? d.id : max, 0) + 1;
    for (const item of items) {
      db.detalle_ventas.push({
        id: detalleId++,
        venta_id: ventaId,
        paquete_id: parseInt(item.paquete_id),
        cantidad: parseInt(item.cantidad),
        precio_unitario: parseFloat(item.precio_unitario)
      });
    }

    await escribirDB(db);

    res.status(201).json({ 
      mensaje: 'Compra realizada y procesada con éxito.', 
      ventaId, 
      estado 
    });
  } catch (error) {
    console.error('Error al procesar la venta:', error);
    res.status(500).json({ error: 'Error al procesar la compra en el servidor.' });
  }
});

// 5. OBTENER TODAS LAS VENTAS (Admin/Vendedor)
app.get('/api/ventas', async (req, res) => {
  try {
    const db = await leerDB();

    // Mapeamos las ventas para incluir el email del cliente y sus ítems de detalle
    const reporteVentas = db.ventas.map(venta => {
      const cliente = db.usuarios.find(u => u.id === venta.usuario_id);
      
      const detalles = db.detalle_ventas
        .filter(d => d.venta_id === venta.id)
        .map(d => {
          const paquete = db.paquetes.find(p => p.id === d.paquete_id);
          return {
            id: d.id,
            paquete_id: d.paquete_id,
            paquete_nombre: paquete ? paquete.nombre : 'Paquete no encontrado',
            cantidad: d.cantidad,
            precio_unitario: d.precio_unitario
          };
        });

      return {
        id: venta.id,
        usuario_id: venta.usuario_id,
        cliente_email: cliente ? cliente.email : 'Cliente desconocido',
        fecha: venta.fecha,
        total: venta.total,
        estado: venta.estado,
        detalles
      };
    });

    // Ordenar de más nueva a más vieja
    reporteVentas.sort((a, b) => b.id - a.id);

    res.json(reporteVentas);
  } catch (error) {
    console.error('Error al obtener ventas:', error);
    res.status(500).json({ error: 'Error al obtener la lista de ventas.' });
  }
});

// 6. ACTUALIZAR ESTADO DE UNA VENTA (Admin/Vendedor)
app.put('/api/ventas/:id', async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  if (!estado || !['pendiente', 'entregado', 'anulado'].includes(estado)) {
    return res.status(400).json({ error: 'Estado inválido. Debe ser pendiente, entregado o anulado.' });
  }

  try {
    const db = await leerDB();
    const venta = db.ventas.find(v => v.id === parseInt(id));

    if (venta) {
      venta.estado = estado;
      await escribirDB(db);
      res.json({ mensaje: 'Estado de venta actualizado correctamente.', id, estado });
    } else {
      res.status(404).json({ error: 'Venta no encontrada.' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el estado de la venta.' });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});
