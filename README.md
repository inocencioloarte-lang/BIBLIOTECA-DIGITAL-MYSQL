# Biblioteca Digital — MySQL Version

Sistema de gestión de libros con Node.js + Express + MySQL.

## Requisitos previos
- Node.js instalado
- MySQL Server corriendo (puedes administrarlo con MySQL Workbench)

## Pasos para ejecutar

### 1. Configurar la base de datos en Workbench
- Abre MySQL Workbench y conéctate a tu servidor local
- Abre el archivo `backend/database/biblioteca_db.sql`
- Ejecuta el script completo (botón del rayo ⚡)

### 2. Configurar credenciales
Edita `backend/config/database.js` y ajusta:
```js
user:     'root',    // tu usuario de MySQL
password: 'edi1998',    // tu contraseña de MySQL
```

### 3. Instalar dependencias e iniciar
```bash
cd backend
npm install
npm start
```

Abrir en el navegador: http://localhost:8000

## Endpoints API

| Método | Ruta              | Descripción        |
|--------|-------------------|--------------------|
| GET    | /api/libros       | Listar todos       |
| GET    | /api/libros/:id   | Obtener uno        |
| POST   | /api/libros       | Crear libro        |
| PUT    | /api/libros/:id   | Actualizar libro   |
| DELETE | /api/libros/:id   | Eliminar libro     |
