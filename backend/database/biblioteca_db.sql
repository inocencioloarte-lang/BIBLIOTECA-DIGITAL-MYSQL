-- ============================================================
--  BIBLIOTECA DIGITAL — Script SQL para MySQL Workbench
--  Ejecuta este archivo en Workbench antes de iniciar el server
-- ============================================================

-- 1. Crear la base de datos
CREATE DATABASE IF NOT EXISTS biblioteca_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE biblioteca_db;

-- 2. Tabla: usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL,
  email      VARCHAR(100) NOT NULL UNIQUE,
  creado_en  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla: libros
CREATE TABLE IF NOT EXISTS libros (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  titulo      VARCHAR(200) NOT NULL,
  autor       VARCHAR(100) NOT NULL,
  anio        INT          NOT NULL,
  categoria   VARCHAR(100) NOT NULL DEFAULT 'General',
  disponible  TINYINT(1)   NOT NULL DEFAULT 1,
  creado_en   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabla: reservas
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
);

-- 5. Tabla: historial_prestamos
CREATE TABLE IF NOT EXISTS historial_prestamos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id   INT NOT NULL,
  libro_id     INT NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin    DATE NOT NULL,
  creado_en    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (libro_id)   REFERENCES libros(id)   ON DELETE CASCADE
);

-- 6. Datos de ejemplo
INSERT INTO libros (titulo, autor, anio, categoria, disponible) VALUES
  ('Cien años de soledad', 'Gabriel García Márquez', 1967, 'Novela',   1),
  ('El Principito',        'Antoine de Saint-Exupéry', 1943, 'Infantil', 1),
  ('1984',                 'George Orwell',            1949, 'Distopia', 0),
  ('Don Quijote',          'Miguel de Cervantes',      1605, 'Clasico',  1),
  ('Harry Potter I',       'J.K. Rowling',             1997, 'Fantasia', 1);

INSERT INTO usuarios (nombre, email) VALUES
  ('Ana Torres',   'ana.torres@email.com'),
  ('Luis Mendoza', 'luis.mendoza@email.com');

-- 7. Verificar resultados
SELECT * FROM libros;
SELECT * FROM usuarios;
