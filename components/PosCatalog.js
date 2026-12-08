'use client';
import { useState } from 'react';
import { agregarItem } from '@/app/admin/actions';

export default function PosCatalog({ categorias, mesaId }) {
  const [activa, setActiva] = useState(categorias[0]?.id);

  return (
    <div>
      <div className="pos-tabs">
        {categorias.map((c) => (
          <button key={c.id} type="button" className={c.id === activa ? 'active' : ''} onClick={() => setActiva(c.id)}>
            {c.nombre}
          </button>
        ))}
      </div>
      {categorias.map((c) => (
        <div key={c.id} className={`pos-cat ${c.id === activa ? 'active' : ''}`}>
          <div className="pos-grid">
            {c.productos.map((p) => (
              <form key={p.id} action={agregarItem}>
                <input type="hidden" name="mesaId" value={mesaId} />
                <input type="hidden" name="productoId" value={p.id} />
                <button type="submit" className="pos-item" style={{ width: '100%' }}>
                  <div className="nom">{p.nombre}</div>
                  <div className="precio">{p.precio > 0 ? `$${Math.round(p.precio)}` : 'Preguntar'}</div>
                </button>
              </form>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
