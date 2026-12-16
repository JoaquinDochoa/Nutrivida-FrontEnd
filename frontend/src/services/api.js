import axios from 'axios';
import { imagenes } from '../assets/imagenes';
import { esUrlImagen } from '../utils/tienda';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// ---- Sesión (JWT) ----
const CLAVE_SESION = 'nutrivida_sesion';

export const sesion = {
  obtener() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE_SESION));
    } catch {
      return null;
    }
  },
  guardar(datos) {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(datos));
  },
  cerrar() {
    localStorage.removeItem(CLAVE_SESION);
  },
};

// ---- Cliente Axios ----
const http = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Antes de cada petición: agrega "Authorization: Bearer <token>" (excepto en el login)
http.interceptors.request.use(config => {
  const actual = sesion.obtener();
  if (actual?.token && !config.url.startsWith('/auth/login')) {
    config.headers.Authorization = `Bearer ${actual.token}`;
  }
  return config;
});

// Al recibir un error: normaliza el mensaje y, si es 401 con sesión activa, la cierra
http.interceptors.response.use(
  respuesta => respuesta,
  err => {
    const estado = err.response?.status;
    const cuerpo = err.response?.data;
    if (estado === 401 && sesion.obtener()) {
      sesion.cerrar();
      window.dispatchEvent(new Event('nutrivida:sesion-expirada'));
    }
    const error = new Error(
      cuerpo?.mensaje || (estado ? `Error ${estado}` : 'No se pudo conectar con el servidor'));
    error.estado = estado;
    error.errores = cuerpo?.errores || null; // errores por campo en las validaciones (400)
    return Promise.reject(error);
  }
);

export async function iniciarSesion(correo, password) {
  const { data } = await http.post('/auth/login', { correo, password });
  sesion.guardar({ token: data.token, usuario: data.usuario });
  return data.usuario; // { id, run, nombre, correo, ..., rol: 'USER' | 'ADMIN' }
}

export const cerrarSesion = () => sesion.cerrar();

// Los 5 endpoints CRUD de cada recurso: GET (lista), GET/{id}, POST, PUT/{id}, DELETE/{id}
const crud = recurso => ({
  listar: () => http.get(`/${recurso}`).then(r => r.data),
  obtener: id => http.get(`/${recurso}/${id}`).then(r => r.data),
  crear: datos => http.post(`/${recurso}`, datos).then(r => r.data),
  actualizar: (id, datos) => http.put(`/${recurso}/${id}`, datos).then(r => r.data),
  eliminar: id => http.delete(`/${recurso}/${id}`).then(() => null),
});

export const productosApi = crud('productos');
export const clientesApi = crud('clientes');
export const ventasApi = { ...crud('ventas'), mias: () => http.get('/ventas/mias').then(r => r.data) };

// imagenClave conserva lo que hay en la base (clave servicio1..4 o URL) para no perderlo al editar.
// Si es una URL se muestra tal cual; si es una clave, se usa la imagen local correspondiente.
export const productoDesdeApi = p => ({
  ...p,
  imagenClave: p.imagen,
  imagen: esUrlImagen(p.imagen) ? p.imagen : (imagenes[p.imagen] || imagenes.servicio1),
});

export const productoParaApi = d => ({
  codigo: d.codigo,
  nombre: d.nombre,
  descripcion: d.descripcion,
  categoria: d.categoria,
  precio: Number(d.precio),
  stock: Number(d.stock),
  imagen: d.imagenClave || 'servicio1',
});

export function ventaDesdeCarrito(carrito, productos, clienteId = null) {
  const items = carrito
    .map(item => {
      const p = productos.find(x => x.id === item.id);
      return p && { productoId: p.id, nombre: p.nombre, precio: p.precio, cantidad: item.cantidad };
    })
    .filter(Boolean);
  const total = items.reduce((suma, i) => suma + i.precio * i.cantidad, 0);
  return { clienteId, total, estado: 'PENDIENTE', detalle: JSON.stringify(items) };
}
