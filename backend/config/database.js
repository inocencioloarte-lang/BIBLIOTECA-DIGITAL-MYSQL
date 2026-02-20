// config/database.js
// Conexión a MySQL usando mysql2 con soporte de Promesas (async/await)

const mysql = require('mysql2/promise');

// ─── Configuración de conexión ────────────────────────────────────────────────
// Ajusta estos valores según tu instalación de MySQL / Workbench
const DB_CONFIG = {
  host:     'localhost',
  port:     3306,
  user:     'root',         // tu usuario de MySQL
  password: 'edi1998',         // tu contraseña de MySQL
  database: 'biblioteca_db',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
};

// Pool de conexiones para manejo eficiente de múltiples peticiones
const pool = mysql.createPool(DB_CONFIG);

// ─── Inicializar base de datos ────────────────────────────────────────────────
async function inicializar() {
  try {
    const conn = await pool.getConnection();
    console.log('✅ Conectado a MySQL correctamente.');

    // Crear tablas si no existen
    await conn.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id         INT AUTO_INCREMENT PRIMARY KEY,
        nombre     VARCHAR(100) NOT NULL,
        email      VARCHAR(100) NOT NULL UNIQUE,
        creado_en  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS libros (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        titulo      VARCHAR(200) NOT NULL,
        autor       VARCHAR(100) NOT NULL,
        anio        INT          NOT NULL,
        categoria   VARCHAR(100) NOT NULL DEFAULT 'General',
        disponible  TINYINT(1)   NOT NULL DEFAULT 1,
        creado_en   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS reservas (
        id           INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id   INT NOT NULL,
        libro_id     INT NOT NULL,
        fecha_inicio DATE NOT NULL,
        fecha_fin    DATE,
        estado       ENUM('activa','devuelta','cancelada') DEFAULT 'activa',
        creado_en    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
        FOREIGN KEY (libro_id)   REFERENCES libros(id)   ON DELETE CASCADE
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS historial_prestamos (
        id           INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id   INT NOT NULL,
        libro_id     INT NOT NULL,
        fecha_inicio DATE NOT NULL,
        fecha_fin    DATE NOT NULL,
        creado_en    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
        FOREIGN KEY (libro_id)   REFERENCES libros(id)   ON DELETE CASCADE
      )
    `);

    // Insertar datos de ejemplo si la tabla libros está vacía
    const [rows] = await conn.query('SELECT COUNT(*) AS total FROM libros');
    if (rows[0].total === 0) {
      await conn.query(`
        INSERT INTO libros (titulo, autor, anio, categoria, disponible) VALUES
          ('Cien años de soledad', 'Gabriel García Márquez', 1967, 'Novela',    1),
          ('El Principito',        'Antoine de Saint-Exupéry', 1943, 'Infantil', 1),
          ('1984',                 'George Orwell',            1949, 'Distopia', 0),
          ('Don Quijote',          'Miguel de Cervantes',      1605, 'Clasico',  1),
          ('Harry Potter I',       'J.K. Rowling',             1997, 'Fantasia', 1)
      `);
      console.log('Datos de ejemplo insertados.');
    }

    conn.release();
  } catch (err) {
    console.error('Error al inicializar la base de datos:', err.message);
    console.error('Asegurate de que MySQL este corriendo y de que la base de datos "biblioteca_db" exista.');
    process.exit(1);
  }
}

inicializar();

// ─── Helpers reutilizables ────────────────────────────────────────────────────
pool.queryAll = async (sql, params = []) => {
  const [rows] = await pool.query(sql, params);
  return rows;
};

pool.queryOne = async (sql, params = []) => {
  const [rows] = await pool.query(sql, params);
  return rows[0] || null;
};

pool.queryRun = async (sql, params = []) => {
  const [result] = await pool.query(sql, params);
  return { lastID: result.insertId, changes: result.affectedRows };
};

module.exports = pool;
