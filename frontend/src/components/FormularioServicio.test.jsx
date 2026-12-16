// @vitest-environment jsdom

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import FormularioServicio from './FormularioServicio';

const servicio = { id: 1, codigo: 'SRV-001', nombre: 'Control de peso', descripcion: 'Plan', categoria: 'Control de peso', precio: 25000, stock: 10 };

describe('Formulario de servicio (imagen por URL)', () => {
  // Sin "globals", Vitest no limpia el DOM solo: se hace aquí entre prueba y prueba
  afterEach(cleanup);

  it('guarda la URL escrita por el administrador', () => {
    // Arrange: formulario de edición con una imagen local
    const onGuardar = vi.fn();
    render(<FormularioServicio valor={{ ...servicio, imagenClave: 'servicio2' }} onGuardar={onGuardar} />);

    // Act: cambiar a "URL de internet", escribir la URL y guardar
    fireEvent.change(screen.getByLabelText('Imagen del servicio'), { target: { value: 'url' } });
    fireEvent.change(screen.getByLabelText('URL de la imagen'), { target: { value: ' https://ejemplo.cl/foto.jpg ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar servicio' }));

    // Assert: se envía la URL sin espacios
    expect(onGuardar).toHaveBeenCalledTimes(1);
    expect(onGuardar.mock.calls[0][0].imagenClave).toBe('https://ejemplo.cl/foto.jpg');
  });

  it('no guarda si la URL no empieza con http(s) y muestra el error', () => {
    const onGuardar = vi.fn();
    render(<FormularioServicio valor={{ ...servicio, imagenClave: 'servicio1' }} onGuardar={onGuardar} />);

    fireEvent.change(screen.getByLabelText('Imagen del servicio'), { target: { value: 'url' } });
    fireEvent.change(screen.getByLabelText('URL de la imagen'), { target: { value: 'ftp://ejemplo.cl/foto.jpg' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar servicio' }));

    expect(onGuardar).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toContain('http://');
  });

  it('al editar un servicio que ya tiene URL, la conserva', () => {
    const onGuardar = vi.fn();
    render(<FormularioServicio valor={{ ...servicio, imagenClave: 'https://ejemplo.cl/guardada.png' }} onGuardar={onGuardar} />);

    expect(screen.getByLabelText('URL de la imagen').value).toBe('https://ejemplo.cl/guardada.png');
    fireEvent.click(screen.getByRole('button', { name: 'Guardar servicio' }));

    expect(onGuardar.mock.calls[0][0].imagenClave).toBe('https://ejemplo.cl/guardada.png');
  });

  it('sigue permitiendo elegir una de las imágenes de NutriVida', () => {
    const onGuardar = vi.fn();
    render(<FormularioServicio valor={{ ...servicio, imagenClave: 'servicio1' }} onGuardar={onGuardar} />);

    fireEvent.change(screen.getByLabelText('Imagen de NutriVida'), { target: { value: 'servicio3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar servicio' }));

    expect(onGuardar.mock.calls[0][0].imagenClave).toBe('servicio3');
  });
});
