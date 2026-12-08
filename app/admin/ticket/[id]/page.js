import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { sql } from '@/lib/db';
import { money, fechaHora } from '@/lib/format';
import { getPublicData } from '@/lib/menu';
import PrintButton from '@/components/PrintButton';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ticket | El Snack de Doña Chuy', robots: { index: false } };

const METODOS = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia' };

export default async function TicketPage({ params }) {
  await requireUser();
  const { id } = await params;
  const pedidoId = parseInt(id, 10);
  if (!pedidoId) notFound();

  const [pedido] = await sql`
    SELECT pe.*, m.numero AS mesa, u.nombre AS atendio
    FROM pedidos pe
    JOIN mesas m ON m.id = pe.mesa_id
    LEFT JOIN usuarios u ON u.id = pe.usuario_id
    WHERE pe.id = ${pedidoId}`;
  if (!pedido) notFound();

  const items = await sql`
    SELECT pi.cantidad, pi.precio_unitario, pi.subtotal, p.nombre
    FROM pedido_items pi JOIN productos p ON p.id = pi.producto_id
    WHERE pi.pedido_id = ${pedidoId} ORDER BY pi.id`;
  const { info } = await getPublicData();

  const abierto = pedido.estado === 'abierto';

  return (
    <div className="ticket-page">
      <div className="ticket-wrap">
        <div className="ticket-actions">
          <Link href="/admin/pedidos" className="btn outline small">← Volver</Link>
          <PrintButton />
          {abierto && <Link href={`/admin/pos?mesa=${pedido.mesa_id}`} className="btn small outline">Seguir agregando</Link>}
        </div>

        <div className="receipt">
          <div className="center">
            <img src="/images/logo.png" alt="logo" />
            <h2>{info.nombre}</h2>
            <div className="muted">{info.telefono}</div>
            {info.direccion ? <div className="muted">{info.direccion}</div> : null}
          </div>
          <hr />
          <div style={{ fontSize: '.82rem' }}>
            <div>Ticket: #{String(pedido.id).padStart(5, '0')}</div>
            <div>Mesa: {pedido.mesa}</div>
            <div>Atendió: {pedido.atendio || '-'}</div>
            <div>Fecha: {fechaHora(pedido.creado_en)}</div>
          </div>
          <hr />
          <table>
            <thead><tr><th>Cant</th><th>Producto</th><th style={{ textAlign: 'right' }}>Importe</th></tr></thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i}>
                  <td>{it.cantidad}</td>
                  <td>{it.nombre}<br /><span className="muted">{money(it.precio_unitario, 2)} c/u</span></td>
                  <td style={{ textAlign: 'right' }}>{money(it.subtotal, 2)}</td>
                </tr>
              ))}
              <tr className="tot-row"><td colSpan="2">TOTAL</td><td style={{ textAlign: 'right' }}>{money(pedido.total, 2)}</td></tr>
            </tbody>
          </table>
          <hr />
          <div className="center">
            {abierto && <span className="status-tag abierto">PRE-CUENTA — aún no pagada</span>}
            {pedido.estado === 'pagado' && (
              <>
                <span className="status-tag pagado">PAGADO — {METODOS[pedido.metodo_pago] || pedido.metodo_pago}</span>
                <div className="muted" style={{ marginTop: 6 }}>Cerrado: {fechaHora(pedido.cerrado_en)}</div>
              </>
            )}
            {pedido.estado === 'cancelado' && <span className="status-tag cancelado">CANCELADO</span>}
          </div>
          <hr />
          <div className="center muted">¡Gracias por su visita!<br />Vuelva pronto 💛</div>
        </div>
      </div>
    </div>
  );
}
