// routes/libros.js
// Definición de rutas para el recurso "libros"

const express = require('express');
const router  = express.Router();
const { validarLibro, validarId } = require('../middleware/validacion');
const {
  obtenerLibros,
  obtenerLibroPorId,
  crearLibro,
  actualizarLibro,
  eliminarLibro
} = require('../controllers/librosController');

// GET    /api/libros          → Listar todos (con ?buscar=... opcional)
router.get('/',        obtenerLibros);

// GET    /api/libros/:id      → Obtener uno por ID
router.get('/:id',     validarId, obtenerLibroPorId);

// POST   /api/libros          → Crear libro
router.post('/',       validarLibro, crearLibro);

// PUT    /api/libros/:id      → Actualizar libro
router.put('/:id',     validarId, validarLibro, actualizarLibro);

// DELETE /api/libros/:id      → Eliminar libro
router.delete('/:id',  validarId, eliminarLibro);

module.exports = router;
