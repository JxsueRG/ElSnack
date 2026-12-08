import AdminShell from '@/components/AdminShell';
import MesaSelect from '@/components/MesaSelect';
import PosCatalog from '@/components/PosCatalog';
import { sql } from '@/lib/db';
import { money } from '@/lib/format';
import { cambiarCantidad, cobrar, cancelarPedido } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function PosPage({ searchParams }) {
  const sp = await searchParams;
  const mesaId = parseInt(sp.mesa, 10) || 0;

  const [mesas, cats, prods] = await Promise.all([
    sql`SELECT id, numero, estado FROM mesas ORDER BY id`,
    sql`SELECT id, nombre FROM categorias
        ORDER BY CASE seccion WHEN 'Desayunos' THEN 1 WHEN 'Comidas' THEN 2 WHEN 'Bebidas' THEN 3 ELSE 4 END, orden`,
    sql`SELECT id, categoria_id, nombre, precio FROM productos WHERE activo = true ORDER BY nombre`,
  ]);

  const mesaActual = mesas.find((m) => m.id === mesaId) || null;
  let pedido = null;
  let items = [];
  if (mesaActual) {
    [pedido] = await sql`SELECT id, total FROM pedidos WHERE mesa_id = ${mesaId} AND estado = 'abierto'`;
    if (pedido) {
      items = await sql`
        SELECT pi.id, pi.cantidad, pi.precio_unitario, pi.subtotal, p.nombre
        FROM pedido_items pi JOIN productos p ON p.id = pi.producto_id
        WHERE pi.pedido_id = ${pedido.id} ORDER BY pi.id`;
    }
  }

  const categorias = cats
    .map((c) => ({
      id: c.id,
      nombre: c.nombre,
      productos: prods.filter((p) => p.categoria_id === c.id).map((p) => ({ id: p.id, nombre: p.nombre, precio: Number(p.precio) })),
    }))
    .filter((c) => c.productos.length);

  return (
    <AdminShell title="Punto de Venta" right={<MesaSelect mesas={mesas} actual={mesaId} />}>
      {!mesaActual ? (
        <div className="empty-state">👆 Elige una mesa arriba para comenzar a tomar una orden.</div>
      ) : (
        <div className="pos-layout">
          <PosCatalog categorias={categorias} mesaId={mesaId} />

          <div className="ticket">
            <h3>Mesa {mesaActual.numero}</h3>
            {items.length === 0 && <p style={{ color: '#999', fontSize: '.88rem' }}>Aún no hay productos agregados.</p>}

            {items.map((it) => (
              <div className="ticket-item" key={it.id}>
                <div>
                  <div>{it.nombre}</div>
                  <div style={{ color: '#999' }}>{money(it.precio_unitario)} c/u</div>
                </div>
                <div className="qty">
                  <form action={cambiarCantidad}>
                    <input type="hidden" name="itemId" value={it.id} />
                    <input type="hidden" name="delta" value="-1" />
                    <button type="submit">−</button>
                  </form>
                  <span>{it.cantidad}</span>
                  <form action={cambiarCantidad}>
                    <input type="hidden" name="itemId" value={it.id} />
                    <input type="hidden" name="delta" value="1" />
                    <button type="submit">+</button>
                  </form>
                </div>
                <div style={{ fontWeight: 700 }}>{money(it.subtotal)}</div>
              </div>
            ))}

            <div className="ticket-total"><span>Total</span><span>{money(pedido?.total ?? 0)}</span></div>

            {items.length > 0 && (
              <>
                <a href={`/admin/ticket/${pedido.id}`} target="_blank" rel="noopener" className="btn outline"
                   style={{ width: '100%', textAlign: 'center', marginBottom: 10, display: 'block' }}>
                  🧾 Vista previa / imprimir cuenta
                </a>
                <form action={cobrar}>
                  <input type="hidden" name="mesaId" value={mesaId} />
                  <label style={{ fontSize: '.8rem', fontWeight: 600, color: 'var(--verde-oscuro)' }}>Método de pago</label>
                  <select name="metodo" required>
                    <option value="efectivo">Efectivo</option>
                    <option value="tarjeta">Tarjeta</option>
                    <option value="transferencia">Transferencia</option>
                  </select>
                  <button type="submit" className="btn" style={{ width: '100%', marginTop: 8 }}>💰 Cobrar y cerrar mesa</button>
                </form>
                <form action={cancelarPedido} style={{ marginTop: 8 }}>
                  <input type="hidden" name="mesaId" value={mesaId} />
                  <button type="submit" className="btn rojo outline" style={{ width: '100%', background: 'transparent' }}>Cancelar pedido</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
