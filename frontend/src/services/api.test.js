import { describe, it, expect } from 'vitest';
import { productoDesdeApi, productoParaApi } from './api';
import { imagenes } from '../assets/imagenes';

const base = { id: 1, codigo: 'SRV-001', nombre: 'Control de peso', descripcion: 'd', categoria: 'Peso', precio: 25000, stock: 10 };

describe('Imagen del servicio (productoDesdeApi / productoParaApi)', () => {
  it('muestra una URL tal cual y conserva el valor original para editar', () => {
    // Arrange
    const url = 'https://ejemplo.cl/foto.jpg';
    // Act
    const p = productoDesdeApi({ ...base, imagen: url });
    // Assert
    expect(p.imagen).toBe(url);
    expect(p.imagenClave).toBe(url);
  });

  it('traduce la clave servicio2 a la imagen local', () => {
    const p = productoDesdeApi({ ...base, imagen: 'servicio2' });
    expect(p.imagen).toBe(imagenes.servicio2);
    expect(p.imagenClave).toBe('servicio2');
  });

  it('usa la imagen genérica si la clave no existe', () => {
    const p = productoDesdeApi({ ...base, imagen: 'clave-inexistente' });
    expect(p.imagen).toBe(imagenes.servicio1);
  });

  it('envía a la API la URL elegida y, sin imagen, la clave servicio1', () => {
    expect(productoParaApi({ ...base, imagenClave: 'https://ejemplo.cl/f.png' }).imagen).toBe('https://ejemplo.cl/f.png');
    expect(productoParaApi({ ...base }).imagen).toBe('servicio1');
  });
});
