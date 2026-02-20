// controllers/librosController.js
// Controladores con async/await usando los helpers de db (Promesas)

const db = require('../config/database');

// GET /api/libros
const obtenerLibros = async (req, res, next) => {
  try {
    const { buscar } = req.query;
    let libros;

    if (buscar) {
      const term = `%${buscar}%`;
      libros = await db.queryAll(
        'SELECT * FROM libros WHERE titulo LIKE ? OR autor LIKE ? OR categoria LIKE ? ORDER BY titulo ASC',
        [term, term, term]
      );
    } else {
      libros = await db.queryAll('SELECT * FROM libros ORDER BY titulo ASC');
    }

    res.json({ ok: true, total: libros.length, libros });
  } catch (error) {
    next(error);
  }
};

// GET /api/libros/:id
const obtenerLibroPorId = async (req, res, next) => {
  try {
    const libro = await db.queryOne('SELECT * FROM libros WHERE id = ?', [req.params.id]);
    if (!libro) return res.status(404).json({ ok: false, mensaje: `Libro ID ${req.params.id} no encontrado.` });
    res.json({ ok: true, libro });
  } catch (error) {
    next(error);
  }
};

// POST /api/libros
const crearLibro = async (req, res, next) => {
  try {
    const { titulo, autor, anio, categoria, disponible = 1 } = req.body;
    const result = await db.queryRun(
      'INSERT INTO libros (titulo, autor, anio, categoria, disponible) VALUES (?, ?, ?, ?, ?)',
      [titulo.trim(), autor.trim(), Number(anio), categoria.trim(), disponible ? 1 : 0]
    );
    const nuevoLibro = await db.queryOne('SELECT * FROM libros WHERE id = ?', [result.lastID]);
    res.status(201).json({ ok: true, mensaje: 'Libro creado exitosamente.', libro: nuevoLibro });
  } catch (error) {
    next(error);
  }
};

// PUT /api/libros/:id
const actualizarLibro = async (req, res, next) => {
  try {
    const { titulo, autor, anio, categoria, disponible } = req.body;
    const existe = await db.queryOne('SELECT id FROM libros WHERE id = ?', [req.params.id]);
    if (!existe) return res.status(404).json({ ok: false, mensaje: `Libro ID ${req.params.id} no encontrado.` });

    await db.queryRun(
      'UPDATE libros SET titulo=?, autor=?, anio=?, categoria=?, disponible=? WHERE id=?',
      [titulo.trim(), autor.trim(), Number(anio), categoria.trim(), disponible ? 1 : 0, req.params.id]
    );
    const actualizado = await db.queryOne('SELECT * FROM libros WHERE id = ?', [req.params.id]);
    res.json({ ok: true, mensaje: 'Libro actualizado exitosamente.', libro: actualizado });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/libros/:id
const eliminarLibro = async (req, res, next) => {
  try {
    const existe = await db.queryOne('SELECT id, titulo FROM libros WHERE id = ?', [req.params.id]);
    if (!existe) return res.status(404).json({ ok: false, mensaje: `Libro ID ${req.params.id} no encontrado.` });

    await db.queryRun('DELETE FROM libros WHERE id = ?', [req.params.id]);
    res.json({ ok: true, mensaje: `Libro "${existe.titulo}" eliminado exitosamente.` });
  } catch (error) {
    next(error);
  }
};

module.exports = { obtenerLibros, obtenerLibroPorId, crearLibro, actualizarLibro, eliminarLibro };
