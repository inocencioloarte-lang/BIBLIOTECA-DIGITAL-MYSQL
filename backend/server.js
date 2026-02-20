// server.js — Punto de entrada del servidor Express

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { manejarError, rutaNoEncontrada } = require('./middleware/validacion');

const app  = express();
const PORT = process.env.PORT || 8000;

// ─── Middlewares globales ─────────────────────────────────────────────────────
app.use(cors());                              // Permitir peticiones cross-origin
app.use(express.json());                      // Parsear JSON en el body
app.use(express.urlencoded({ extended: true })); // Parsear formularios

// ─── Servir archivos estáticos del frontend ───────────────────────────────────
app.use(express.static(path.join(__dirname, '../frontend')));

// ─── Rutas de la API ──────────────────────────────────────────────────────────
app.use('/api/libros', require('./routes/libros'));

// ─── Ruta raíz → sirve el frontend ───────────────────────────────────────────
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ─── Middleware de errores (debe ir al final) ─────────────────────────────────
app.use(rutaNoEncontrada);
app.use(manejarError);

// ─── Iniciar servidor ─────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📚 API de libros: http://localhost:${PORT}/api/libros\n`);
});

module.exports = app;
