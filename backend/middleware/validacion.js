// middleware/validacion.js
// Middleware de validación de datos y manejo de errores

// ─── Validar campos del libro ────────────────────────────────────────────────
const validarLibro = (req, res, next) => {
  const { titulo, autor, anio, categoria } = req.body;
  const errores = [];

  if (!titulo || titulo.trim().length < 2)
    errores.push('El título es obligatorio (mínimo 2 caracteres).');

  if (!autor || autor.trim().length < 2)
    errores.push('El autor es obligatorio (mínimo 2 caracteres).');

  const anioNum = Number(anio);
  if (!anio || isNaN(anioNum) || anioNum < 1000 || anioNum > new Date().getFullYear())
    errores.push(`El año debe ser un número entre 1000 y ${new Date().getFullYear()}.`);

  if (!categoria || categoria.trim().length < 2)
    errores.push('La categoría es obligatoria.');

  if (errores.length > 0) {
    return res.status(400).json({ ok: false, errores });
  }

  next();
};

// ─── Validar que el ID sea un número entero positivo ─────────────────────────
const validarId = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ ok: false, mensaje: 'El ID debe ser un número positivo.' });
  }
  req.params.id = id;
  next();
};

// ─── Manejador global de errores ─────────────────────────────────────────────
const manejarError = (err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({ ok: false, mensaje: 'Error interno del servidor.', detalle: err.message });
};

// ─── Ruta no encontrada ───────────────────────────────────────────────────────
const rutaNoEncontrada = (req, res) => {
  res.status(404).json({ ok: false, mensaje: `Ruta ${req.method} ${req.url} no encontrada.` });
};

module.exports = { validarLibro, validarId, manejarError, rutaNoEncontrada };
