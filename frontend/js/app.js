// js/app.js — Lógica del frontend con Promesas y async/await

const API = '/api/libros';

// ─── Estado de la aplicación ──────────────────────────────────────────────────
let modoEdicion = false;
let idEditando  = null;

// ─── Referencias al DOM ───────────────────────────────────────────────────────
const formLibro      = document.getElementById('form-libro');
const inputBuscar    = document.getElementById('input-buscar');
const btnBuscar      = document.getElementById('btn-buscar');
const btnLimpiarBusc = document.getElementById('btn-limpiar');
const btnCancelar    = document.getElementById('btn-cancelar');
const tituloForm     = document.getElementById('titulo-form');
const tablaBody      = document.getElementById('tabla-body');

// ─── Inicialización ───────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  cargarLibros();

  // Eventos
  formLibro.addEventListener('submit', guardarLibro);
  btnBuscar.addEventListener('click', () => cargarLibros(inputBuscar.value.trim()));
  btnLimpiarBusc.addEventListener('click', () => {
    inputBuscar.value = '';
    cargarLibros();
  });
  btnCancelar.addEventListener('click', resetearFormulario);

  // Buscar al presionar Enter
  inputBuscar.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') btnBuscar.click();
  });
});

// ─── Cargar lista de libros ───────────────────────────────────────────────────
async function cargarLibros(buscar = '') {
  try {
    const url = buscar ? `${API}?buscar=${encodeURIComponent(buscar)}` : API;
    const res  = await fetch(url);           // Promesa resuelta con await
    const data = await res.json();

    renderizarTabla(data.libros);
  } catch (error) {
    mostrarToast('Error al conectar con el servidor.', 'error');
  }
}

// ─── Renderizar tabla ─────────────────────────────────────────────────────────
function renderizarTabla(libros) {
  if (!libros || libros.length === 0) {
    tablaBody.innerHTML = `
      <tr><td colspan="7">
        <div class="vacio">
          <span>📭</span>No se encontraron libros.
        </div>
      </td></tr>`;
    return;
  }

  // Usar map + join (arreglos en JavaScript)
  tablaBody.innerHTML = libros.map((libro) => `
    <tr>
      <td>${libro.id}</td>
      <td><strong>${libro.titulo}</strong></td>
      <td>${libro.autor}</td>
      <td>${libro.anio}</td>
      <td>${libro.categoria}</td>
      <td>
        <span class="badge-disp ${libro.disponible ? 'badge-si' : 'badge-no'}">
          ${libro.disponible ? '✔ Disponible' : '✘ Prestado'}
        </span>
      </td>
      <td>
        <div class="acciones-tabla">
          <button class="btn btn-acento btn-sm" onclick="editarLibro(${libro.id})">✏️ Editar</button>
          <button class="btn btn-peligro btn-sm" onclick="eliminarLibro(${libro.id}, '${libro.titulo.replace(/'/g, "\\'")}')">🗑️ Eliminar</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ─── Guardar (crear o actualizar) ─────────────────────────────────────────────
async function guardarLibro(e) {
  e.preventDefault();

  const payload = {
    titulo:     document.getElementById('titulo').value,
    autor:      document.getElementById('autor').value,
    anio:       document.getElementById('anio').value,
    categoria:  document.getElementById('categoria').value,
    disponible: document.getElementById('disponible').value === '1' ? 1 : 0,
  };

  try {
    // Elegir método HTTP según el modo
    const metodo = modoEdicion ? 'PUT' : 'POST';
    const url    = modoEdicion ? `${API}/${idEditando}` : API;

    const res  = await fetch(url, {
      method:  metodo,
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      const msg = data.errores ? data.errores.join(' | ') : data.mensaje;
      mostrarToast(msg, 'error');
      return;
    }

    mostrarToast(data.mensaje, 'exito');
    resetearFormulario();
    cargarLibros();
  } catch (error) {
    mostrarToast('Error al guardar el libro.', 'error');
  }
}

// ─── Cargar datos para editar ─────────────────────────────────────────────────
async function editarLibro(id) {
  try {
    const res  = await fetch(`${API}/${id}`);
    const data = await res.json();

    if (!data.ok) { mostrarToast(data.mensaje, 'error'); return; }

    const { libro } = data;
    document.getElementById('titulo').value      = libro.titulo;
    document.getElementById('autor').value       = libro.autor;
    document.getElementById('anio').value        = libro.anio;
    document.getElementById('categoria').value   = libro.categoria;
    document.getElementById('disponible').value  = libro.disponible ? '1' : '0';

    modoEdicion = true;
    idEditando  = id;
    tituloForm.textContent = '✏️ Editar Libro';
    btnCancelar.style.display = 'inline-flex';

    // Scroll suave al formulario
    formLibro.scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    mostrarToast('Error al cargar el libro.', 'error');
  }
}

// ─── Eliminar libro ───────────────────────────────────────────────────────────
async function eliminarLibro(id, titulo) {
  if (!confirm(`¿Eliminar "${titulo}"? Esta acción no se puede deshacer.`)) return;

  try {
    const res  = await fetch(`${API}/${id}`, { method: 'DELETE' });
    const data = await res.json();

    mostrarToast(data.mensaje, data.ok ? 'exito' : 'error');
    if (data.ok) cargarLibros();
  } catch (error) {
    mostrarToast('Error al eliminar el libro.', 'error');
  }
}

// ─── Resetear formulario ──────────────────────────────────────────────────────
function resetearFormulario() {
  formLibro.reset();
  modoEdicion = false;
  idEditando  = null;
  tituloForm.textContent = '➕ Agregar Nuevo Libro';
  btnCancelar.style.display = 'none';
}

// ─── Toast de notificación ────────────────────────────────────────────────────
function mostrarToast(mensaje, tipo = 'exito') {
  const toast = document.getElementById('toast');
  toast.textContent = mensaje;
  toast.className   = `toast ${tipo} show`;

  // Usar setTimeout (callback asíncrono)
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}
