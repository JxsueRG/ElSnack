'use client';
import { useState } from 'react';

export default function MenuTabs({ secciones }) {
  const [activa, setActiva] = useState(0);

  if (!secciones.length) {
    return <p className="menu-msg">El menú no está disponible por el momento. Escríbenos por WhatsApp.</p>;
  }

  return (
    <>
      <div className="menu-tabs">
        {secciones.map((s, i) => (
          <button key={s.seccion} className={i === activa ? 'active' : ''} onClick={() => setActiva(i)}>
            {s.seccion}
          </button>
        ))}
      </div>

      {secciones.map((s, i) => (
        <div key={s.seccion} className="menu-seccion" style={{ display: i === activa ? 'block' : 'none' }}>
          {s.categorias.map((cat) => (
            <div key={cat.nombre} className="menu-categoria active reveal">
              <h3>{cat.nombre}</h3>
              <div className="menu-grid">
                {cat.productos.map((p, k) => (
                  <div key={k} className="menu-item">
                    <div>
                      <div className="nom">{p.nombre}</div>
                      {p.descripcion ? <div className="desc">{p.descripcion}</div> : null}
                    </div>
                    <div className="precio">{p.precio > 0 ? `$${Math.round(p.precio)}` : 'Preguntar'}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}
