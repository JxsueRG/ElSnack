import Link from 'next/link';
import AdminShell from '@/components/AdminShell';
import { sql } from '@/lib/db';
import { money, fechaHora } from '@/lib/format';

export const dynamic = 'force-dynamic';

const FILTROS = { todos: 'Todos', abierto: 'Abiertos', pagado: 'Pagados', cancelado: 'Cancelados' };

export default async function PedidosPage({ searchParams }) {
  const sp = await searchParams;
  const filtro = FILTROS[sp.estado] ? sp.estado : 'todos';
  const verId = parseInt(sp.ver, 10) || 0;

  const pedidos = filtro === 'todos'
    ? await sql`
        SELECT pe.id, pe.estado, pe.total, pe.creado_en, m.numero AS mesa, u.nombre AS mesero
        FROM pedidos pe JOIN mesas m ON m.id = pe.mesa_id LEFT JOIN usuarios u ON u.id = pe.usuario_id
        ORDER BY pe.id DESC LIMIT 100`
    : await sql`
        SELECT pe.id, pe.estado, pe.total, pe.creado_en, m.numero AS mesa, u.nombre AS mesero
        FROM pedidos pe JOIN mesas m ON m.id = pe.mesa_id LEFT JOIN usuarios u ON u.id = pe.usuario_id
        WHERE pe.estado = ${filtro}
        ORDER BY pe.id DESC LIMIT 100`;

  const detalle = verId
    ? await sql`
        SELECT pi.cantidad, pi.precio_unitario, pi.subtotal, p.nombre
        FROM pedido_items pi JOIN productos p ON p.id = pi.producto_id
        WHERE pi.pedido_id = ${verId} ORDER BY pi.id`
    : [];

  return (
    <AdminShell
      title="Historial de pedidos"
      right={
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {Object.entries(FILTROS).map(([k, lbl]) => (
            <Link key={k} className={`btn small ${filtro === k ? '' : 'outline'}`} href={`/admin/pedidos?estado=${k}`}>{lbl}</Link>
          ))}
        </div>
      }
    >
      <table>
        <thead><tr><th>#</th><th>Mesa</th><th>Mesero</th><th>Estado</th><th>Total</th><th>Fecha</th><th></th></tr></thead>
        <tbody>
          {pedidos.length === 0 && <tr><td colSpan="7" style={{ textAlign: 'center', color: '#999' }}>Sin resultados</td></tr>}
          {pedidos.map((p) => (
            <tr key={p.id}>
              <td>#{p.id}</td>
              <td>{p.mesa}</td>
              <td>{p.mesero || '-'}</td>
              <td><span className={`badge ${p.estado}`}>{p.estado[0].toUpperCase() + p.estado.slice(1)}</span></td>
              <td>{money(p.total)}</td>
              <td>{fechaHora(p.creado_en)}</td>
              <td style={{ display: 'flex', gap: 6 }}>
                <Link className="btn small outline" href={`/admin/pedidos?estado=${filtro}&ver=${p.id}`}>Ver</Link>
                <a className="btn small" href={`/admin/ticket/${p.id}`} target="_blank" rel="noopener">🧾 Ticket</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {verId ? (
        <div className="form-box" style={{ marginTop: 24 }}>
          <h3 style={{ marginTop: 0, color: 'var(--verde-oscuro)' }}>Detalle del pedido #{verId}</h3>
          <table>
            <thead><tr><th>Producto</th><th>Cant.</th><th>P. unitario</th><th>Subtotal</th></tr></thead>
            <tbody>
              {detalle.map((d, i) => (
                <tr key={i}><td>{d.nombre}</td><td>{d.cantidad}</td><td>{money(d.precio_unitario)}</td><td>{money(d.subtotal)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </AdminShell>
  );
}
