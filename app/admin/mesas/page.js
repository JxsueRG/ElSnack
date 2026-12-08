import Link from 'next/link';
import AdminShell from '@/components/AdminShell';
import { sql } from '@/lib/db';
import { money } from '@/lib/format';
import { crearMesa } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function MesasPage() {
  const mesas = await sql`
    SELECT m.id, m.numero, m.estado, m.capacidad, p.id AS pedido_id, p.total AS pedido_total
    FROM mesas m
    LEFT JOIN pedidos p ON p.mesa_id = m.id AND p.estado = 'abierto'
    ORDER BY m.id`;

  return (
    <AdminShell title="Mesas">
      <details className="nuevo">
        <summary className="btn">+ Nueva mesa</summary>
        <form action={crearMesa} className="form-box">
          <label>Número / nombre de mesa</label>
          <input type="text" name="numero" required maxLength={20} placeholder="Ej: 9 o 'Para llevar 3'" />
          <label>Capacidad</label>
          <input type="number" name="capacidad" defaultValue={4} min={1} />
          <button className="btn" style={{ marginTop: 16 }} type="submit">Guardar mesa</button>
        </form>
      </details>

      <div className="mesas-grid">
        {mesas.map((m) => (
          <Link key={m.id} href={`/admin/pos?mesa=${m.id}`} className={`mesa-card ${m.estado}`}>
            <div className="num">🍽️ {m.numero}</div>
            <div className="cap">{m.capacidad} personas</div>
            <div style={{ marginTop: 10 }}>
              <span className={`badge ${m.estado}`}>{m.estado === 'libre' ? 'Libre' : 'Ocupada'}</span>
            </div>
            {m.pedido_id ? (
              <div style={{ marginTop: 8, fontWeight: 700, color: 'var(--dorado)' }}>{money(m.pedido_total)}</div>
            ) : null}
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}
