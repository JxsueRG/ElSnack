import AdminShell from '@/components/AdminShell';
import { sql } from '@/lib/db';
import { money } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const [[vh], [mesas], [abiertos], top, ultimos] = await Promise.all([
    sql`SELECT COALESCE(SUM(total),0) AS t, COUNT(*)::int AS c FROM pedidos
        WHERE estado='pagado'
          AND (cerrado_en AT TIME ZONE 'America/Mexico_City')::date = (now() AT TIME ZONE 'America/Mexico_City')::date`,
    sql`SELECT COUNT(*) FILTER (WHERE estado='ocupada')::int AS ocupadas, COUNT(*)::int AS total FROM mesas`,
    sql`SELECT COUNT(*)::int AS c FROM pedidos WHERE estado='abierto'`,
    sql`SELECT p.nombre, SUM(pi.cantidad)::int AS cant
        FROM pedido_items pi
        JOIN productos p ON p.id = pi.producto_id
        JOIN pedidos pe ON pe.id = pi.pedido_id
        WHERE pe.estado='pagado'
          AND (pe.cerrado_en AT TIME ZONE 'America/Mexico_City')::date = (now() AT TIME ZONE 'America/Mexico_City')::date
        GROUP BY p.id, p.nombre ORDER BY cant DESC LIMIT 5`,
    sql`SELECT pe.id, pe.estado, pe.total, m.numero AS mesa
        FROM pedidos pe JOIN mesas m ON m.id = pe.mesa_id
        ORDER BY pe.id DESC LIMIT 8`,
  ]);

  return (
    <AdminShell title="Panel general">
      <div className="cards-grid">
        <div className="stat-card"><div className="num">{money(vh.t)}</div><div className="lbl">Ventas de hoy</div></div>
        <div className="stat-card"><div className="num">{vh.c}</div><div className="lbl">Cuentas cerradas hoy</div></div>
        <div className="stat-card"><div className="num">{mesas.ocupadas}/{mesas.total}</div><div className="lbl">Mesas ocupadas</div></div>
        <div className="stat-card"><div className="num">{abiertos.c}</div><div className="lbl">Pedidos abiertos</div></div>
      </div>

      <div className="dash-cols">
        <div>
          <h3 style={{ color: 'var(--verde-oscuro)' }}>Últimos pedidos</h3>
          <table>
            <thead><tr><th>#</th><th>Mesa</th><th>Estado</th><th>Total</th></tr></thead>
            <tbody>
              {ultimos.length === 0 && <tr><td colSpan="4" style={{ textAlign: 'center', color: '#999' }}>Sin pedidos todavía</td></tr>}
              {ultimos.map((p) => (
                <tr key={p.id}>
                  <td>#{p.id}</td>
                  <td>{p.mesa}</td>
                  <td><span className={`badge ${p.estado}`}>{p.estado[0].toUpperCase() + p.estado.slice(1)}</span></td>
                  <td>{money(p.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h3 style={{ color: 'var(--verde-oscuro)' }}>Más vendidos hoy</h3>
          <table>
            <thead><tr><th>Producto</th><th>Cantidad</th></tr></thead>
            <tbody>
              {top.length === 0 && <tr><td colSpan="2" style={{ textAlign: 'center', color: '#999' }}>Sin ventas todavía</td></tr>}
              {top.map((t) => <tr key={t.nombre}><td>{t.nombre}</td><td>{t.cant}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
