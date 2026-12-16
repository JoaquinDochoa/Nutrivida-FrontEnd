import { imagenes } from '../assets/imagenes';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTienda } from '../context/TiendaContext';
export default function PageLogin() {
  const [correo, setCorreo] = useState(''); const [password, setPassword] = useState('');
  const [error, setError] = useState(''); const [enviando, setEnviando] = useState(false);
  const { entrar } = useTienda(); const navegar = useNavigate();
  async function enviar(e) {
    e.preventDefault(); setError(''); setEnviando(true);
    try {
      const usuario = await entrar(correo, password);
      navegar(usuario.rol === 'ADMIN' ? '/secretaria/home' : '/perfil');
    } catch (err) { setError(err.message); }
    finally { setEnviando(false); }
  }
  return <main><section className="form-page form-page-centered"><img src={imagenes.logo} alt="Logo NutriVida" className="form-logo"/><h1>Clínica NutriVida</h1>
    <form onSubmit={enviar}><div className="form-group"><label htmlFor="correo">Correo</label><input type="email" id="correo" value={correo} onChange={e=>setCorreo(e.target.value)} required/></div>
    <div className="form-group"><label htmlFor="password">Contraseña</label><input type="password" id="password" value={password} onChange={e=>setPassword(e.target.value)} required/></div>
    {error && <p role="alert">{error}</p>}<button disabled={enviando} className="btn btn-primary">{enviando ? 'Ingresando...' : 'Iniciar sesión'}</button></form>
    <p><Link to="/registro">Crear cuenta de paciente</Link></p></section></main>;
}
