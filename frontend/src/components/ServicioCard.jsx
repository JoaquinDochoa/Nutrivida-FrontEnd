import {useState} from 'react';
import {Link} from 'react-router-dom';
import {formatearPrecio} from '../data/servicios';
import Boton from './Boton';
import ImagenServicio from './ImagenServicio';
import {useTienda} from '../context/TiendaContext';
export default function ServicioCard({servicio}){const {favoritos,alternarFavorito,agregarCarrito}=useTienda();const [agregado,setAgregado]=useState(false);return <article className="card"><ImagenServicio src={servicio.imagen} alt={servicio.nombre}/><h3>{servicio.nombre}</h3><p className="precio">{formatearPrecio(servicio.precio)}</p><div className="card-actions"><Link className="btn btn-secondary" to={`/servicio-detalle?id=${servicio.id}`}>Ver más</Link><Boton onClick={()=>{agregarCarrito(servicio.id);setAgregado(true)}}>{agregado?'Agregado':'Agregar'}</Boton><Boton variant="secondary" aria-label="Alternar favorito" onClick={()=>alternarFavorito(servicio.id)}>{favoritos.includes(servicio.id)?'♥':'♡'}</Boton></div></article>}
